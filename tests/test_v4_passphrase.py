"""Пароль с бумажки: три простых слова и две цифры."""
import re
import unittest

from zhidao_v4.passphrase import WORDS, passphrase
from zhidao_v4.security import validate_password


class PassphraseTests(unittest.TestCase):
    def test_readable_and_long_enough(self):
        self.assertEqual(len(WORDS), len(set(WORDS)))
        self.assertGreaterEqual(len(WORDS), 150)
        for word in WORDS:
            self.assertRegex(word, r"^[a-z]{3,8}$")
        for _ in range(200):
            value = passphrase()
            validate_password(value)                      # не короче двенадцати знаков
            self.assertRegex(value, r"^[a-z]+-[a-z]+-[a-z]+-[2-9]{2}$")


if __name__ == "__main__":
    unittest.main()
