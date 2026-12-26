"""Своя аватарка: только маленький JPEG, видят свои, вожатый может убрать."""
import base64
import unittest

from tests import test_v4_shop as shop_tests

JPEG = b"\xff\xd8\xff" + b"0" * 64 + b"\xff\xd9"
MINE = "/api/v4/me/avatar"


class AvatarTests(unittest.TestCase):
    setUp, tearDown, sql = shop_tests.ShopTests.setUp, shop_tests.ShopTests.tearDown, shop_tests.ShopTests.sql

    def post(self, who, path, body):
        return self.clients[who].post(path, json=body, headers={"X-CSRF-Token": self.tokens[who]})

    def test_upload_look_and_moderate(self):
        alice, boris = self.clients["alice"], self.clients["boris"]
        photo = f"/api/v4/avatars/{self.ids['alice']}"
        self.assertEqual(alice.get(MINE).json()["hash"], None)
        for bad in (b"GIF89a-not-a-jpeg", JPEG + b"x" * 200000):
            self.assertEqual(self.post("alice", MINE, {"image": base64.b64encode(bad).decode()}).status_code, 422)
        saved = self.post("alice", MINE, {"image": base64.b64encode(JPEG).decode()})
        self.assertEqual(saved.status_code, 200, saved.text)
        self.assertEqual(alice.get(MINE).json()["hash"], saved.json()["hash"])
        self.assertEqual(boris.get(photo).content, JPEG)                          # сосед по поездке
        self.assertEqual(self.clients["stranger"].get(photo).status_code, 404)    # не из поездки
        rows = self.clients["staff"].get("/api/v4/seasons/1/counselor").json()["members"]
        self.assertEqual({r["name"]: r["avatar"] for r in rows}, {"Alice": saved.json()["hash"], "Boris": None})

        drop = "/api/v4/seasons/1/avatar/remove"
        self.assertEqual(self.post("boris", drop, {"account_id": self.ids["alice"]}).status_code, 403)
        self.assertEqual(self.post("staff", drop, {"account_id": self.ids["alice"]}).status_code, 200)
        self.assertEqual(boris.get(photo).status_code, 404)
        self.assertEqual([r["action"] for r in self.sql("SELECT action FROM v4_audit_log WHERE action LIKE 'avatar.%'")],
                         ["avatar.remove"])

        self.post("alice", MINE, {"image": base64.b64encode(JPEG).decode()})
        self.assertEqual(self.post("alice", MINE + "/remove", None).json()["hash"], None)


if __name__ == "__main__":
    unittest.main()
