import unittest
import uuid

from tests import test_v4_diary as fixtures


class CounselorTests(unittest.TestCase):
    setUp = fixtures.DiaryTests.setUp
    tearDown = fixtures.DiaryTests.tearDown
    sql = fixtures.DiaryTests.sql
    rate = fixtures.DiaryTests.rate
    revision = fixtures.DiaryTests.revision
    url = "/api/v4/seasons/1/counselor"

    def test_staff_scope_and_live_revocation(self):
        self.assertEqual(self.clients["alice"].get(self.url).status_code, 403)
        self.sql("INSERT INTO v4_seasons(id,code,name,status) VALUES (2,'second','Second','draft')")
        self.sql("UPDATE v4_role_assignments SET season_id=1 WHERE account_id=?", (self.ids["staff"],))
        user = self.clients["staff"]
        self.assertEqual(user.get(self.url).status_code, 200)
        self.assertEqual(user.get(self.url.replace("/1/", "/2/")).status_code, 403)
        self.sql("UPDATE v4_role_assignments SET revoked_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE account_id=?",
                 (self.ids["staff"],))
        self.assertEqual(user.get(self.url).status_code, 403)

    def test_wallet_and_roster(self):
        self.sql("INSERT INTO v4_season_memberships(season_id,account_id,status) VALUES (1,?,'active')",
                 (self.ids["staff2"],))
        self.sql("INSERT INTO v4_groups(id,season_id,code,name) VALUES (1,1,'sky','Небо')")
        self.sql("""INSERT INTO v4_group_memberships(season_id,group_id,season_membership_id)
                    SELECT 1,1,id FROM v4_season_memberships WHERE account_id=?""", (self.ids["alice"],))
        self.assertEqual(self.rate(0).status_code, 200)
        user = self.clients["staff"]
        headers = {"X-CSRF-Token": self.tokens["staff"], "X-Idempotency-Key": uuid.uuid4().hex}
        endpoint = self.url.replace("counselor", "economy/grant")
        body = dict(account_id=self.ids["alice"], stars_delta=7, rep_delta=2, reason="Помощь группе")
        for _ in range(2):
            self.assertEqual(user.post(endpoint, json=body, headers=headers).status_code, 200)
        headers["X-Idempotency-Key"] = uuid.uuid4().hex
        result = user.post(self.url.replace("counselor", "rollcalls"),
                           json=dict(day=fixtures.today(), kind="morning"), headers=headers)
        self.assertEqual(result.status_code, 200)
        data = user.get(self.url).json()
        alice, boris = data["members"]
        self.assertEqual((alice["name"], alice["stars"], alice["rep"], alice["grade"], alice["squad"]),
                         ("Alice", 7, 2, 0, "Небо"))
        self.assertIsNone(boris["grade"])
        self.assertEqual(set(alice), {"id", "name", "squad", "role", "stars", "rep",
                                      "scans", "coupons", "grade", "bonus"})
        self.assertEqual(data["calls"][0]["pending"], 2)
        self.assertEqual(data["calls"][0]["id"], result.json()["id"])
        self.assertNotIn("members", data["calls"][0])
