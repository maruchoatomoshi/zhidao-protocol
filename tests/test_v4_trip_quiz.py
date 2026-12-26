"""Квиз о Хайнане: одна попытка, звёзды участнику, ответы не видны заранее."""
import unittest

from tests import test_v4_shop as shop_tests
from zhidao_v4 import trip_quiz
from zhidao_v4.db import connect_database, immediate_transaction
from zhidao_v4.provision import provision_local_account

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
        self.sql("""UPDATE v4_seasons SET status='draft',
            metadata_json='{"welcome_at":"2020-01-01T00:00:00+00:00"}' WHERE id=1""")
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

    def test_welcome_opens_when_organizer_says_and_replay_lasts_a_week(self):
        self.sql("UPDATE v4_seasons SET status='draft' WHERE id=1")
        alice, path = self.clients["alice"], "/api/v4/seasons/1/welcome"
        closed = {"opens_at": None, "open": False, "replay": False, "manage": False}
        self.assertEqual(alice.get(path).json(), closed)
        self.assertEqual(alice.get(PATH).status_code, 409)
        self.assertEqual(self.send("alice", RIGHT).status_code, 409)
        self.assertEqual(self.clients["staff"].get(PATH).status_code, 200)        # штат может посмотреть заранее
        self.assertEqual(self.clients["stranger"].get(path).status_code, 403)
        refused = self.clients["staff"].post(path, json={"in_minutes": 0}, headers={"X-CSRF-Token": self.tokens["staff"]})
        self.assertEqual(refused.status_code, 403)                                # не Марк Альбертович

        conn = connect_database(self.path)
        with immediate_transaction(conn):
            provision_local_account(conn, username="boss", password=shop_tests.PASSWORD,
                                    display_name="Boss", role_code="architect")
        conn.close()
        boss = shop_tests.TestClient(self.app)
        self.addCleanup(boss.close)
        token = boss.post("/api/v4/auth/login", json={"username": "boss", "password": shop_tests.PASSWORD}
                          ).json()["csrf_token"]
        put = lambda minutes: boss.post(path, json={"in_minutes": minutes}, headers={"X-CSRF-Token": token})

        later = put(60).json()
        self.assertEqual((later["open"], later["replay"], bool(later["opens_at"])), (False, False, True))
        self.assertEqual(alice.get(PATH).status_code, 409)
        self.assertEqual(put(0).json()["replay"], True)
        self.assertEqual(alice.get(PATH).status_code, 200)
        self.sql("""UPDATE v4_seasons SET metadata_json='{"welcome_at":"2020-01-01T00:00:00+00:00"}' WHERE id=1""")
        week_later = alice.get(path).json()
        self.assertEqual((week_later["open"], week_later["replay"]), (True, False))
        self.assertEqual(put(None).json()["opens_at"], None)
        self.assertEqual(alice.get(path).json(), closed)

    def test_outsiders_closed_trip_and_bad_answers(self):
        self.assertEqual(self.clients["stranger"].get(PATH).status_code, 403)
        self.assertEqual(self.send("alice", RIGHT[:-1]).status_code, 422)
        self.assertEqual(self.send("alice", [7] * 10).status_code, 400)
        self.sql("UPDATE v4_seasons SET status='closed' WHERE id=1")
        self.assertEqual(self.send("alice", RIGHT).status_code, 409)


if __name__ == "__main__":
    unittest.main()
