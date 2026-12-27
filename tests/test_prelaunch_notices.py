"""Only an in-app operational bulletin crosses the pre-launch gate."""
from unittest import TestCase
from unittest.mock import patch

from fastapi.testclient import TestClient

from tests import test_staff_notices as staff, test_v4_max_auth as max_auth

INBOX = "/api/v4/notices"
DRAFT = INBOX + "?prelaunch=1"


class PrelaunchNotices(TestCase):
    tearDown = staff.StaffNotices.tearDown
    sql = staff.StaffNotices.sql
    post = staff.StaffNotices.post

    def setUp(self):
        staff.StaffNotices.setUp(self)
        self.sql("""UPDATE v4_seasons SET status='draft', starts_on='2030-01-03', ends_on='2030-01-15'""")
        self.sql("UPDATE v4_role_assignments SET season_id=1 WHERE role_code='operator'")
        self.reader = self.clients["alice"]
        self.csrf = {"X-CSRF-Token": self.tokens["alice"]}

    def publish(self):
        view = self.post("preview").json()
        self.data = dict(staff.TEXT, preview=view["preview"])
        result = self.post("publish", data=self.data)
        self.assertEqual(result.status_code, 200, result.text)
        self.nid = result.json()["id"]
        self.mark = f"{INBOX}/{self.nid}/read?prelaunch=1"

    def transition(self, action):
        revision = self.sql("SELECT revision FROM v4_seasons WHERE id=1")[0][0]
        r = self.clients["staff"].post("/api/v4/admin/calendar/1",
            json=dict(action=action, revision=revision), headers={"X-CSRF-Token": self.tokens["staff"]})
        self.assertEqual(r.status_code, 200, r.text)

    @patch("zhidao_v4.notices.deliver")
    def test_lifecycle(self, deliver):
        self.publish()
        self.assertFalse(self.reader.get("/api/v4/cases/context").json()["seasons"][0]["can_play"])
        self.assertEqual(self.reader.get(INBOX).json()["items"], [])
        self.assertEqual(self.reader.get(DRAFT+"&count_only=true").json()["unread"], 1)
        self.assertEqual(self.reader.get(DRAFT).json()["campaigns"], [])
        self.assertEqual(self.reader.post(self.mark).status_code, 403)
        for _ in range(2):
            self.assertEqual(self.reader.post(self.mark, headers=self.csrf).status_code, 200)
        self.assertEqual(self.reader.get(DRAFT).json()["unread"], 0)
        self.sql("UPDATE v4_role_assignments SET role_code='architect',season_id=NULL WHERE role_code='operator'")
        self.transition("start")
        self.assertEqual(self.post("publish", data=self.data).json()["id"], self.nid)
        self.assertEqual(self.reader.get(DRAFT).status_code, 404)
        live = self.reader.get(INBOX).json()
        self.assertEqual([item["id"] for item in live["items"]], [self.nid])
        self.assertEqual(live["unread"], 0)
        self.assertEqual(self.clients["boris"].get(INBOX).json()["unread"], 1)
        self.transition("pause")
        self.assertEqual(self.post("preview").status_code, 409)
        self.assertEqual(self.reader.get(DRAFT).status_code, 404)
        self.assertEqual(self.reader.post(self.mark, headers=self.csrf).status_code, 404)
        self.transition("resume")
        self.assertEqual(len(self.reader.get(INBOX).json()["items"]), 1)
        self.assertEqual(len(self.sql("SELECT id FROM v4_notices")), 1)
        self.assertEqual(len(self.sql("SELECT * FROM v4_notice_recipients WHERE delivery='app'")), 2)
        deliver.assert_not_called()

    def test_scope_and_revocation(self):
        self.publish()
        self.sql("INSERT INTO v4_seasons(id,code,name,status) VALUES (2,'other','Other','draft')")
        self.sql("INSERT INTO v4_season_memberships(season_id,account_id,status) VALUES (2,?,'active')",
                 (self.ids["alice"],))
        self.assertEqual(self.post("preview", root=staff.BASE.replace("/1/", "/2/")).status_code, 403)
        self.assertEqual(self.reader.get(INBOX+"?prelaunch=2").json()["items"], [])
        for url in [self.mark.replace("=1", "=2"), self.mark.split("?")[0]]:
            self.assertEqual(self.reader.post(url, headers=self.csrf).status_code, 404)
        self.assertEqual(self.clients["stranger"].get(DRAFT).status_code, 404)
        with TestClient(self.app) as guest:
            self.assertEqual(guest.get(DRAFT).status_code, 401)
        self.sql("UPDATE v4_notices SET request_key='other/1'")
        self.assertEqual(self.reader.get(DRAFT).json()["items"], [])
        self.assertEqual(self.reader.post(self.mark, headers=self.csrf).status_code, 404)
        self.sql("UPDATE v4_notices SET request_key='pretrip/test-notice-1'")
        for state in ("completed", "withdrawn", "invited"):
            self.sql("UPDATE v4_season_memberships SET status=? WHERE season_id=1", (state,))
            self.assertEqual(self.reader.get(DRAFT).status_code, 404)
            self.assertEqual(self.reader.post(self.mark, headers=self.csrf).status_code, 404)
        self.sql("UPDATE v4_season_memberships SET status='active' WHERE season_id=1")
        self.sql("UPDATE v4_accounts SET status='disabled' WHERE id=?", (self.ids["alice"],))
        self.assertEqual(self.reader.get(DRAFT).status_code, 401)
        self.assertEqual(self.reader.post(self.mark, headers=self.csrf).status_code, 401)

    def test_publication_limits(self):
        self.assertEqual(self.post("preview", "alice").status_code, 403)
        for extra in (dict(via_max=True), dict(target="person", target_id=self.ids["alice"]),
                      dict(target="group", target_id=1)):
            self.assertEqual(self.post("preview", data=dict(staff.TEXT, **extra)).status_code, 422)
        data = dict(staff.TEXT, preview=self.post("preview").json()["preview"])
        self.sql("UPDATE v4_season_memberships SET status='withdrawn' WHERE account_id=?", (self.ids["boris"],))
        self.assertEqual(self.post("publish", data=data).status_code, 409)
        self.sql("UPDATE v4_role_assignments SET revoked_at=granted_at WHERE role_code='operator'")
        self.assertEqual(self.post("publish", data=data).status_code, 403)
        self.assertFalse(self.sql("SELECT id FROM v4_notices"))

    def test_max_and_browser_share_the_same_receipt(self):
        self.app.state.max_bot_token = max_auth.BOT_TOKEN
        self.sql("UPDATE v4_role_assignments SET role_code='system_admin',season_id=NULL WHERE role_code='operator'")
        self.publish()
        code = self.clients["staff"].post(f'/api/v4/admin/accounts/{self.ids["alice"]}/link-codes',
            headers={"X-CSRF-Token": self.tokens["staff"]}).json()["code"]
        with TestClient(self.app) as mini:
            session = mini.post("/api/v4/auth/max", json={
                "launch_params": max_auth.sign_launch_params(), "link_code": code})
            self.assertEqual(session.status_code, 200, session.text)
            self.assertEqual(mini.get(DRAFT).json()["unread"], 1)
            self.assertEqual(mini.post(self.mark, headers={
                "X-CSRF-Token": mini.cookies[max_auth.CSRF_COOKIE]}).status_code, 200)
        self.assertEqual(self.reader.get(DRAFT).json()["unread"], 0)
