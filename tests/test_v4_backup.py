"""Копии базы: снимаются на ходу, проверяются, старые удаляются, восстанавливаются."""
import tempfile
import unittest
from pathlib import Path

from zhidao_v4 import backup
from zhidao_v4.db import connect_database
from zhidao_v4.migrations import apply_migrations


class BackupTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.db, self.copies = self.root / "zhidao.db", self.root / "daily"
        apply_migrations(self.db)
        self.live = connect_database(self.db)          # копия снимается при открытой базе
        self.live.execute("CREATE TABLE note (text TEXT)")
        self.live.execute("INSERT INTO note VALUES ('before')")

    def tearDown(self):
        self.live.close()
        self.temp.cleanup()

    def notes(self):
        conn = connect_database(self.db)
        try:
            return [row[0] for row in conn.execute("SELECT text FROM note")]
        finally:
            conn.close()

    def test_copy_then_restore_keeps_the_replaced_database(self):
        copy = backup.backup(self.db, self.copies, keep=5)
        self.live.execute("INSERT INTO note VALUES ('after')")
        self.live.close()
        aside = backup.restore(self.db, copy)
        self.assertEqual(self.notes(), ["before"])
        self.assertTrue(aside.exists())
        with self.assertRaises(SystemExit):
            backup.main(["--db", str(self.db), "--restore", str(copy)])   # без --yes

    def test_only_old_copies_are_removed(self):
        self.copies.mkdir()
        for day in (1, 2, 3):
            (self.copies / f"zhidao-2026010{day}-000000.db.gz").write_bytes(b"old")
        (self.copies / "keep-me.txt").write_text("чужой файл")
        newest = backup.backup(self.db, self.copies, keep=2)
        self.assertEqual(sorted(p.name for p in self.copies.iterdir()),
                         ["keep-me.txt", "zhidao-20260103-000000.db.gz", newest.name])


if __name__ == "__main__":
    unittest.main()
