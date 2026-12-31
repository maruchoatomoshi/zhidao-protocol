import unittest
import uuid

from tests import test_v4_diary as fixtures


class RollCallTests(unittest.TestCase):
    setUp = fixtures.DiaryTests.setUp
    tearDown = fixtures.DiaryTests.tearDown
    sql = fixtures.DiaryTests.sql
    wallet = fixtures.DiaryTests.wallet
    root = "/api/v4/seasons/1/rollcalls"

    def post(self, url, body, who="staff", key=None, status=200):
        response = self.clients[who].post(url, json=body, headers={
            "X-CSRF-Token": self.tokens[who], "X-Idempotency-Key": key or uuid.uuid4().hex})
        self.assertEqual(response.status_code, status, response.text)
        return response.json()

    def create(self, kind="morning"):
        body = {"day": fixtures.today(), "kind": kind, "title": "Экскурсия"}
        r = self.post(self.root, body)
        return f"{self.root}/{r['day']}/{r['id']}"

    def mark(self, url, name, value, rev=0, **kwargs):
        return self.post(url+"/mark", dict(account_id=self.ids[name], status=value, revision=rev), **kwargs)

    def test_staff_access_and_date(self):
        body = dict(kind="morning", day=fixtures.today())
        self.post(self.root, body, "alice", status=403)
        self.assertEqual(self.clients["alice"].get(self.root).status_code, 403)
        self.assertEqual(self.clients["staff"].post(self.root, json=body).status_code, 403)
        self.post(self.root, dict(body, day="2000-01-01"), status=409)
        self.create()
        self.post(self.root, body, who="staff2", status=409)
        self.sql("UPDATE v4_seasons SET status='closed'")
        self.post(self.root, dict(body, kind="evening"), status=409)
        self.assertFalse(self.clients["staff"].get(self.root).json()["active"])

    def test_parallel_marks_finalization_and_replay(self):
        url = self.create()
        self.mark(url, "staff", "present", status=404)
        first = self.mark(url, "alice", "present")
        self.mark(url, "alice", "absent", who="staff2", status=409)
        self.post(url+"/close", first, status=422)
        self.post(url+"/close", dict(revision=first["revision"]), status=409)
        last = self.mark(url, "boris", "absent", who="staff2")
        self.assertEqual(self.wallet(), (0, 0, 0))
        self.post(url+"/close", dict(revision=first["revision"]), status=409)
        body = dict(revision=last["revision"])
        result = self.post(url+"/close", body, key="close-123")
        self.assertEqual(result, self.post(url+"/close", body, key="close-123"))
        self.post(url+"/close", body, who="staff2", status=409)
        self.assertEqual(self.wallet(), (0, 1, 0))
        self.assertEqual(self.wallet("boris"), (0, 0, 0))
        self.mark(url, "boris", "present", last["revision"], status=409)
        call = self.clients["staff"].get(self.root).json()["calls"][0]
        self.assertTrue(call["closed"])
        self.assertEqual(call["members"][str(self.ids["boris"])]["by"], "Staff2")

    def test_rewards_cap_and_extra(self):
        self.sql("INSERT INTO v4_case_wallets(season_id,account_id,scans) VALUES(1,?,6)", (self.ids["alice"],))
        for kind in ("extra", "morning", "evening"):
            url = self.create(kind)
            self.mark(url, "alice", "present")
            first = self.mark(url, "boris", "present")
            last = self.mark(url, "boris", "excused", first["revision"])
            self.post(url+"/close", dict(revision=last["revision"]))
            self.assertEqual(self.wallet()[1], 6 if kind == "extra" else 7)
        self.assertEqual(self.wallet("boris")[1], 0)
        self.assertEqual(self.sql("SELECT COUNT(*) FROM v4_economy_operations WHERE operation='rollcall.reward'")[0][0], 2)
        self.create("extra")

    def test_history_keeps_original_roster(self):
        self.create()
        self.sql("UPDATE v4_season_memberships SET status='completed' WHERE account_id=?", (self.ids["alice"],))
        self.create("evening")
        data = self.clients["staff"].get(self.root+"?day="+fixtures.today()).json()
        self.assertEqual([len(c["members"]) for c in data["calls"]], [2, 1])
