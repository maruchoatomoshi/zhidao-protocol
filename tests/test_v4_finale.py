from __future__ import annotations

import unittest
from datetime import datetime, timezone
from unittest import mock

from tests.test_v4_campaign import CampaignTests as _Base
from tests.test_v4_campaign import KIDS
from zhidao_v4 import finale

BEFORE = datetime(2026, 9, 20, 2, 0, tzinfo=timezone.utc)      # день 10: ставок ещё нет
OPEN = datetime(2026, 9, 24, 2, 0, tzinfo=timezone.utc)        # день 14: ставки идут
CLOSED = datetime(2026, 9, 25, 13, 0, tzinfo=timezone.utc)     # 21:00 по Шанхаю в день финала


class FinaleTests(unittest.TestCase):
    """Финал: аукцион Архитектора и Кубок поездки (V4_CAMPAIGN.md §3).

    Обещания: до открытия ставок нет, лоты видны; ставка замораживает звёзды, их
    можно менять и снимать, лишних не спишется; потолок и минимум соблюдаются;
    вожатые не торгуют; после закрытия самые большие ставки выигрывают, остальным
    звёзды возвращаются, итоги подводятся один раз; Кубок получают все в лидирующем
    Доме; досрочно закрывает только вожатый.
    """

    setUp = _Base.setUp
    tearDown = _Base.tearDown
    sql = _Base.sql
    stars = _Base.stars

    def finale(self, who, at=None):
        if at:
            self.now = at
        response = self.clients[who].get("/api/v4/campaign/finale")
        self.assertEqual(response.status_code, 200, response.text)
        return response.json()

    def bid(self, who, lot, amount):
        return self.clients[who].put("/api/v4/campaign/auction/bid", headers={"X-CSRF-Token": self.tokens[who]},
                                     json={"lot": lot, "amount": amount})

    def fund(self, who, stars):
        self.sql("INSERT OR IGNORE INTO v4_case_wallets(season_id, account_id) VALUES (1, ?)", (self.ids[who],))
        self.sql("UPDATE v4_case_wallets SET stars=? WHERE season_id=1 AND account_id=?", (stars, self.ids[who]))

    def balance(self, who):
        return self.stars(who)["stars"]

    def test_lots_are_visible_from_the_start_but_bids_open_later(self):
        body = self.finale("kid1", BEFORE)
        self.assertEqual(body["state"], "before")
        self.assertEqual(len(body["lots"]), len(finale.cfg()["lots"]))
        self.assertNotIn("bidders", body["lots"][0])
        self.fund("kid1", 100)
        self.assertEqual(self.bid("kid1", "extra_time", 50).status_code, 409)

    def test_a_bid_freezes_stars_and_can_be_changed_or_withdrawn(self):
        self.finale("kid1", OPEN)
        self.fund("kid1", 200)
        self.assertEqual(self.bid("kid1", "extra_time", 50).json()["held"], 50)
        self.assertEqual(self.balance("kid1"), 150)
        self.assertEqual(self.bid("kid1", "extra_time", 80).status_code, 200)
        self.assertEqual(self.balance("kid1"), 120)
        self.assertEqual(self.bid("kid1", "extra_time", 80).status_code, 200)   # повтор безвреден
        self.assertEqual(self.balance("kid1"), 120)
        self.assertEqual(self.bid("kid1", "extra_time", 60).json()["held"], 60)
        self.assertEqual(self.balance("kid1"), 140)
        self.assertEqual(self.bid("kid1", "extra_time", 0).json()["held"], 0)
        self.assertEqual(self.balance("kid1"), 200)

    def test_limits_and_who_may_bid(self):
        self.finale("kid1", OPEN)
        self.fund("kid1", 100)
        self.assertEqual(self.bid("kid1", "extra_time", finale.cfg()["min_bid"] - 1).status_code, 422)
        self.assertEqual(self.bid("kid1", "extra_time", finale.cfg()["bid_cap"] + 1).status_code, 422)
        self.assertEqual(self.bid("kid1", "extra_time", 101).status_code, 409)
        self.assertEqual(self.bid("kid1", "no_such_lot", 20).status_code, 404)
        self.assertEqual(self.balance("kid1"), 100)
        self.assertEqual(self.bid("architect", "extra_time", 20).status_code, 403)

    def test_top_bids_win_the_rest_get_stars_back_and_it_happens_once(self):
        self.finale("kid1", OPEN)
        for who, amount in (("kid1", 50), ("kid2", 70), ("kid3", 60)):
            self.fund(who, 100)
            self.assertEqual(self.bid(who, "extra_time", amount).status_code, 200)   # 2 экземпляра
        before = self.finale("kid1")
        self.assertIsNone(before["results"])
        self.assertEqual(before["lots"][2]["my_bid"], 50)
        after = self.finale("kid1", CLOSED)
        winners = [w["amount"] for w in next(l for l in after["results"]["lots"] if l["code"] == "extra_time")["winners"]]
        self.assertEqual(winners, [70, 60])
        self.assertEqual((self.balance("kid1"), self.balance("kid2"), self.balance("kid3")), (100, 30, 40))
        self.finale("kid1")
        self.finale("kid2")
        self.assertEqual(self.balance("kid1"), 100)
        refunds = self.sql("SELECT COUNT(*) AS n FROM v4_economy_operations WHERE operation='auction.refund' AND account_id=?",
                           (self.ids["kid1"],))[0]["n"]
        self.assertEqual(refunds, 1)
        self.assertEqual(self.bid("kid1", "extra_time", 20).status_code, 409)

    def test_prize_lots_are_delivered_to_winners(self):
        self.finale("kid1", OPEN)
        self.fund("kid1", 100)
        self.fund("kid2", 100)
        self.bid("kid1", "frame_aurora", 40)
        self.bid("kid2", "scans_five", 30)
        body = self.finale("kid1", CLOSED)
        self.assertEqual(body["me"]["won"], ["frame_aurora"])
        frames = [r["item_code"] for r in self.sql("SELECT item_code FROM v4_case_inventory WHERE account_id=?", (self.ids["kid1"],))]
        self.assertIn("fr_aurora", frames)
        self.assertGreaterEqual(self.stars("kid2")["scans"], 5)

    def test_every_member_of_the_leading_house_gets_the_cup(self):
        self.finale("kid1", OPEN)
        houses = {"houses": [{"code": "azure", "points": 90}, {"code": "crimson", "points": 40}, {"code": "gold", "points": 10}]}
        with mock.patch("zhidao_v4.campaign.houses", return_value=houses):
            body = self.finale("kid1", CLOSED)
        self.assertEqual(body["results"]["cup"]["houses"], ["azure"])
        cup = finale.cfg()["cup"]["frame"]
        holders = {r["account_id"] for r in self.sql("SELECT account_id FROM v4_case_inventory WHERE item_code=?", (cup,))}
        houses_of = {r["account_id"]: r["faction"] for r in self.sql("SELECT account_id, faction FROM v4_capture_factions WHERE season_id=1")}
        for name in KIDS:
            account = self.ids[name]
            if account in houses_of:
                self.assertEqual(account in holders, houses_of[account] == "azure")

    def test_only_staff_can_close_early_and_only_once(self):
        self.finale("kid1", OPEN)
        denied = self.clients["kid1"].post("/api/v4/campaign/auction/close", headers={"X-CSRF-Token": self.tokens["kid1"]})
        self.assertEqual(denied.status_code, 403)
        ok = self.clients["architect"].post("/api/v4/campaign/auction/close", headers={"X-CSRF-Token": self.tokens["architect"]})
        self.assertEqual(ok.status_code, 200, ok.text)
        self.assertEqual(ok.json()["state"], "closed")
        again = self.clients["architect"].post("/api/v4/campaign/auction/close", headers={"X-CSRF-Token": self.tokens["architect"]})
        self.assertEqual(again.status_code, 409)

    def test_config_is_valid(self):
        finale.validate()


del _Base  # иначе pytest соберёт и прогонит ещё раз все тесты кампании


if __name__ == "__main__":
    unittest.main()
