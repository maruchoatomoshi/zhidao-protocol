"""Комнаты: расселяет вожатый, ребёнок видит только своих соседей и только после запуска."""
import unittest

from tests import test_v4_shop as shop_tests
from zhidao_v4 import dorm

PATH = "/api/v4/seasons/1/dorm"


class DormTests(unittest.TestCase):
    setUp, tearDown, sql = shop_tests.ShopTests.setUp, shop_tests.ShopTests.tearDown, shop_tests.ShopTests.sql

    def put(self, who, names, room):
        return self.clients[who].post(PATH, json={"account_ids": [self.ids[n] for n in names], "room": room},
                                      headers={"X-CSRF-Token": self.tokens[who]})

    def see(self, who):
        return self.clients[who].get(PATH).json()

    def test_room_numbers_are_tidied_and_sorted_like_people_do(self):
        self.assertEqual(dorm.clean_room(" № 5  а "), "5 A")
        self.assertEqual(sorted(["1024", "512", "5-10", "5-9", "ЛЮКС"], key=dorm.natural),
                         ["5-9", "5-10", "512", "1024", "ЛЮКС"])

    def test_the_counselor_places_and_neighbours_see_each_other(self):
        self.assertEqual(self.see("alice"), {"manage": False, "room": None, "mates": []})
        self.assertEqual(self.put("alice", ["alice"], "512").status_code, 403)
        self.assertEqual(self.put("staff", ["alice"], "№").status_code, 400)
        done = self.put("staff", ["alice", "boris"], "№512")
        self.assertEqual(done.status_code, 200, done.text)
        self.assertEqual([(r["room"], [p["name"] for p in r["people"]]) for r in done.json()["rooms"]],
                         [("512", ["Alice", "Boris"])])
        self.assertEqual(done.json()["loose"], [])
        self.assertEqual(self.see("alice"), {"manage": False, "room": "512", "mates": ["Boris"]})

        self.put("staff", ["boris"], "513")
        self.assertEqual(self.see("alice")["mates"], [])
        self.put("staff", ["alice"], None)
        self.assertIsNone(self.see("alice")["room"])
        self.assertEqual([p["name"] for p in self.see("staff")["loose"]], ["Alice"])
        self.assertEqual(self.sql("SELECT COUNT(*) AS n FROM v4_audit_log WHERE action='dorm.place'")[0]["n"], 4)
        members = self.clients["staff"].get("/api/v4/seasons/1/counselor").json()["members"]
        self.assertEqual({m["name"]: m["room"] for m in members}, {"Alice": None, "Boris": "513"})

    def test_strangers_are_neither_shown_nor_placed(self):
        self.assertEqual(self.clients["stranger"].get(PATH).status_code, 403)
        self.assertEqual(self.put("staff", ["alice", "stranger"], "512").status_code, 409)
        self.assertEqual(len(self.see("staff")["loose"]), 2)      # не поселился никто

    def test_children_learn_the_room_only_after_the_start(self):
        self.sql("UPDATE v4_seasons SET status='draft' WHERE id=1")
        self.assertEqual(self.put("staff", ["alice", "boris"], "512").status_code, 200)
        self.assertEqual(self.see("alice"), {"manage": False, "room": None, "mates": []})
        self.assertFalse(self.see("staff")["live"])
        self.sql("UPDATE v4_seasons SET status='closed' WHERE id=1")
        self.assertEqual(self.see("alice")["mates"], ["Boris"])
        self.assertEqual(self.put("staff", ["alice"], None).status_code, 409)


if __name__ == "__main__":
    unittest.main()
