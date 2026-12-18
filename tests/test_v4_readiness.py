import json
import unittest

from tests import test_v4_cases as fixtures


class ReadinessTests(unittest.TestCase):
    tearDown = fixtures.CaseTests.tearDown
    sql = fixtures.CaseTests.sql
    url = "/api/v4/admin/readiness/1"

    def setUp(self):
        fixtures.CaseTests.setUp(self)
        self.admin = self.clients["staff"]
        self.assertEqual(self.admin.get(self.url).status_code, 403)
        self.sql("UPDATE v4_role_assignments SET role_code='architect' WHERE account_id=?", (self.ids["staff"],))

    def test_conflict_and_access(self):
        self.assertEqual(self.clients["alice"].get(self.url).status_code, 403)
        self.assertEqual(self.admin.get(self.url+"99").status_code, 404)
        self.sql("UPDATE v4_seasons SET status='draft' WHERE id=1")
        self.sql("INSERT INTO v4_external_identities(account_id,provider_code,provider_subject,verified_at) "
                 "VALUES (?,'max','9876543210',CURRENT_TIMESTAMP)", (self.ids["alice"],))
        before = self.sql("SELECT * FROM v4_seasons")
        response = self.admin.get(self.url)
        self.assertNotIn("9876543210", response.text)
        data = response.json()
        self.assertEqual((data["linked"], data["participants"], data["assigned"]), (1,2,2))
        self.assertEqual(sum(r["level"]=="block" for r in data["issues"]), 2)
        self.assertEqual(before, self.sql("SELECT * FROM v4_seasons"))

    def test_group_scope_and_empty_days(self):
        self.sql("INSERT INTO v4_groups(id,season_id,name,code) VALUES(2,1,'Sea','sea')")
        self.sql("UPDATE v4_group_memberships SET group_id=2 WHERE season_membership_id="
                 "(SELECT id FROM v4_season_memberships WHERE account_id=? AND season_id=1)", (self.ids["alice"],))
        events = [dict(day="2027-01-01",group=None,title="All"),dict(day="2027-01-02",group=1,title="One")]
        self.sql("UPDATE v4_seasons SET starts_on='2027-01-01', ends_on='2027-01-02',metadata_json=? WHERE id=1",
                 (json.dumps(dict(trip_events=events)),))
        result = self.admin.get(self.url).json()
        gaps = [i["details"] for i in result["issues"] if i["target"]=="tripDays"]
        self.assertEqual(gaps, [["Sea · 1 дн. · 02.01"]])
        self.sql("UPDATE v4_groups SET status='archived' WHERE id=2")
        self.assertEqual(self.admin.get(self.url).json()["assigned"], 1)

    def test_staff_can_cover_two_groups(self):
        self.sql("INSERT INTO v4_season_memberships(season_id,account_id,status) VALUES(1,?,'active')",
                 (self.ids["staff"],))
        self.sql("INSERT INTO v4_group_memberships(season_id,group_id,season_membership_id,membership_role) "
                 "SELECT 1,1,id,'operator' FROM v4_season_memberships WHERE season_id=1 AND account_id=?", (self.ids["staff"],))
        self.sql("INSERT INTO v4_groups(id,season_id,name,code) VALUES(2,1,'Sea','sea')")
        self.sql("INSERT INTO v4_group_memberships(season_id,group_id,season_membership_id,membership_role) "
                 "SELECT 1,2,id,'operator' FROM v4_season_memberships WHERE season_id=1 AND account_id=?", (self.ids["staff"],))
        result = self.admin.get(self.url).json()
        self.assertEqual(result["participants"], 2)
        self.assertEqual(result["assigned"], 2)
        self.assertEqual(sum(g["counselors"] for g in result["groups"]), 2)
