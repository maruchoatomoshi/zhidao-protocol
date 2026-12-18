import base64
import hashlib
import unittest
from pathlib import Path

from tests import test_v4_cases as fixtures
from zhidao_v4.music import duration


class MusicTests(unittest.TestCase):
    tearDown = fixtures.CaseTests.tearDown
    sql = fixtures.CaseTests.sql
    headers = fixtures.CaseTests.headers
    url = "/api/v4/admin/music/1"
    player = "/api/v4/seasons/1/music"

    def setUp(self):
        fixtures.CaseTests.setUp(self)
        self.admin = self.clients["staff"]
        self.alice = self.clients["alice"]
        self.assertEqual(self.admin.get(self.url).status_code, 403)
        self.sql("UPDATE v4_role_assignments SET role_code='architect' WHERE account_id=?", (self.ids["staff"],))
        self.raw = Path("design/zhidao-os/moon.mp3").read_bytes()
        self.key = hashlib.sha256(self.raw).hexdigest()
        self.song = self.player+"/"+self.key

    def post(self, path, **data):
        return self.admin.post(self.url+"/"+path, json=data, headers=self.headers("staff"))

    def upload(self):
        for i in range(0,len(self.raw),300000):
            chunk = self.raw[i:i+300000]
            res = self.post("upload", title="Музыка", key=self.key, offset=i,
                            last=i+len(chunk)==len(self.raw), data=base64.b64encode(chunk).decode())
            self.assertEqual(res.status_code, 200, res.text)
        return res.json()

    def test_private_then_published(self):
        self.assertGreater(duration(self.raw), 50)
        self.assertEqual(self.alice.get(self.url).status_code, 403)
        self.assertEqual(self.upload()["revision"], 1)
        self.assertEqual(self.alice.get(self.song).status_code, 404)
        self.assertEqual(self.admin.get(self.song).content, self.raw)
        lists = [dict(name="Ночь", tracks=[self.key])]
        self.assertEqual(self.post("save", revision=1, lists=lists, active=0).status_code, 200)
        self.assertEqual(self.post("save", revision=1, lists=lists, active=0).status_code, 409)
        self.assertEqual(self.alice.get(self.player).json()["tracks"][0]["key"], self.key)
        part = self.alice.get(self.song, headers={"Range":"bytes=50-99"})
        self.assertEqual(part.status_code, 206)
        self.assertEqual(part.content, self.raw[50:100])
        self.assertEqual(self.clients["boris"].get("/api/v4/seasons/2/music").status_code, 403)
        self.assertEqual(self.post("save", revision=2, lists=lists, remove=self.key).status_code, 409)
        self.assertEqual(self.post("save", revision=2, lists=[dict(name="День",tracks=[])],
                                   remove=self.key).status_code, 200)
        self.assertEqual(self.admin.get(self.song).status_code, 404)

    def test_invalid_uploads(self):
        args = dict(title="test", key=hashlib.sha256(b"bad").hexdigest(), offset=0, last=True, data="YmFk")
        self.assertEqual(self.admin.post(self.url+"/upload", json=args).status_code, 403)
        self.assertEqual(self.post("upload", **args).status_code, 422)
        self.assertEqual(self.post("upload", **dict(args,title="<img>")).status_code, 422)
        self.assertEqual(self.post("upload", **dict(args,offset=100)).status_code, 409)
        self.assertEqual(self.post("upload", **dict(args,key=self.key)).status_code, 409)
        self.assertEqual(self.admin.get(self.url).json()["tracks"], {})
