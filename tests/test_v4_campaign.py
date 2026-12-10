from __future__ import annotations

import json
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest import mock

from fastapi.testclient import TestClient

from zhidao_v4 import campaign
from zhidao_v4.api import create_app
from zhidao_v4.auth import provision_local_account
from zhidao_v4.bootstrap import bootstrap_system_admin
from zhidao_v4.db import connect_database, immediate_transaction

ADMIN_PASSWORD = "correct horse battery staple"
USER_PASSWORD = "another correct horse battery"
# 10:00 по Шанхаю 12 сентября: сезон-день 2026-09-12.
MORNING = datetime(2026, 9, 12, 2, 0, tzinfo=timezone.utc)
KIDS = [f"kid{n}" for n in range(1, 7)]


class CampaignTests(unittest.TestCase):
    """Кампания поездки (V4_CAMPAIGN.md).

    Обещания: Дом выдаётся при первом заходе; у ребёнка три приказа на день по
    одному из корзин, у вожатого — нет; выполнение видит сервер по следам игр;
    за три приказа +5★ ровно один раз; серия терпит один пропуск из четырёх и
    дни без приказов; отметки серии выдаются один раз; вклад человека в Дом за
    день не больше потолка; «день без приказов» ставит только вожатый.
    """

    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "zhidao.db"
        self.bootstrap = bootstrap_system_admin(self.db_path, username="architect", password=ADMIN_PASSWORD,
                                                display_name="Архитектор")
        conn = connect_database(self.db_path)
        try:
            with immediate_transaction(conn):
                self.ids = {}
                for name in KIDS:
                    self.ids[name] = provision_local_account(
                        conn, username=name, password=USER_PASSWORD, display_name=name, role_code="participant",
                        actor_account_id=self.bootstrap["account"]["id"])["id"]
                    conn.execute("INSERT INTO v4_season_memberships(season_id, account_id, status) VALUES (1, ?, 'active')",
                                 (self.ids[name],))
                conn.execute("UPDATE v4_seasons SET status='active', starts_on='2026-09-11', timezone='Asia/Shanghai' WHERE id=1")
        finally:
            conn.close()
        self.now = MORNING
        self.clock = mock.patch("zhidao_v4.shop.utcnow", side_effect=lambda: self.now)
        self.clock.start()
        self.app = create_app(self.db_path, cookie_secure=False, session_hours=1)
        self.clients, self.tokens = {}, {}
        for name in ["architect"] + KIDS:
            client = TestClient(self.app)
            password = ADMIN_PASSWORD if name == "architect" else USER_PASSWORD
            response = client.post("/api/v4/auth/login", json={"username": name, "password": password})
            self.assertEqual(response.status_code, 200, response.text)
            self.clients[name], self.tokens[name] = client, response.json()["csrf_token"]

    def tearDown(self):
        self.clock.stop()
        for client in self.clients.values():
            client.close()
        self.temp_dir.cleanup()

    def sql(self, query, values=()):
        conn = connect_database(self.db_path)
        try:
            with immediate_transaction(conn):
                return conn.execute(query, values).fetchall()
        finally:
            conn.close()

    def get(self, who):
        response = self.clients[who].get("/api/v4/campaign")
        self.assertEqual(response.status_code, 200, response.text)
        return response.json()

    def day(self):
        return (self.now + timedelta(hours=8) - timedelta(hours=7)).date().isoformat()

    def force_orders(self, who, kinds=("meet", "table", "mark")):
        self.get(who)
        for slot, kind in enumerate(kinds):
            self.sql("UPDATE v4_campaign_orders SET kind=? WHERE account_id=? AND day=? AND slot=?",
                     (kind, self.ids[who], self.day(), slot))

    def complete_day(self, who):
        self.get(who)
        self.sql("UPDATE v4_campaign_orders SET done_at='2026-01-01T00:00:00.000000Z' WHERE account_id=? AND day=?",
                 (self.ids[who], self.day()))
        return self.get(who)

    def stars(self, who):
        rows = self.sql("SELECT stars, scans FROM v4_case_wallets WHERE account_id=?", (self.ids[who],))
        return rows[0] if rows else {"stars": 0, "scans": 0}

    # --- выдача ---------------------------------------------------------------------------

    def test_first_visit_gives_a_house_and_three_orders_one_per_bucket(self):
        body = self.get("kid1")
        self.assertIn(body["house"], {"azure", "crimson", "gold"})
        self.assertEqual(len(body["orders"]["list"]), 3)
        buckets = [o["bucket"] for o in body["orders"]["list"]]
        self.assertEqual(buckets, ["ЗНАКОМСТВО", "ИГРА", "СВОЁ"])
        self.assertEqual(body["campaign"]["day"], 2)
        self.assertEqual(body["campaign"]["act"]["code"], "landing")
        self.assertEqual(body["campaign"]["evening"], "Протокол 60")
        self.assertEqual(len(body["houses"]), 3)
        again = self.get("kid1")
        self.assertEqual(again["orders"]["list"], body["orders"]["list"])

    def test_houses_are_balanced(self):
        houses = [self.get(kid)["house"] for kid in KIDS]
        self.assertEqual(sorted(houses.count(code) for code in set(houses)), [2, 2, 2])

    def test_staff_has_no_orders(self):
        body = self.get("architect")
        self.assertIsNone(body["orders"])

    def test_capture_orders_are_not_given_while_capture_is_off(self):
        for kid in KIDS:
            kinds = [o["kind"] for o in self.get(kid)["orders"]["list"]]
            self.assertNotIn("capture", kinds)
            self.assertNotIn("duel", kinds)
            self.assertNotIn("case", kinds)      # попыток кейса нет

    def test_no_season_start_means_no_campaign_strip(self):
        self.sql("UPDATE v4_seasons SET starts_on=NULL WHERE id=1")
        body = self.get("kid1")
        self.assertIsNone(body["campaign"])
        self.assertEqual(len(body["orders"]["list"]), 3)

    # --- выполнение и награда -------------------------------------------------------------

    def test_server_sees_done_orders_and_pays_once(self):
        self.force_orders("kid1")
        before = self.stars("kid1")["stars"]
        kid, other = self.ids["kid1"], self.ids["kid2"]
        self.sql("INSERT INTO v4_meet_pairs(season_id, meet_day, account_low, account_high) VALUES (1,?,?,?)",
                 (self.day(), min(kid, other), max(kid, other)))
        body = self.get("kid1")
        self.assertEqual([o["done"] for o in body["orders"]["list"]], [True, False, False])
        self.sql("INSERT INTO v4_campaign_events(season_id, account_id, day, kind, ref, created_at) VALUES (1,?,?,'table','9','x')",
                 (kid, self.day()))
        self.sql("INSERT INTO v4_map_mark_quota(season_id, account_id, mark_day, used) VALUES (1,?,?,1)", (kid, self.day()))
        body = self.get("kid1")
        self.assertTrue(all(o["done"] for o in body["orders"]["list"]))
        self.assertEqual(body["news"][0]["stars"], 5)
        self.get("kid1")
        self.assertEqual(self.stars("kid1")["stars"], before + 5)
        ops = self.sql("SELECT COUNT(*) FROM v4_economy_operations WHERE operation='campaign.orders'")
        self.assertEqual(ops[0][0], 1)

    def _market_evidence(self, kid):
        conn = connect_database(self.db_path)
        try:
            season = conn.execute("SELECT * FROM v4_seasons WHERE id=1").fetchone()
            return campaign.evidence(conn, season, kid, self.day())["market"]
        finally:
            conn.close()

    def test_a_market_trade_counts_as_evidence_and_house_points(self):
        kid = self.ids["kid1"]
        self.assertEqual(self._market_evidence(kid), 0)
        self.sql("INSERT INTO v4_campaign_events(season_id, account_id, day, kind, ref, created_at) VALUES (1,?,?,'market','123456','x')",
                 (kid, self.day()))
        self.assertEqual(self._market_evidence(kid), 1)
        body = self.get("kid1")
        mine = next(h for h in body["houses"] if h["code"] == body["house"])
        self.assertGreaterEqual(mine["raw_points"], campaign.config()["points"]["market"])

    def test_finished_table_game_leaves_a_trace(self):
        kid = self.ids["kid3"]
        self.sql("""INSERT INTO v4_game_rooms(id, season_id, code, game, host_account_id, status, settings_json, state_json,
                    revision, created_at, last_activity_at) VALUES (5,1,'1234','spy',?,'playing','{}','{}',1,'x','x')""", (kid,))
        self.sql("INSERT INTO v4_game_room_players(room_id, account_id, seat, joined_at) VALUES (5,?,1,'x')", (kid,))
        conn = connect_database(self.db_path)
        try:
            with immediate_transaction(conn):
                from zhidao_v4 import rooms
                rooms.save(conn, 5, status="playing", state={"phase": "reveal", "result": {"winner": "spy"}}, now=self.now)
                rooms.save(conn, 5, status="playing", state={"phase": "reveal", "result": {"winner": "spy"}}, now=self.now)
        finally:
            conn.close()
        rows = self.sql("SELECT kind, ref FROM v4_campaign_events WHERE account_id=?", (kid,))
        self.assertEqual([tuple(r) for r in rows], [("table", "5")])

    # --- серия ----------------------------------------------------------------------------

    def test_streak_survives_one_missed_day_and_pays_milestones_once(self):
        start = self.stars("kid1") if self.sql("SELECT 1 FROM v4_case_wallets WHERE account_id=?", (self.ids["kid1"],)) else None
        for _ in range(3):
            body = self.complete_day("kid1")
            self.now += timedelta(days=1)
        self.assertEqual(body["orders"]["streak"]["days"], 3)
        self.assertEqual(self.stars("kid1")["scans"], 1)          # 3 дня → попытка кейса
        self.get("kid1")                                          # пропуск: день не выполнен
        self.now += timedelta(days=1)
        body = self.complete_day("kid1")
        self.assertEqual(body["orders"]["streak"]["days"], 4, "один пропуск серию не рвёт")
        self.now += timedelta(days=1)
        self.get("kid1")                                          # второй пропуск подряд
        self.now += timedelta(days=1)
        body = self.complete_day("kid1")
        self.assertEqual(body["orders"]["streak"]["days"], 1, "второй пропуск без увольнительной рвёт серию")
        self.assertEqual(self.stars("kid1")["scans"], 1, "отметка серии — один раз")
        self.assertIsNone(start)

    def test_skip_day_is_not_a_miss(self):
        for n in range(2):
            self.complete_day("kid1")
            self.now += timedelta(days=1)
        response = self.clients["architect"].post("/api/v4/campaign/skip-day", headers={"X-CSRF-Token": self.tokens["architect"]},
                                                  json={"day": self.day()})
        self.assertEqual(response.status_code, 200, response.text)
        self.get("kid1")
        self.now += timedelta(days=1)
        self.get("kid1")
        self.now += timedelta(days=1)                             # ещё один пропуск — тратит увольнительную
        body = self.complete_day("kid1")
        self.assertEqual(body["orders"]["streak"]["days"], 3)

    def test_seven_days_give_the_veteran_frame(self):
        for _ in range(7):
            self.complete_day("kid2")
            self.now += timedelta(days=1)
        self.get("kid2")
        frames = self.sql("SELECT item_code FROM v4_case_inventory WHERE account_id=? AND item_code='fr_veteran'", (self.ids["kid2"],))
        self.assertEqual(len(frames), 1)

    def test_only_staff_can_skip_a_day(self):
        response = self.clients["kid1"].post("/api/v4/campaign/skip-day", headers={"X-CSRF-Token": self.tokens["kid1"]},
                                             json={"day": self.day()})
        self.assertEqual(response.status_code, 403)

    # --- Дома -----------------------------------------------------------------------------

    def test_house_contribution_is_capped_per_person_per_day(self):
        house = self.get("kid1")["house"]
        for ref in range(15):
            self.sql("INSERT INTO v4_campaign_events(season_id, account_id, day, kind, ref, created_at) VALUES (1,?,?,'table',?,'x')",
                     (self.ids["kid1"], self.day(), str(ref)))
        body = self.get("kid1")
        mine = next(h for h in body["houses"] if h["code"] == house)
        self.assertEqual(mine["points"], campaign.config()["house_daily_cap"])
        self.assertEqual(mine["today_in"], 1)
        self.assertEqual(body["orders"]["contribution"], 10)

    def test_house_scores_are_normalized_to_the_biggest_house(self):
        for kid in KIDS:
            self.get(kid)
        # 4 / 1 / 1 человек: перекладываем Дома вручную.
        layout = ["azure", "azure", "azure", "azure", "crimson", "gold"]
        for kid, code in zip(KIDS, layout):
            self.sql("UPDATE v4_capture_factions SET faction=? WHERE season_id=1 AND account_id=?", (code, self.ids[kid]))
        for kid in ("kid1", "kid5"):
            for ref in range(2):
                self.sql("INSERT INTO v4_campaign_events(season_id, account_id, day, kind, ref, created_at) VALUES (1,?,?,'table',?,'x')",
                         (self.ids[kid], self.day(), str(ref)))
        houses = {h["code"]: h for h in self.get("kid1")["houses"]}
        self.assertEqual(houses["crimson"]["raw_points"], 2)
        self.assertEqual(houses["azure"]["points"], houses["azure"]["raw_points"])  # самый большой Дом — без изменений
        self.assertEqual(houses["crimson"]["points"], 8)        # состав 1 против 4: ×4
        self.assertEqual(houses["gold"]["points"], 0)

    def test_staff_summary_lists_quiet_kids_privately(self):
        for kid in KIDS:
            self.get(kid)
        self.now += timedelta(days=1)
        response = self.clients["architect"].get("/api/v4/campaign/staff")
        self.assertEqual(response.status_code, 200, response.text)
        self.assertEqual(len(response.json()["quiet"]), len(KIDS))
        self.assertEqual(self.clients["kid1"].get("/api/v4/campaign/staff").status_code, 403)

    def test_config_is_valid(self):
        data = campaign.config()
        self.assertEqual(data["days_total"], 16)
        self.assertTrue(json.dumps(data, ensure_ascii=False))


if __name__ == "__main__":
    unittest.main()
