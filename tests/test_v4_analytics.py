import unittest

from tests import test_v4_cases as fixtures


class AnalyticsTests(unittest.TestCase):
    tearDown = fixtures.CaseTests.tearDown
    sql = fixtures.CaseTests.sql
    url = "/api/v4/admin/analytics/1"

    def setUp(self):
        fixtures.CaseTests.setUp(self)
        self.admin = self.clients["staff"]
        self.assertEqual(self.admin.get(self.url).status_code, 403)
        self.sql("UPDATE v4_role_assignments SET role_code='architect' WHERE account_id=?", (self.ids["staff"],))
        self.sql("UPDATE v4_seasons SET starts_on='2027-01-01', ends_on='2027-01-03' WHERE id=1")

    def test_participation_survives_room_cleanup(self):
        self.assertEqual(self.clients["alice"].get(self.url).status_code, 403)
        self.assertEqual(self.admin.get(self.url+"?start=2027-01-02&end=2027-01-01").status_code, 400)
        for stamp in ("2027-01-01T16:30:00Z", "2027-01-01T17:00:00Z", "2027-01-02T18:00:00Z"):
            self.sql("""INSERT INTO v4_game_rooms(id,season_id,code,game,host_account_id,status,settings_json,
                created_at,last_activity_at) VALUES(1,1,'1234','spy',?,'lobby','{}',?,?)""",
                (self.ids["alice"],stamp,stamp))
            self.sql("INSERT INTO v4_game_room_players(room_id,account_id,seat,joined_at) VALUES(1,?,1,?)",
                     (self.ids["alice"],stamp))
            self.sql("DELETE FROM v4_game_rooms")
        result = self.admin.get(self.url).json()
        self.assertEqual(result["games"], [dict(name="Шпион Протокола",players=1,days=2)])
        self.assertEqual([d["active"] for d in result["days"]], [0,1,1])
        self.assertEqual(self.admin.get(self.url+"?end=2027-01-01").json()["active"], 0)
        self.assertEqual(self.admin.get("/api/v4/admin/analytics/2").json()["active"], 0)

    def test_rep_and_sales(self):
        self.sql("INSERT INTO v4_season_memberships(season_id,account_id,status) VALUES(1,?,'active')",
                 (self.ids["staff"],))
        for who, actor, op, rep, stars in [("boris","staff","staff.grant",10,0),
                ("boris","staff","staff.adjust",-3,0),("alice","alice","shop.buy",0,-20),
                ("staff","staff","shop.buy",0,-50),("alice","alice","case.open",0,0)]:
            self.sql("""INSERT INTO v4_economy_operations(season_id,account_id,actor_account_id,operation,
                stars_delta,rep_delta,scans_delta,stars_after,scans_after,details_json,created_at)
                VALUES(1,?,?,?,?,?,0,50,1,'{"item_code":"old"}','2027-01-01T17:00:00Z')""",
                (self.ids[who],self.ids[actor],op,stars,rep))
        response = self.admin.get(self.url)
        self.assertNotIn("alice", response.text)
        data = response.json()
        self.assertEqual(data["groups"],[dict(name="Test group",size=2,active=1,rep=7,spent=20)])
        self.assertEqual(data["days"][1],dict(day="2027-01-02",active=1,rep=7,cases=1))
        self.assertEqual(data["products"],[dict(name="old",count=1,spent=20)])
        self.assertEqual(data["buyers"],1)
