import unittest
from unittest.mock import patch

from tests import test_v4_cases as fixtures
from zhidao_v4.bot.max_api import MaxApiError


class NoticeTests(unittest.TestCase):
    tearDown = fixtures.CaseTests.tearDown
    sql = fixtures.CaseTests.sql
    headers = fixtures.CaseTests.headers
    url = "/api/v4/admin/notices/1"

    def setUp(self):
        fixtures.CaseTests.setUp(self)
        self.sql("UPDATE v4_role_assignments SET role_code='architect' WHERE account_id=?", (self.ids["staff"],))
        self.admin = self.clients["staff"]
        self.app.state.max_bot_token = None
        self.draft = dict(title="Сбор", body="В 08:15 у входа", target="all")
        self.mock = patch("zhidao_v4.notices.MaxBotApi")
        self.sender = self.mock.start().return_value.send_message
        self.addCleanup(self.mock.stop)

    def preview(self):
        return self.admin.post(self.url+"/preview", json=self.draft, headers=self.headers("staff"))

    def send(self, preview, key="test-notice-1"):
        return self.admin.post(self.url+"/publish", json=dict(self.draft, preview=preview),
                               headers=self.headers("staff",key))

    def link(self, who, uid):
        self.sql("""INSERT INTO v4_external_identities(account_id,provider_code,provider_subject,verified_at)
                    VALUES (?,'max',?,CURRENT_TIMESTAMP)""",(self.ids[who],uid))

    def test_personal_scope_and_acknowledgement(self):
        alice, boris = self.clients["alice"], self.clients["boris"]
        self.assertEqual(alice.get(self.url).status_code,403)
        self.assertEqual(self.admin.post(self.url+"/preview",json=self.draft).status_code,403)
        self.draft.update(target="person",target_id=self.ids["alice"])
        preview = self.preview().json()
        self.assertEqual(preview["count"],1)
        nid = self.send(preview["preview"]).json()["id"]
        inbox = "/api/v4/notices"
        read = inbox+f"/{nid}/read"
        self.assertEqual(alice.get(inbox).json()["unread"],1)
        self.assertEqual(boris.get(inbox).json()["items"],[])
        self.assertEqual(boris.post(read,headers=self.headers("boris")).status_code,404)
        self.assertEqual(alice.post(read).status_code,403)
        self.assertEqual(alice.post(read,headers=self.headers("alice")).status_code,200)
        self.assertEqual(alice.get(inbox).json()["unread"],0)
        self.assertEqual(self.admin.get(self.url).json()["history"][0]["opened"],1)
        self.sql("UPDATE v4_season_memberships SET status='completed' WHERE season_id=1 AND account_id=?",(self.ids["alice"],))
        self.assertEqual(alice.get(inbox).json()["items"],[])
        self.sender.assert_not_called()

    def test_stale_preview_and_closed_season(self):
        self.draft.update(target="group",target_id=1)
        view = self.preview().json()
        self.assertEqual(view["count"],2)
        self.sql("UPDATE v4_group_memberships SET left_at=joined_at WHERE group_id=1 AND id=1")
        self.assertEqual(self.send(view["preview"]).status_code,409)
        self.assertEqual(self.preview().json()["count"],1)
        self.sql("UPDATE v4_seasons SET status='closed' WHERE id=1")
        self.assertEqual(self.preview().status_code,409)
        self.assertFalse(self.sql("SELECT * FROM v4_notices"))

    def test_max_opt_in_and_replay(self):
        self.link("alice","723")
        self.draft.update(via_max=True)
        self.assertEqual(self.preview().status_code,409)
        self.app.state.max_bot_token = "test-only"
        view = self.preview().json()
        self.assertEqual(view["linked"],1)
        self.assertEqual(view["count"],2)
        self.draft["title"]="Другой текст"
        self.assertEqual(self.send(view["preview"]).status_code,409)
        self.draft["title"]="Сбор"
        first = self.send(view["preview"])
        self.assertEqual(first.status_code,200,first.text)
        self.assertEqual(self.send(view["preview"]).json(),first.json())
        self.sender.assert_called_once_with(user_id=723,text="Сбор\n\nВ 08:15 у входа")
        row = self.admin.get(self.url).json()["history"][0]
        self.assertEqual((row["sent"],row["unlinked"]),(1,1))
        self.assertEqual(self.clients["boris"].get("/api/v4/notices").json()["unread"],1)

    def test_failure_does_not_duplicate_or_hide_inbox(self):
        self.app.state.max_bot_token = "test-only"
        self.link("alice","45")
        self.link("boris","46")
        self.draft.update(via_max=True)
        self.sender.side_effect=[MaxApiError("timeout"),MaxApiError("forbidden",status_code=403)]
        view=self.preview().json()
        self.send(view["preview"])
        self.send(view["preview"])
        self.assertEqual(self.sender.call_count,2)
        row=self.admin.get(self.url).json()["history"][0]
        self.assertEqual((row["total"],row["failed"],row["uncertain"]),(2,1,1))

    def test_interrupted_queue_does_not_follow_changed_binding(self):
        self.app.state.max_bot_token = "test-only"
        self.link("alice","401")
        self.link("boris","402")
        self.draft.update(via_max=True)
        with patch("zhidao_v4.notices.deliver"):
            nid = self.send(self.preview().json()["preview"]).json()["id"]
        self.sql("UPDATE v4_external_identities SET provider_subject='403' WHERE provider_subject='401'")
        url = self.url+f"/{nid}/resume"
        self.assertEqual(self.admin.post(url,headers=self.headers("staff")).status_code,200)
        self.assertEqual(self.admin.post(url,headers=self.headers("staff")).status_code,409)
        self.sender.assert_called_once_with(user_id=402,text="Сбор\n\nВ 08:15 у входа")
        self.assertEqual(self.admin.get(self.url).json()["history"][0]["skipped"],1)
