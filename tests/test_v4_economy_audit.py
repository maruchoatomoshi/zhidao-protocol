"""Ревизия экономики 2026-12-24: каждая исправленная ошибка — отдельным тестом."""
from __future__ import annotations

import unittest
from datetime import datetime, timedelta, timezone

from tests import test_v4_agent as agent_tests
from tests import test_v4_campaign as campaign_tests
from tests import test_v4_capture_war as war_tests
from tests import test_v4_diary as diary_tests
from tests import test_v4_economy as economy_tests
from tests import test_v4_finale as finale_tests
from tests import test_v4_market as market_tests
from tests import test_v4_royale_score as score_tests
from tests import test_v4_smuggle as smuggle_tests
from tests import test_v4_trip_quiz as quiz_tests
from zhidao_v4 import calendar_api, campaign
from zhidao_v4.db import connect_database, immediate_transaction


def borrow(cls, *names):
    return tuple(getattr(cls, name) for name in names)


def close_season(path, actor):
    conn = connect_database(path)
    try:
        with immediate_transaction(conn):
            revision = conn.execute("SELECT revision FROM v4_seasons WHERE id=1").fetchone()[0]
            calendar_api.change(conn, 1, calendar_api.Change(revision=revision, action="close"), actor)
    finally:
        conn.close()


class CampaignAudit(unittest.TestCase):
    F = finale_tests.FinaleTests
    B = campaign_tests.CampaignTests
    setUp, tearDown, sql, stars, get, day, force_orders = borrow(B, "setUp", "tearDown", "sql", "stars", "get", "day", "force_orders")
    finale, bid, fund, balance = borrow(F, "finale", "bid", "fund", "balance")

    def available(self, who, kind, now=None):
        conn = connect_database(self.db_path)
        try:
            season = conn.execute("SELECT * FROM v4_seasons WHERE id=1").fetchone()
            return campaign._available(conn, season, self.ids[who], kind, now)
        finally:
            conn.close()

    def test_trade_order_needs_a_duplicate_and_the_fee(self):
        self.fund("kid1", 100)
        self.assertFalse(self.available("kid1", "trade"))
        self.sql("INSERT INTO v4_case_inventory(season_id,account_id,item_code,quantity,effect_state) VALUES (1,?,'implant_panda',2,'pending')",
                 (self.ids["kid1"],))
        self.assertTrue(self.available("kid1", "trade"))
        self.fund("kid1", 4)
        self.assertFalse(self.available("kid1", "trade"))

    def test_market_and_capture_orders_are_not_given_after_closing_time(self):
        late = datetime(2026, 9, 12, 14, 0, tzinfo=timezone.utc)          # 22:00 по Шанхаю
        self.assertFalse(self.available("kid1", "market", late))
        self.assertFalse(self.available("kid1", "capture", late))

    def test_a_meeting_counts_even_when_the_pair_was_erased_overnight(self):
        self.force_orders("kid1", ("meet", "table", "mark"))
        self.sql("UPDATE v4_campaign_orders SET done_at='x' WHERE account_id=? AND slot>0", (self.ids["kid1"],))
        conn = connect_database(self.db_path)
        with immediate_transaction(conn):
            from zhidao_v4 import meet
            meet.meet(conn, 1, self.ids["kid1"], self.ids["kid2"])
        conn.close()
        refs = {r["ref"] for r in self.sql("SELECT ref FROM v4_campaign_events WHERE kind='meet'")}
        self.assertEqual(refs, {"1"})                                    # с кем встретился — не храним
        self.sql("DELETE FROM v4_meet_pairs")
        self.now += timedelta(days=1)
        before = self.stars("kid1")["stars"]
        self.get("kid1")
        self.assertEqual(self.stars("kid1")["stars"], before + 5)

    def test_orders_are_only_given_on_trip_days(self):
        for day in ("2026-09-20", "2026-08-01"):                         # поездка впереди; давно кончилась
            self.sql("UPDATE v4_seasons SET starts_on=? WHERE id=1", (day,))
            self.assertIsNone(self.get("kid1")["orders"])
        self.assertEqual(self.sql("SELECT 1 FROM v4_campaign_orders"), [])

    def test_auction_winners_have_names_and_extra_scans_are_paid_back(self):
        self.finale("kid1", finale_tests.OPEN)
        self.fund("kid1", 300)
        self.sql("UPDATE v4_case_wallets SET scans=5 WHERE account_id=?", (self.ids["kid1"],))
        self.assertEqual(self.bid("kid1", "scans_five", 100).status_code, 200)
        body = self.finale("kid1", finale_tests.CLOSED)
        lot = next(l for l in body["results"]["lots"] if l["code"] == "scans_five")
        self.assertEqual(lot["winners"][0]["name"], "kid1")
        # Поместились две попытки из пяти: три пятых ставки вернулись.
        self.assertEqual((self.stars("kid1")["scans"], self.balance("kid1")), (7, 260))

    def test_a_participant_who_left_does_not_take_the_lot(self):
        self.finale("kid1", finale_tests.OPEN)
        for who, amount in (("kid1", 90), ("kid2", 80), ("kid3", 70)):
            self.fund(who, 100)
            self.bid(who, "extra_time", amount)
        self.sql("UPDATE v4_season_memberships SET status='withdrawn' WHERE account_id=?", (self.ids["kid1"],))
        body = self.finale("kid2", finale_tests.CLOSED)
        lot = next(l for l in body["results"]["lots"] if l["code"] == "extra_time")
        self.assertEqual([w["name"] for w in lot["winners"]], ["kid2", "kid3"])
        self.assertEqual(self.balance("kid1"), 100)

    def test_the_auction_cannot_be_closed_before_it_opens(self):
        self.finale("kid1", finale_tests.BEFORE)
        close = self.clients["architect"].post("/api/v4/campaign/auction/close", headers={"X-CSRF-Token": self.tokens["architect"]})
        self.assertEqual(close.status_code, 409)
        self.assertEqual(self.finale("kid1", finale_tests.OPEN)["state"], "open")

    def test_closing_the_season_settles_the_auction(self):
        self.finale("kid1", finale_tests.OPEN)
        for who, amount in (("kid1", 50), ("kid2", 70), ("kid3", 60)):
            self.fund(who, 100)
            self.bid(who, "extra_time", amount)
        close_season(self.db_path, self.bootstrap["account"]["id"])
        self.assertEqual([self.balance(k) for k in ("kid1", "kid2", "kid3")], [100, 30, 40])
        self.assertEqual(self.sql("SELECT 1 FROM v4_auction_bids WHERE status='held'"), [])


