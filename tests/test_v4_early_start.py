"""Сезон запущен раньше: развлечения закрыты до выбранного дня и открываются сами."""
from unittest import TestCase

from tests import test_staff_notices as staff
from zhidao_v4 import availability


def test_held_routes_are_entertainment_only():
    s = "/api/v4/seasons/{season_id}/"
    for route, method in ((s + "shop/buy", "POST"), (s + "shop/equip", "POST"), (s + "shop/street", "POST"), (s + "cases/open", "POST"),
                          (s + "trade", "GET"), (s + "workshop/craft", "POST"), (s + "meet/offer", "POST"),
                          (s + "virus/release", "POST"), (s + "daily-chinese", "GET"), ("/api/v4/games/spy", "GET"), ("/api/v4/story", "GET"),
                          ("/api/v4/zero", "GET"), ("/api/v4/zero/answer", "POST"), ("/api/v4/capture", "GET")):
        assert availability.held_route(route, method), route
    for route, method in ((s + "shop", "GET"), (s + "shop/street", "GET"),
                          (s + "cases/state", "GET"), (s + "cases/inventory", "GET"), (s + "diary", "GET"),
                          (s + "rollcalls", "POST"), (s + "rep/board", "GET"), ("/api/v4/royale/leave", "POST")):
        assert not availability.held_route(route, method), route


def test_opens_on_only_while_the_day_is_ahead():
    row = {"status": "active", "timezone": "Asia/Shanghai"}
    assert availability.opens_on(row, {"opens_on": "2999-01-05"}) == "2999-01-05"
    assert availability.opens_on(row, {"opens_on": "2000-01-05"}) is None
    assert availability.opens_on(row, {}) is None
    assert availability.opens_on({**row, "status": "draft"}, {"opens_on": "2999-01-05"}) is None
    assert availability.held_message("2027-01-05") == "Откроется 05.01"


class EarlyStart(TestCase):
    tearDown = staff.StaffNotices.tearDown
    sql = staff.StaffNotices.sql

    def setUp(self):
        staff.StaffNotices.setUp(self)
        self.sql("UPDATE v4_seasons SET status='draft', starts_on='2030-01-03', ends_on='2030-01-18'")
        self.sql("UPDATE v4_role_assignments SET role_code='architect', season_id=NULL WHERE role_code='operator'")

    def act(self, action, **extra):
        revision = self.sql("SELECT revision FROM v4_seasons WHERE id=1")[0][0]
        return self.clients["staff"].post("/api/v4/admin/calendar/1", json=dict(action=action, revision=revision, **extra),
                                          headers={"X-CSRF-Token": self.tokens["staff"]})

    def test_entertainment_waits_for_the_chosen_day(self):
        self.assertEqual(self.act("start", opens_on="2030-02-01").status_code, 400)
        self.assertEqual(self.act("start", opens_on="2030-01-05").status_code, 200)
        kid = self.clients["alice"]
        data = kid.get("/api/v4/availability").json()
        self.assertEqual(data["until"], "2030-01-05")
        self.assertEqual(sorted(data["denied"]), ["cases", "games", "shop"])
        blocked = kid.get("/api/v4/seasons/1/trade")
        self.assertEqual((blocked.status_code, blocked.json()["detail"]), (403, "Откроется 05.01"))
        self.assertEqual(kid.get("/api/v4/seasons/1/shop").status_code, 200)
        staff_reply = self.clients["staff"].get("/api/v4/seasons/1/trade").json()
        self.assertNotIn("Откроется", staff_reply.get("detail", ""))
        # пауза и возобновление не сбрасывают выбранный день
        self.assertEqual(self.act("pause").status_code, 200)
        self.assertEqual(self.act("resume").status_code, 200)
        self.assertEqual(kid.get("/api/v4/availability").json()["until"], "2030-01-05")

    def test_diary_rollcall_and_schedule_start_on_the_chosen_day(self):
        self.sql("UPDATE v4_seasons SET starts_on='2000-01-03', ends_on='2999-01-18'")
        self.assertEqual(self.act("start", opens_on="2999-01-05").status_code, 200)
        calls = self.clients["staff"].get("/api/v4/seasons/1/rollcalls").json()
        self.assertFalse(calls["can_start"])
        diary = self.clients["staff"].get("/api/v4/seasons/1/diary/day")
        self.assertIn("2999-01-05", diary.text)
        season = self.sql("SELECT metadata_json FROM v4_seasons WHERE id=1")[0][0]
        self.assertIn('"opens_on": "2999-01-05"', season)
