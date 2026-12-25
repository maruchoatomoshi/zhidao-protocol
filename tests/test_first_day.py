"""Находки репетиции первого дня поездки (2026-12-25)."""
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4/static/app"


def read(name):
    return (APP / name).read_text(encoding="utf-8")


class FirstDayTests(unittest.TestCase):
    def test_counselor_tools_open_without_an_address(self):
        # У плиток «Сезон» и «ZERO» нет href: new URL("") падал, и они не открывались.
        self.assertNotIn("new URL(link.href)", read("os-1.9/account.js"))

    def test_staff_pages_do_not_ask_with_a_system_window(self):
        # Внутри MAX confirm() может не показаться — «Запустить» молча не сработает.
        for page in ("season.js", "rollcall.js", "diaries.js", "stamps.js", "counselor.js", "zero-staff.js"):
            self.assertNotRegex(read(page), r"(?<![\w.])confirm\(", page)

    def test_live_coupons_are_not_counted_twice(self):
        signed = read("os-1.9/signed.js")
        self.assertIn("function coupons19(){return (shop?.bag?.walk||0)+(shopLive.active()?0:", signed)
        self.assertEqual(signed.count("capsule.items.walk"), 1)


if __name__ == "__main__":
    unittest.main()
