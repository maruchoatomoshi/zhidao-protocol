"""Заставка при запуске (intro.js, intro.css, intro-schedule.js).

Две сцены — «stamp» («В · Штамп») и «boot» («Б · Загрузка») — меняются по
расписанию поездки 3–18 января 2027 (решение пользователя 2026-12-07).
Расписание — чистая функция без сети, её гоняет Node (в CI он есть; без него
тест пропускается). Остальное проверяется без браузера: скрипты стоят в
<head> без defer, пружины грузятся раньше заставки, в разметке нет
inline-стилей (CSP style-src 'self'), картинка заставки лежит на диске.
Сам браузерный прогон — tools/check_v4_intro.cjs.
"""
import json
import re
import shutil
import subprocess
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4/static/app"


class IntroMarkupTests(unittest.TestCase):
    def setUp(self):
        self.html = (APP / "index.html").read_text(encoding="utf-8")
        self.head = self.html[:self.html.index("</head>")]
        self.js = (APP / "intro.js").read_text(encoding="utf-8")
        self.css = (APP / "intro.css").read_text(encoding="utf-8")

    def test_container_is_empty_and_scenes_are_built_by_the_script(self):
        block = re.search(r'<div class="app-intro" id="appIntro"[^>]*>(.*?)</div>', self.html, re.S)
        self.assertIsNotNone(block)
        self.assertEqual(block.group(1).strip(), "")
        self.assertNotIn(" src=", block.group(0))

    def test_no_inline_styles_in_scene_markup(self):
        # CSP: style-src 'self'. Атрибут style в строках innerHTML молча
        # не сработает; геометрию ставит element.style (CSSOM разрешён).
        self.assertNotRegex(self.js, r'<[a-z]+[^>]*\sstyle=')
        self.assertNotIn("setAttribute(\"style\"", self.js)
        self.assertNotIn("<style", self.js)

    def test_scripts_decide_before_first_paint(self):
        for name in ("intro-schedule.js", "intro.js"):
            tag = re.search(rf'<script src="\./{re.escape(name)}\?v=\w+"[^>]*>', self.head)
            self.assertIsNotNone(tag, name)
            self.assertNotIn("defer", tag.group(0), name)
        self.assertLess(self.head.index("intro-schedule.js"), self.head.index("intro.js"))
        tag = re.search(r'<script src="\./intro-sound\.js\?v=\w+"[^>]*>', self.head)
        self.assertIsNotNone(tag)
        self.assertNotIn("defer", tag.group(0))
        self.assertLess(self.head.index("intro-sound.js"), self.head.index("intro.js"))
        self.assertLess(self.head.index("intro.js"), self.head.index("intro.css"))

    def test_springs_load_before_the_intro(self):
        # Заставка берёт пружины из motion-kit.js: он обязан стоять раньше
        # и тоже без defer, а его стили — последними, поверх соседей.
        kit = re.search(r'<script src="\./motion-kit\.js\?v=\w+"[^>]*>', self.head)
        self.assertIsNotNone(kit)
        self.assertNotIn("defer", kit.group(0))
        self.assertLess(self.head.index("motion-kit.js"), self.head.index("intro-schedule.js"))
        sheets = re.findall(r'<link rel="stylesheet" href="\./([\w-]+\.css)', self.head)
        self.assertEqual(sheets[-1], "motion-kit.css")

    def test_logo_is_on_disk_and_used_by_both_scenes(self):
        self.assertTrue((APP / "assets/intro/logo.webp").is_file())
        self.assertIn("./assets/intro/logo.webp", self.js)
        self.assertIn("./assets/intro/logo.webp", self.css)

    def test_both_scenes_are_defined_and_styled(self):
        self.assertIn("sceneStamp", self.js)
        self.assertIn("sceneBoot", self.js)
        for cls in ("ai-bg-stamp", "ai-bg-boot", "ai-stamp", "ai-crt", "ai-iris"):
            self.assertIn(cls, self.css)
        # Первый кадр — цвет сцены, без вспышки чужого фона (в том числе ночью).
        for rule in ('html[data-intro="boot"]', 'html[data-intro="stamp"]', 'html[data-theme="dark"][data-intro="stamp"]'):
            self.assertIn(rule, self.css)

    def test_respects_motion_settings(self):
        self.assertIn("prefers-reduced-motion: reduce", self.js)
        self.assertIn("zhidao.v4.motion", self.js)
        self.assertIn("sessionStorage", self.js)


