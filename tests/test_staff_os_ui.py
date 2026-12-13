import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"


class StaffOsSkinTests(unittest.TestCase):
    def test_every_counsellor_page_loads_the_os_skin_last(self):
        for name in ("counselor", "rollcall", "diaries"):
            html = (APP / f"{name}.html").read_text(encoding="utf-8")
            sheets = re.findall(r'<link rel="stylesheet" href="([^"]+)"', html)
            self.assertTrue(sheets[-1].startswith("./staff-os.css?v="), name)

    def test_counsellor_desktop_swaps_icons_and_keeps_a_way_back(self):
        js = (APP / "os-1.9" / "account.js").read_text(encoding="utf-8")
        for label in ("Участники", "Переклички", "Дневники", "Игрок"):
            self.assertIn(label, js)
        self.assertIn("zhidao.asParticipant", js)
        self.assertIn("deskSet(true)", js)


if __name__ == "__main__":
    unittest.main()


class ArchitectOsSkinTests(unittest.TestCase):
    """Консоль Архитектора в стиле OS: отдельный файл стилей, вкладка «Кампания» грузится."""

    ARCH = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "architect"

    def test_skin_is_linked_last_and_campaign_tab_loads(self):
        html = (self.ARCH / "index.html").read_text(encoding="utf-8")
        self.assertTrue((self.ARCH / "architect-os.css").exists())
        links = [ln for ln in html.splitlines() if 'rel="stylesheet"' in ln]
        self.assertIn("architect-os.css", links[-1])
        js = (self.ARCH / "architect.js").read_text(encoding="utf-8")
        self.assertIn('campaign: ["ZHIDAO / КАМПАНИЯ", "Кампания"]', js)
        self.assertIn('view === "campaign"', js)


class WindowsOsSkinTests(unittest.TestCase):
    """Медали, «Китайский на сегодня» и входящие в OS 1.9 берут тёмную тему."""

    def test_skin_exists_and_is_loaded_after_inbox_css(self):
        os19 = APP / "os-1.9"
        css = (os19 / "windows-os.css").read_text(encoding="utf-8")
        for sel in ("#medals19", "#daily19", "#noticeInbox"):
            self.assertIn(sel, css)
        account = (os19 / "account.js").read_text(encoding="utf-8")
        # inbox.js добавляет inbox.css при монтировании, поэтому тема подключается после него
        self.assertLess(account.index("window.mountInbox?.("), account.index("windows-os.css"))
