from __future__ import annotations

import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path
from unittest import mock

from fastapi.testclient import TestClient

from zhidao_v4 import places
from zhidao_v4.api import create_app
from zhidao_v4.auth import provision_local_account
from zhidao_v4.bootstrap import bootstrap_system_admin
from zhidao_v4.cases import CaseError
from zhidao_v4.db import connect_database, immediate_transaction

ADMIN_PASSWORD = "correct horse battery staple"
USER_PASSWORD = "another correct horse battery"
INSIDE = (110.0210, 18.4035)
FAR_AWAY = (37.6173, 55.7558)
MORNING = datetime(2026, 9, 12, 2, 0, tzinfo=timezone.utc)


class TitleFilterTests(unittest.TestCase):
    def test_ordinary_titles_pass(self):
        for title in ("Тут нашёл геккона", "Лавка у корта", "Библиотека", "Мой секрет-спот"):
            self.assertEqual(places.clean_title(title), title)

    def test_bad_titles_are_refused(self):
        for title in ("х", "a" * 25, "пиши мне @vasya", "https://x.ru", "т.me/abc", "позвони 89001234567",
                      "хуй", "ПиЗдЕц", "f u c k", "sh1t", "xyй"):
            with self.assertRaises(CaseError, msg=title):
                places.clean_title(title)


class MapPlaceTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "zhidao.db"
        self.bootstrap = bootstrap_system_admin(self.db_path, username="architect", password=ADMIN_PASSWORD,
                                                display_name="Архитектор")
        conn = connect_database(self.db_path)
        try:
            with immediate_transaction(conn):
                self.ids = {}
                for name, display in (("kid1", "Ксения"), ("kid2", "Артём")):
                    self.ids[name] = provision_local_account(
                        conn, username=name, password=USER_PASSWORD, display_name=display, role_code="participant",
                        actor_account_id=self.bootstrap["account"]["id"])["id"]
                conn.execute("UPDATE v4_seasons SET status='active' WHERE id=1")
                for name in self.ids:
                    conn.execute("INSERT INTO v4_season_memberships(season_id, account_id, status) VALUES (1, ?, 'active')",
                                 (self.ids[name],))
        finally:
            conn.close()
        self.clock = mock.patch("zhidao_v4.places._now", side_effect=lambda: MORNING)
        self.clock.start()
        self.app = create_app(self.db_path, cookie_secure=False, session_hours=1)
        self.clients, self.tokens = {}, {}
        for name, password in (("architect", ADMIN_PASSWORD), ("kid1", USER_PASSWORD), ("kid2", USER_PASSWORD)):
            client = TestClient(self.app)
            response = client.post("/api/v4/auth/login", json={"username": name, "password": password})
            self.assertEqual(response.status_code, 200, response.text)
            self.clients[name], self.tokens[name] = client, response.json()["csrf_token"]

    def tearDown(self):
        self.clock.stop()
        for client in self.clients.values():
            client.close()
        self.temp_dir.cleanup()

    def post(self, who, path, body=None):
        return self.clients[who].post(f"/api/v4/campus/places{path}", json=body or {},
                                      headers={"X-CSRF-Token": self.tokens[who]})

    def make(self, who="kid1", title="Тут нашёл геккона", share=False, point=INSIDE, accuracy=10.0):
        return self.post(who, "", {"lon": point[0], "lat": point[1], "accuracy_m": accuracy,
                                   "title": title, "icon": "🦎", "share": share})

    def listing(self, who):
        return self.clients[who].get("/api/v4/campus/places").json()

    def test_private_place_is_seen_only_by_its_author(self):
        self.assertEqual(self.make().status_code, 200)
        self.assertEqual(len(self.listing("kid1")["places"]), 1)
        self.assertEqual(self.listing("kid2")["places"], [])

    def test_share_approve_makes_it_public_without_author(self):
        place = self.make(share=True).json()
        self.assertEqual(self.listing("kid2")["places"], [])
        queue = self.listing("architect")
        self.assertEqual(queue["pending"], 1)
        self.assertEqual(queue["places"][0]["author"], "Ксения")
        done = self.post("architect", f"/{place['id']}/approve", {"title": "Гекконы у корта"})
        self.assertEqual(done.status_code, 200, done.text)
        seen = self.listing("kid2")["places"]
        self.assertEqual(seen[0]["title"], "Гекконы у корта")
        self.assertTrue(seen[0]["approved"])
        self.assertNotIn("author", seen[0])

    def test_rejection_gives_a_canned_reason_and_allows_rename_and_reshare(self):
        place = self.make(share=True).json()
        self.assertEqual(self.post("architect", f"/{place['id']}/reject", {"reason": "dumb"}).status_code, 400)
        self.assertEqual(self.post("architect", f"/{place['id']}/reject", {"reason": "rename"}).status_code, 200)
        mine = self.listing("kid1")["places"][0]
        self.assertEqual(mine["state"], "rejected")
        self.assertIn("название", mine["reason"])
        self.assertEqual(self.post("kid1", f"/{place['id']}/rename", {"title": "Гекконий угол"}).status_code, 200)
        self.assertEqual(self.post("kid1", f"/{place['id']}/share").status_code, 200)
        self.assertEqual(self.listing("architect")["pending"], 1)

    def test_daily_limit_counts_deleted_places_too(self):
        for _ in range(3):
            self.assertEqual(self.make().status_code, 200)
        self.assertEqual(self.make().status_code, 409)
        first = self.listing("kid1")["places"][0]["id"]
        self.assertEqual(self.post("kid1", f"/{first}/delete").status_code, 200)
        self.assertEqual(self.make().status_code, 409)
        self.assertEqual(self.listing("kid1")["quota"]["left"], 0)

    def test_position_rules(self):
        self.assertEqual(self.make(point=FAR_AWAY).status_code, 400)
        self.assertEqual(self.make(accuracy=500.0).status_code, 400)
        self.assertEqual(self.make(title="хуй").status_code, 400)

    def test_nobody_else_can_touch_a_place(self):
        place = self.make().json()
        for path in ("/share", "/delete", "/withdraw"):
            self.assertIn(self.post("kid2", f"/{place['id']}{path}").status_code, (403, 409))
        self.assertEqual(self.post("kid2", f"/{place['id']}/approve", {}).status_code, 403)

    def test_staff_can_place_by_tap_but_only_inside_the_campus(self):
        body = {"lon": INSIDE[0], "lat": INSIDE[1], "accuracy_m": 0.0, "title": "Магазин у ворот", "icon": "🥤",
                "category": "shop", "note": None}
        self.assertEqual(self.post("architect", "/staff", body).status_code, 200)
        far = {**body, "lon": FAR_AWAY[0], "lat": FAR_AWAY[1]}
        self.assertEqual(self.post("architect", "/staff", far).status_code, 400)

    def test_staff_places_hidden_until_opened(self):
        body = {"lon": INSIDE[0], "lat": INSIDE[1], "accuracy_m": 8.0, "title": "Лапша у ворот", "icon": "🍜",
                "category": "food", "note": "Открыто до 21:00"}
        self.assertEqual(self.post("kid1", "/staff", body).status_code, 403)
        placed = self.post("architect", "/staff", body)
        self.assertEqual(placed.status_code, 200, placed.text)
        self.assertEqual(self.listing("kid2")["places"], [])
        self.assertEqual(self.post("architect", f"/{placed.json()['id']}/open", {"opened": True}).status_code, 200)
        self.assertEqual(self.listing("kid2")["places"][0]["category"], "food")
        self.assertEqual(self.post("architect", f"/{placed.json()['id']}/open", {"opened": False}).status_code, 200)
        self.assertEqual(self.listing("kid2")["places"], [])


if __name__ == "__main__":
    unittest.main()