@unittest.skipUnless(shutil.which("node"), "нужен Node")
class IntroSoundTests(unittest.TestCase):
    def load(self):
        script = (
            "const S=require(process.argv[1]);"
            "console.log(JSON.stringify({cues:S.CUES,leave:S.LEAVE,voices:S.VOICES}));"
        )
        out = subprocess.run(["node", "-e", script, str(APP / "intro-sound.js")], capture_output=True, text=True, check=True).stdout
        return json.loads(out)

    def test_every_scene_has_its_own_sound_and_every_cue_has_a_voice(self):
        data = self.load()
        self.assertEqual(set(data["cues"]), {"stamp", "boot"})
        self.assertNotEqual(data["cues"]["stamp"], data["cues"]["boot"])
        for scene, cues in data["cues"].items():
            self.assertTrue(cues, scene)
            for ms, name, *_ in cues:
                self.assertIn(name, data["voices"], f"{scene}: {name}")
                self.assertGreaterEqual(ms, 0)
            self.assertIn(data["leave"][scene], data["voices"])

    def test_cues_end_before_the_scene_leaves(self):
        # Метки intro.js: «Штамп» уходит на 2250 мс, «Загрузка» — на 2400.
        data = self.load()
        for scene, leave_at in (("stamp", 2250), ("boot", 2400)):
            self.assertLessEqual(max(c[0] for c in data["cues"][scene]), leave_at, scene)

    def test_sound_respects_mute_and_makes_no_recordings(self):
        js = (APP / "intro-sound.js").read_text(encoding="utf-8")
        self.assertIn("zhidao.v4.sounds.muted", js)
        self.assertIn("introSound", js)
        self.assertNotRegex(js, r"decodeAudioData|\.mp3|\.ogg|\.wav|new Audio\(")


@unittest.skipUnless(shutil.which("node"), "нужен Node")
class IntroScheduleTests(unittest.TestCase):
    def pick(self, *isos):
        script = (
            "const S=require(process.argv[1]);"
            "console.log(JSON.stringify(process.argv.slice(2).map(i=>S.pick(Date.parse(i)))));"
        )
        out = subprocess.run(
            ["node", "-e", script, str(APP / "intro-schedule.js"), *isos],
            capture_output=True, text=True, check=True,
        ).stdout
        return json.loads(out)

    def test_first_seven_days_are_the_stamp(self):
        # Сезон-день начинается в 07:00 по Хайнаню (UTC+8), как у витрины.
        self.assertEqual(
            self.pick(
                "2027-01-03T07:00:00+08:00",   # первый день
                "2027-01-09T12:00:00+08:00",   # седьмой день
                "2027-01-10T06:59:00+08:00",   # ещё седьмой: восьмой начнётся в 07:00
            ),
            ["stamp"] * 3,
        )

    def test_next_eight_days_are_the_boot_and_the_last_day_stays(self):
        self.assertEqual(
            self.pick(
                "2027-01-10T07:00:00+08:00",   # восьмой день
                "2027-01-17T12:00:00+08:00",   # пятнадцатый
                "2027-01-18T12:00:00+08:00",   # день отъезда остаётся за «Загрузкой»
            ),
            ["boot"] * 3,
        )

    def test_before_the_trip_plays_the_stamp(self):
        self.assertEqual(self.pick("2026-12-07T12:00:00+08:00", "2027-01-02T20:00:00+08:00"), ["stamp"] * 2)

    def test_depends_on_the_instant_not_on_the_device_timezone(self):
        # 22:59 UTC 9 января — это 06:59 10 января на Хайнане: ещё «Штамп»;
        # минутой позже — «Загрузка», где бы ни стоял часовой пояс телефона.
        self.assertEqual(self.pick("2027-01-09T22:59:00Z", "2027-01-09T23:00:00Z"), ["stamp", "boot"])

    def test_garbage_input_falls_back_to_the_stamp(self):
        self.assertEqual(self.pick("не дата"), ["stamp"])


if __name__ == "__main__":
    unittest.main()
