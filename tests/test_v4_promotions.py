import unittest
from unittest.mock import patch

from tests import test_v4_cases as fixtures


class PromotionTests(unittest.TestCase):
    tearDown = fixtures.CaseTests.tearDown
    sql = fixtures.CaseTests.sql
    headers = fixtures.CaseTests.headers
    state = fixtures.CaseTests.state
    grant = fixtures.CaseTests.grant
    url = "/api/v4/admin/promotions/1"

    def setUp(self):
        fixtures.CaseTests.setUp(self)
        self.admin = self.clients["staff"]
        self.player = self.clients["alice"]
        self.assertEqual(self.admin.get(self.url).status_code,403)
        self.sql("UPDATE v4_role_assignments SET role_code='architect' WHERE account_id=?", (self.ids["staff"],))
        timer = patch("zhidao_v4.promotions.clock", return_value="2027-01-02T08:00")
        self.now = timer.start()
        self.addCleanup(timer.stop)
        self.event = dict(kind="holiday",title="Праздник",start="2027-01-02T09:00",end="2027-01-02T12:00")

    def change(self,revision=0,**data):
        return self.admin.post(self.url,headers=self.headers("staff"),json=dict(revision=revision,**data))

    def test_schedule(self):
        self.assertEqual(self.player.get(self.url).status_code,403)
        self.assertEqual(self.admin.post(self.url,json=dict(revision=0,event=self.event)).status_code,403)
        self.assertEqual(self.change(event=self.event).status_code,200)
        self.assertEqual(self.change(event=self.event).status_code,409)
        path="/api/v4/seasons/1/promotions"
        self.assertEqual(self.player.get(path).json()["events"][0]["title"],"Праздник")
        self.assertEqual(self.clients["boris"].get("/api/v4/seasons/2/promotions").status_code,403)
        self.assertEqual(self.change(1,event=dict(self.event,end="2027-02-30T12:00")).status_code,400)
        self.sql("UPDATE v4_seasons SET status='draft' WHERE id=1")
        self.assertFalse(self.player.get(path).json()["events"])
        self.assertEqual(self.change(1,cancel=self.admin.get(self.url).json()["events"][0]["id"]).status_code,200)
        self.assertFalse(self.admin.get(self.url).json()["events"])

    def test_double_and_replay(self):
        self.grant(3)
        normal=self.state()["rules_version"]
        event=dict(self.event,kind="double")
        self.assertEqual(self.change(event=event).status_code,200)
        self.assertEqual(self.change(1,event=event).status_code,409)
        self.assertEqual(self.state()["rules_version"],normal)
        self.now.return_value=event["start"]
        self.assertEqual(self.state(season=2)["rules_version"],normal)
        version=self.state()["rules_version"]
        self.assertNotEqual(version,normal)
        headers=self.headers("alice")
        url="/api/v4/seasons/1/cases/open"
        self.assertEqual(self.player.post(url,headers=headers).status_code,409)
        headers["X-Case-Version"]=version
        with patch("zhidao_v4.cases.secrets.randbelow",side_effect=[0,40]):
            first=self.player.post(url,headers=headers)
        self.assertEqual(first.json()["stars"],60)
        self.now.return_value=event["end"]
        self.assertEqual(self.player.post(url,headers=headers).json(),first.json())
        self.assertEqual(self.state()["rules_version"],normal)
        self.assertEqual(self.state()["scans"],2)

    def test_price_and_expiry(self):
        self.sql("INSERT INTO v4_case_wallets(season_id,account_id,stars) VALUES(1,?,999)",(self.ids["alice"],))
        url="/api/v4/seasons/1/shop"
        before=self.player.get(url).json()
        item=before["vitrine"][0]
        sale=dict(self.event,kind="sale",percent=50,item=item["code"])
        self.assertEqual(self.change(event=sale).status_code,200)
        self.assertEqual(self.change(1,event=dict(sale,item="")).status_code,409)
        self.now.return_value=sale["start"]
        offer=next(x for x in self.player.get(url).json()["vitrine"] if x["code"]==item["code"])
        self.assertEqual(offer["price"],item["price"]//2)
        def buy(price):
            return self.player.post(url+"/buy",headers=self.headers("alice"),json=dict(
                item_code=item["code"],shop_day=before["shop_day"],expected_price=price))
        self.assertEqual(buy(item["price"]).status_code,409)
        self.assertEqual(buy(offer["price"]).json()["stars"],999-offer["price"])
        self.now.return_value=sale["end"]
        self.assertEqual(buy(offer["price"]).status_code,409)
        self.assertEqual(self.player.get(url).json()["vitrine"][0]["price"],item["price"])
