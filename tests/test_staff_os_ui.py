import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"


class StaffOsSkinTests(unittest.TestCase):
    def test_every_counsellor_page_loads_the_os_skin_last(self):
        for name in ("counselor", "rollcall", "diaries", "season", "zero-staff", "stamps"):
            html = (APP / f"{name}.html").read_text(encoding="utf-8")
            sheets = re.findall(r'<link rel="stylesheet" href="([^"]+)"', html)
            self.assertTrue(sheets[-1].startswith("./staff-os.css?v="), name)

    def test_counsellor_desktop_swaps_icons_and_keeps_a_way_back(self):
        js = (APP / "os-1.9" / "account.js").read_text(encoding="utf-8")
        for label in ("Участники", "Переклички", "Дневники", "Игрок"):
            self.assertIn(label, js)
        self.assertIn("zhidao.asParticipant", js)
        self.assertIn("deskSet(true)", js)

    def test_season_tool_is_reachable_from_the_counsellor_panel(self):
        js = (APP / "os-1.9" / "account.js").read_text(encoding="utf-8")
        self.assertIn("season:'Сезон'", js)
        self.assertIn('data-tool="season"', (APP / "counselor.html").read_text(encoding="utf-8"))
        page = (APP / "season.html").read_text(encoding="utf-8")
        script = (APP / "season.js").read_text(encoding="utf-8")
        import re as _re
        ids = set(_re.findall(r'\$\("([A-Za-z0-9]+)"\)', script))
        self.assertEqual([i for i in sorted(ids) if f'id="{i}"' not in page], [])
        self.assertNotIn("http://", script)
        self.assertNotIn("https://", script)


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


class ZeroStaffPageTests(unittest.TestCase):
    def test_every_day_of_the_trip_has_a_question_and_the_page_is_wired(self):
        import json
        data = json.loads((APP / "zero-staff.json").read_text(encoding="utf-8"))
        dates = [row["date"] for row in data["days"]]
        self.assertEqual(dates[0], "2027-01-03")
        self.assertEqual(dates[-1], "2027-01-16")      # вылет
        self.assertEqual(len(dates), 14)
        for row in data["days"]:
            self.assertTrue(row["came"] and row["question"] and row["ask"], row["date"])
        self.assertEqual(len(data["rules"]), 4)
        js = (APP / "os-1.9" / "account.js").read_text(encoding="utf-8")
        self.assertIn("'zero-staff':'ZERO'", js)
        self.assertIn('data-tool="zero-staff"', (APP / "counselor.html").read_text(encoding="utf-8"))
        page = (APP / "zero-staff.html").read_text(encoding="utf-8")
        script = (APP / "zero-staff.js").read_text(encoding="utf-8")
        import re as _re
        ids = set(_re.findall(r'\$\("([A-Za-z0-9]+)"\)', script))
        self.assertEqual([i for i in sorted(ids) if f'id="{i}"' not in page], [])