class DiaryAudit(unittest.TestCase):
    D = diary_tests.DiaryTests
    setUp, tearDown, rate, revision, wallet, sql, ok = borrow(D, "setUp", "tearDown", "rate", "revision", "wallet", "sql", "ok")

    def test_lowering_and_raising_a_grade_does_not_mint_spent_stars(self):
        self.ok(self.rate(3))
        conn = connect_database(self.path)
        conn.execute("UPDATE v4_case_wallets SET stars=5 WHERE account_id=?", (self.ids["alice"],))      # 20★ потрачены
        conn.close()
        for _ in range(3):
            self.ok(self.rate(0))
            self.ok(self.rate(3))
        self.assertEqual(self.wallet()[0], 5)


class SmuggleAudit(unittest.TestCase):
    S = smuggle_tests.SmuggleTests
    (setUp, tearDown, session, post, act, ok, seen, state, write_state, pid, table, rig, pack, wallet) = borrow(
        S, "setUp", "tearDown", "session", "post", "act", "ok", "seen", "state", "write_state", "pid", "table", "rig", "pack", "wallet")

    def test_the_prize_survives_when_a_leaving_player_ends_the_game(self):
        self.table()
        self.rig(rounds=1, stalls={"kid2": ["pearl"]})
        for who in ("kid2", "kid3", "kid4"):
            self.ok(self.pack(who))
        self.ok(self.post("kid1", f"/api/v4/games/rooms/{self.code}/leave"))      # таможенник вышел
        result = self.seen("kid2")["result"]
        self.assertEqual(result["reason"], "done")
        self.assertEqual(self.wallet("kid2"), 10)


class RoyaleAudit(unittest.TestCase):
    R = score_tests.RoyaleScoreTests
    setUp, tearDown, sql, post, view, wallet, begin, state, play, finish_round = borrow(
        R, "setUp", "tearDown", "sql", "post", "view", "wallet", "begin", "state", "play", "finish_round")

    def test_zero_points_bring_no_prize_and_the_best_child_gets_the_champion_cup(self):
        kids = score_tests.KIDS
        self.sql("INSERT INTO v4_role_assignments(account_id, role_code, season_id) VALUES (?,'operator',1)", (self.ids["kid05"],))
        self.begin({n: 1 for n in kids})
        before = {n: self.wallet(n) for n in kids}
        for _ in range(score_tests.SCORE["rounds"]):
            self.play("kid05", True)
            self.play("kid01", True, wait=5000)
            self.finish_round()
        changed = {n for n in kids if self.wallet(n) != before[n]}
        self.assertEqual(changed, {"kid01"})
        conn = connect_database(self.db_path)
        try:
            from zhidao_v4 import cups
            self.assertIn("champion", cups._derived(conn, self.ids["kid01"], 1))
        finally:
            conn.close()


