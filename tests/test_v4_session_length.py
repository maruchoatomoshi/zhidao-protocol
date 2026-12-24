"""Сколько держится вход: участнику неделю, организатору полдня."""
import unittest

from fastapi.testclient import TestClient

from tests import test_v4_shop as shop_tests

WEEK, HALF_DAY = 7 * 24 * 3600, 12 * 3600


class SessionLengthTests(unittest.TestCase):
    setUp, tearDown, sql = shop_tests.ShopTests.setUp, shop_tests.ShopTests.tearDown, shop_tests.ShopTests.sql

    def cookie_age(self, username):
        with TestClient(self.app) as client:
            answer = client.post("/api/v4/auth/login", json={"username": username, "password": shop_tests.PASSWORD})
        self.assertEqual(answer.status_code, 200, answer.text)
        return {int(part.split("=")[1]) for header in answer.headers.get_list("set-cookie")
                for part in header.split("; ") if part.lower().startswith("max-age=")}

    def test_children_stay_a_week_and_the_team_half_a_day(self):
        # стенд магазина поднят с session_hours=1: это срок организатора
        self.app.state.session_hours = 12
        self.assertEqual(self.cookie_age("alice"), {WEEK})
        self.sql("INSERT INTO v4_role_assignments(account_id,role_code) VALUES (?,'operator')", (self.ids["boris"],))
        self.assertEqual(self.cookie_age("boris"), {HALF_DAY})


if __name__ == "__main__":
    unittest.main()
