"""«Все на месте» отмечает только тех, у кого отметки ещё нет."""
import unittest
import uuid

from tests import test_v4_shop as shop_tests

PATH = "/api/v4/seasons/1/rollcalls"


class RollcallPresentTests(unittest.TestCase):
    setUp, tearDown, sql = shop_tests.ShopTests.setUp, shop_tests.ShopTests.tearDown, shop_tests.ShopTests.sql

    def post(self, path, body, who="staff", key=None):
        return self.clients[who].post(path, json=body, headers={
            "X-CSRF-Token": self.tokens[who], "X-Idempotency-Key": key or str(uuid.uuid4())})

    def sheet(self):
        return self.clients["staff"].get(PATH).json()["calls"][0]

    def test_marks_the_rest_and_keeps_explicit_marks(self):
        today = self.clients["staff"].get(PATH).json()["today"]
        call = self.post(PATH, {"kind": "morning", "day": today}).json()["id"]
        alice, boris = self.ids["alice"], self.ids["boris"]
        root = f"{PATH}/{today}/{call}"
        self.post(root + "/mark", {"account_id": boris, "status": "absent", "revision": 0})
        self.assertEqual(self.post(root + "/present", {"account_ids": [alice]}, "alice").status_code, 403)
        key = str(uuid.uuid4())
        for _ in range(2):   # повтор того же нажатия отдаёт тот же ответ
            answer = self.post(root + "/present", {"account_ids": [alice, boris, 999]}, key=key)
            self.assertEqual(answer.json()["marked"], 1, answer.text)
        members = self.sheet()["members"]
        self.assertEqual(members[str(alice)]["status"], "present")
        self.assertEqual(members[str(boris)]["status"], "absent")
        self.assertEqual(self.sheet()["revision"], answer.json()["revision"])
        again = self.post(root + "/present", {"account_ids": [alice]}).json()
        self.assertEqual((again["marked"], again["revision"]), (0, answer.json()["revision"]))
        closed = self.post(root + "/close", {"revision": again["revision"]})
        self.assertEqual(closed.status_code, 200, closed.text)


if __name__ == "__main__":
    unittest.main()
