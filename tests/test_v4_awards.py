import unittest
from concurrent.futures import ThreadPoolExecutor

from tests import test_v4_cases as fixtures


class AwardTests(unittest.TestCase):
    tearDown = fixtures.CaseTests.tearDown
    sql = fixtures.CaseTests.sql
    headers = fixtures.CaseTests.headers
    url = "/api/v4/admin/awards/1"

    def setUp(self):
        fixtures.CaseTests.setUp(self)
        self.admin = self.clients["staff"]
        self.assertEqual(self.admin.get(self.url).status_code, 403)
        self.sql("UPDATE v4_role_assignments SET role_code='architect' WHERE account_id=?", (self.ids["staff"],))
        self.sql("INSERT INTO v4_case_wallets(season_id,account_id,rep) VALUES(1,?,18)", (self.ids["alice"],))
        self.prizes = {"first": dict(account_id=self.ids["alice"], stars=10)}

    def post(self, preview=None):
        data = {"prizes": self.prizes}
        if preview:
            data["preview"] = preview
        return self.admin.post(self.url+("/publish" if preview else "/preview"), json=data, headers=self.headers("staff"))

    def test_once_under_concurrency(self):
        self.prizes["choice"] = dict(account_id=self.ids["alice"], stars=5)
        token = self.post().json()["preview"]
        self.assertFalse(self.sql("SELECT * FROM v4_notices"))
        with ThreadPoolExecutor(2) as pool:
            a, b = pool.map(self.post, [token, token])
        self.assertEqual(a.status_code, 200, a.text)
        self.assertEqual(a.json(), b.json())
        self.assertEqual(self.admin.get(self.url).json()["receipt"], a.json())
        self.assertEqual([tuple(r) for r in self.sql("SELECT stars_delta,rep_after FROM v4_economy_operations")], [(15,18)])
        self.assertEqual(self.clients["alice"].get("/api/v4/notices").json()["unread"], 1)
        self.assertEqual(self.clients["boris"].get("/api/v4/notices").json()["unread"], 0)
        self.prizes.pop("choice")
        self.assertEqual(self.post(token).status_code, 409)

    def test_permissions_and_stale(self):
        self.assertEqual(self.clients["alice"].get(self.url).status_code, 403)
        self.assertEqual(self.admin.post(self.url+"/preview", json=dict(prizes=self.prizes)).status_code, 403)
        token = self.post().json()["preview"]
        self.sql("UPDATE v4_case_wallets SET rep=19")
        self.assertEqual(self.post(token).status_code, 409)
        self.prizes["first"]["account_id"] = self.ids["boris"]
        self.assertEqual(self.post().status_code, 409)
        self.prizes = {"choice": dict(account_id=self.ids["staff"], stars=1)}
        self.assertEqual(self.post().status_code, 409)
        self.prizes["choice"].update(account_id=self.ids["boris"], stars=51)
        self.assertEqual(self.post().status_code, 422)
        self.prizes["choice"]["stars"] = 0
        self.sql("UPDATE v4_seasons SET status='draft'")
        self.assertEqual(self.post().status_code, 409)
        self.assertFalse(self.sql("SELECT * FROM v4_economy_operations"))

    def test_titles_only(self):
        self.prizes = {"language": dict(account_id=self.ids["boris"], stars=0)}
        self.assertEqual(self.post(self.post().json()["preview"]).status_code, 200)
        self.assertFalse(self.sql("SELECT * FROM v4_economy_operations"))
        self.assertEqual(self.sql("SELECT via_max FROM v4_notices")[0][0], 0)

    def test_diary_and_archive(self):
        self.sql("""INSERT INTO v4_diary_ratings(season_id,account_id,entry_date,stars,bonus,scan_granted,rated_by_account_id)
            VALUES(1,?,'2026-12-13',3,1,0,?)""", (self.ids["boris"], self.ids["staff"]))
        self.prizes = {"diary": dict(account_id=self.ids["alice"], stars=0)}
        self.assertEqual(self.post().status_code, 409)
        self.prizes["diary"]["account_id"] = self.ids["boris"]
        self.assertEqual(self.post(self.post().json()["preview"]).status_code, 200)
        self.sql("UPDATE v4_season_memberships SET status='completed'")
        boris = self.clients["boris"]
        nid = boris.get("/api/v4/notices").json()["items"][0]["id"]
        self.assertEqual(boris.post(f"/api/v4/notices/{nid}/read", headers=self.headers("boris")).status_code, 200)
