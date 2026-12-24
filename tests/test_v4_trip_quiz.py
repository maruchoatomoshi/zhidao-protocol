"""Квиз о Хайнане: одна попытка, звёзды участнику, ответы не видны заранее."""
import unittest

from tests import test_v4_shop as shop_tests
from zhidao_v4 import trip_quiz

PATH = "/api/v4/seasons/1/quiz"
RIGHT = [q[2] for q in trip_quiz.QUESTIONS]


class TripQuizTests(unittest.TestCase):
    setUp, tearDown, sql = shop_tests.ShopTests.setUp, shop_tests.ShopTests.tearDown, shop_tests.ShopTests.sql

    def send(self, who, answers):
        return self.clients[who].post(PATH, json={"answers": answers}, headers={"X-CSRF-Token": self.tokens[who]})

    def stars(self, who):
        rows = self.sql("SELECT stars FROM v4_case_wallets WHERE season_id=1 AND account_id=?", (self.ids[who],))
        return rows[0]["stars"] if rows else 0

    def test_one_attempt_before_the_trip_pays_once(self):
        self.sql("UPDATE v4_seasons SET status='draft' WHERE id=1")
        before = self.stars("alice")
        opened = self.clients["alice"].get(PATH).json()
        self.assertEqual(len(opened["questions"]), 10)
        self.assertEqual(set(opened["questions"][0]), {"text", "options"})   # верный ответ не отдаётся
        answers = list(RIGHT)
        answers[0] = (answers[0] + 1) % 3
        done = self.send("alice", answers)
        self.assertEqual(done.status_code, 200, done.text)
        self.assertEqual((done.json()["done"]["score"], done.json()["done"]["stars"]), (9, 18))
        self.assertEqual(self.stars("alice"), before + 18)
        again = self.send("alice", RIGHT).json()                              # второй раз не переписывает
        self.assertEqual(again["done"]["score"], 9)
        self.assertEqual(self.stars("alice"), before + 18)
        self.assertEqual(self.clients["alice"].get(PATH).json()["questions"], [])
        ops = self.sql("SELECT stars_delta FROM v4_economy_operations WHERE operation='quiz.reward'")
        self.assertEqual([r["stars_delta"] for r in ops], [18])

    def test_outsiders_closed_trip_and_bad_answers(self):
        self.assertEqual(self.clients["stranger"].get(PATH).status_code, 403)
        self.assertEqual(self.send("alice", RIGHT[:-1]).status_code, 422)
        self.assertEqual(self.send("alice", [7] * 10).status_code, 400)
        self.sql("UPDATE v4_seasons SET status='closed' WHERE id=1")
        self.assertEqual(self.send("alice", RIGHT).status_code, 409)


if __name__ == "__main__":
    unittest.main()