class CaptureAudit(unittest.TestCase):
    W = war_tests.CaptureWarTests
    setUp, tearDown, sql, post, view, challenge, play, wallet, pool = borrow(
        W, "setUp", "tearDown", "sql", "post", "view", "challenge", "play", "wallet", "pool")

    def test_a_new_war_on_the_same_day_does_not_pay_twice(self):
        self.play(self.a)
        self.now += timedelta(minutes=30)
        self.post("architect", "/api/v4/capture/finish")
        self.assertEqual(self.wallet(self.a), (war_tests.WALLET + 8, 10))
        self.assertEqual(self.post("architect", "/api/v4/capture/new-war").status_code, 200)
        self.assertEqual(self.post("architect", "/api/v4/capture/switch", {"enabled": True}).status_code, 200)
        self.now += war_tests.REST
        self.play(self.a)
        self.now += timedelta(minutes=30)
        self.post("architect", "/api/v4/capture/finish")
        self.assertEqual(self.wallet(self.a), (war_tests.WALLET + 8, 10))

    def test_closing_the_season_pays_the_day_and_returns_pools(self):
        self.play(self.a)
        self.pool(self.b, "fog", 3)
        self.now += timedelta(minutes=30)
        admin = self.sql("SELECT account_id FROM v4_role_assignments WHERE role_code='system_admin'")[0]["account_id"]
        from unittest import mock
        with mock.patch("zhidao_v4.shop.utcnow", side_effect=lambda: self.now):
            close_season(self.db_path, admin)
        self.assertEqual(self.wallet(self.a), (war_tests.WALLET + 8, 10))
        self.assertEqual(self.wallet(self.b)[0], war_tests.WALLET)


class MarketAudit(unittest.TestCase):
    M = market_tests.MarketTests
    setUp, tearDown, sql, post, ok, view, open_market, stock, stars = borrow(
        M, "setUp", "tearDown", "sql", "post", "ok", "view", "open_market", "stock", "stars")

    def test_closing_the_season_pays_the_open_market_day(self):
        kids = market_tests.KIDS[:4]
        self.open_market(kids)
        for who, money in zip(kids, (50, 40, 30, 20)):
            self.stock(who, {}, money=money)
        self.sql("UPDATE v4_market_players SET traded=1")
        from unittest import mock
        with mock.patch("zhidao_v4.shop.utcnow", side_effect=lambda: self.now):
            close_season(self.db_path, self.ids[kids[0]])
        self.assertEqual([self.stars(k) for k in kids], [10, 6, 3, 0])


class AgentAudit(unittest.TestCase):
    A = agent_tests.AgentTests
    setUp, tearDown, sql, post, ok, begin = borrow(A, "setUp", "tearDown", "sql", "post", "ok", "begin")

    def test_a_counselor_does_not_take_the_agent_frame(self):
        self.begin()
        self.sql("INSERT INTO v4_role_assignments(account_id, role_code, season_id) VALUES (?,'operator',1)", (self.ids["kid1"],))
        self.sql("UPDATE v4_agent_players SET points=9 WHERE account_id=?", (self.ids["kid1"],))
        self.sql("UPDATE v4_agent_players SET points=4 WHERE account_id=?", (self.ids["kid2"],))
        self.ok(self.post("architect", "/api/v4/agent/finish"))
        frames = [r["account_id"] for r in self.sql("SELECT account_id FROM v4_case_inventory WHERE item_code='fr_agent'")]
        self.assertEqual(frames, [self.ids["kid2"]])


class ShopAudit(unittest.TestCase):
    Q = quiz_tests.TripQuizTests
    setUp, tearDown, sql = borrow(Q, "setUp", "tearDown", "sql")

    def test_an_award_cannot_be_bought(self):
        day = self.clients["alice"].get("/api/v4/seasons/1/shop").json()["shop_day"]
        answer = self.clients["alice"].post("/api/v4/seasons/1/shop/buy", json={"item_code": "fr_aurora", "shop_day": day},
                                            headers={"X-CSRF-Token": self.tokens["alice"], "X-Idempotency-Key": "award-buy-attempt-0001"})
        self.assertEqual(answer.status_code, 404, answer.text)


class QuizAudit(unittest.TestCase):
    Q = quiz_tests.TripQuizTests
    setUp, tearDown, sql, send, stars = borrow(Q, "setUp", "tearDown", "sql", "send", "stars")

    def test_staff_with_a_seat_in_the_season_gets_no_quiz_stars(self):
        self.sql("INSERT OR IGNORE INTO v4_season_memberships(season_id, account_id, status) VALUES (1,?,'active')", (self.ids["staff"],))
        self.assertEqual(self.send("staff", quiz_tests.RIGHT).json()["done"]["stars"], 0)


class PanelAudit(unittest.TestCase):
    E = economy_tests.EconomyTests
    setUp, tearDown, execute, operation, wallet, overview = borrow(E, "setUp", "tearDown", "execute", "operation", "wallet", "overview")

    def test_returned_bids_and_staff_do_not_look_like_income(self):
        self.execute("INSERT INTO v4_season_memberships(season_id,account_id,status) VALUES (1,?,'active')", (self.ids["staff"],))
        self.wallet("staff", 1000)
        self.wallet("alice", 30)
        self.operation("staff", "staff.grant", 1000, 1000, "2026-09-10T03:00:00.000Z")
        self.operation("alice", "diary.rate", 30, 30, "2026-09-10T03:00:00.000Z")
        self.operation("alice", "auction.bid", -30, 0, "2026-09-10T04:00:00.000Z")
        self.operation("alice", "auction.refund", 30, 30, "2026-09-10T05:00:00.000Z")
        body = self.overview().json()
        self.assertEqual((body["members"], body["stars_total"], body["earned"], body["spent"]), (2, 30, 30, 0))


if __name__ == "__main__":
    unittest.main()
