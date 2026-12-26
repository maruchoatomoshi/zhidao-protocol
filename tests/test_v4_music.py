"""Музыка сезона: название и обложка трека, доступ и удаление."""
import base64
import hashlib
import unittest
import uuid

from tests import test_v4_shop as shop_tests
from zhidao_v4.db import connect_database, immediate_transaction
from zhidao_v4.provision import provision_local_account

# Десять кадров MPEG1 layer III 128 кбит/с, 44,1 кГц — около четверти секунды тишины.
MP3 = (b"\xff\xfb\x90\x00" + b"\x00" * 413) * 10
JPEG = b"\xff\xd8\xff" + b"0" * 64 + b"\xff\xd9"
ADMIN = "/api/v4/admin/music/1"


class MusicTests(unittest.TestCase):
    setUp, tearDown = shop_tests.ShopTests.setUp, shop_tests.ShopTests.tearDown

    def architect(self):
        conn = connect_database(self.path)
        with immediate_transaction(conn):
            provision_local_account(conn, username="boss", password=shop_tests.PASSWORD,
                                    display_name="Boss", role_code="architect")
        conn.close()
        client = shop_tests.TestClient(self.app)
        token = client.post("/api/v4/auth/login", json={"username": "boss", "password": shop_tests.PASSWORD}
                            ).json()["csrf_token"]
        self.addCleanup(client.close)
        return lambda path, body: client.post(path, json=body, headers={
            "X-CSRF-Token": token, "X-Idempotency-Key": str(uuid.uuid4())})

    def test_title_and_cover(self):
        post, alice = self.architect(), self.clients["alice"]
        key = hashlib.sha256(MP3).hexdigest()
        data = post(ADMIN + "/upload", {"key": key, "title": "Старое", "offset": 0, "last": True,
                                        "data": base64.b64encode(MP3).decode()}).json()
        lists = [{"name": "Хайнань", "tracks": [key]}]
        data = post(ADMIN + "/save", {"revision": data["revision"], "lists": lists, "active": 0}).json()
        cover = f"/api/v4/seasons/1/music/{key}/cover"
        self.assertEqual(alice.get(cover).status_code, 404)
        body = {"revision": data["revision"], "key": key, "title": "Новое",
                "cover": base64.b64encode(b"GIF89a").decode()}
        self.assertEqual(post(ADMIN + "/track", body).status_code, 422)
        body["cover"] = base64.b64encode(JPEG).decode()
        data = post(ADMIN + "/track", body).json()
        self.assertEqual(post(ADMIN + "/track", body).status_code, 409)   # старая редакция
        track = alice.get("/api/v4/seasons/1/music").json()["tracks"][0]
        self.assertEqual((track["title"], track["cover"]), ("Новое", hashlib.sha256(JPEG).hexdigest()[:16]))
        self.assertEqual(alice.get(cover).content, JPEG)
        self.assertEqual(self.clients["stranger"].get(cover).status_code, 403)
        data = post(ADMIN + "/track", {"revision": data["revision"], "key": key, "drop_cover": True}).json()
        self.assertNotIn("cover", data["tracks"][key])
        self.assertEqual(data["tracks"][key]["title"], "Новое")
        self.assertEqual(alice.get(cover).status_code, 404)
        data = post(ADMIN + "/track", {"revision": data["revision"], "key": key,
                                       "cover": base64.b64encode(JPEG).decode()}).json()
        post(ADMIN + "/save", {"revision": data["revision"], "lists": [{"name": "Хайнань", "tracks": []}],
                               "active": None, "remove": key})
        self.assertEqual(list((self.path.parent / "season-music" / "1").iterdir()), [])


if __name__ == "__main__":
    unittest.main()
