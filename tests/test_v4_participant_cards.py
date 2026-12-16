import json
import unittest

from tests import test_v4_cases as fixtures


class CardTests(unittest.TestCase):
    tearDown = fixtures.CaseTests.tearDown
    sql = fixtures.CaseTests.sql
    url = "/api/v4/admin/cards/1"

    def setUp(self):
        fixtures.CaseTests.setUp(self)
        self.admin = self.clients["staff"]
        self.detail = self.url+"/"+str(self.ids["alice"])
        self.assertEqual(self.admin.get(self.detail).status_code, 403)
        self.sql("UPDATE v4_role_assignments SET role_code='architect' WHERE account_id=?", (self.ids["staff"],))

    def test_scope_and_empty_card(self):
        for path in (self.url, self.detail):
            self.assertEqual(self.clients["alice"].get(path).status_code, 403)
        self.assertEqual(self.admin.get("/api/v4/admin/cards/2/"+str(self.ids["boris"])).status_code, 404)
        self.assertEqual(self.admin.get(self.url+"/"+str(self.ids["staff"])).status_code, 404)
        self.assertEqual(len(self.admin.get(self.url).json()["people"]), 2)
        data = self.admin.get(self.detail).json()
        self.assertEqual(data["person"]["group"], "Test group")
        self.assertEqual(data["wallet"],dict(stars=0,rep=0,scans=0))
        self.assertEqual(data["games"],[])
        self.assertEqual(len(self.sql("SELECT * FROM v4_case_wallets")), 0)
        self.sql("UPDATE v4_season_memberships SET status='withdrawn' WHERE account_id=?", (self.ids["alice"],))
        self.assertEqual(self.admin.get(self.detail).status_code, 404)

    def test_history(self):
        aid = self.ids["alice"]
        for op, stars, details in [("diary.rate",3,dict(entry_date="2027-01-02",stars=3)),
                ("diary.rate",-1,dict(entry_date="2027-01-02",stars=2)),
                ("shop.buy",-5,dict(item_code="old")),("staff.grant",4,dict(reason="Помощь"))]:
            self.sql("""INSERT INTO v4_economy_operations(season_id,account_id,actor_account_id,operation,
                stars_delta,scans_delta,stars_after,scans_after,details_json,created_at)
                VALUES(1,?,?,?, ?,0,20,1,?,'2027-01-01T17:00:00Z')""",
                (aid,aid,op,stars,json.dumps(dict(details,secret="private-value"))))
        self.sql("""INSERT INTO v4_diary_ratings(season_id,account_id,entry_date,stars,bonus,scan_granted,revision,rated_by_account_id)
            VALUES(1,?,'2027-01-02',2,0,0,2,?)""", (aid,self.ids["staff"]))
        self.sql("""INSERT INTO v4_audit_log(actor_account_id,season_id,action,entity_type,entity_id,after_json)
            VALUES(?,1,'awards.publish','season_awards','1',?)""",
            (self.ids["staff"],json.dumps(dict(winners=[dict(id=aid,titles=["Прорыв"]),dict(id=self.ids["boris"],titles=["private-value"])]))))
        for sid, player, game in [(1,aid,"spy"),(1,aid,"market"),(2,aid,"zombie"),(1,self.ids["boris"],"agent")]:
            self.sql("INSERT INTO v4_game_participation VALUES(?,?,?,'2027-01-01T17:00:00Z')",(sid,player,game))
        response = self.admin.get(self.detail)
        self.assertNotIn("private-value", response.text)
        data = response.json()
        self.assertEqual(data["titles"],["Прорыв"])
        self.assertEqual(data["games"],[dict(day="2027-01-02",names=["Рынок Контрабанды","Шпион Протокола"])])
        self.assertEqual(data["ratings"][0]["stars"],2)
        self.assertEqual([r["stars"] for r in data["revisions"]],[-1,3])
        self.assertEqual(data["rewards"][0]["detail"],"Помощь")
        self.assertEqual(data["purchases"][0]["name"],"old")
        self.assertEqual(data["purchases"][0]["time"],"02.01.2027 01:00")
