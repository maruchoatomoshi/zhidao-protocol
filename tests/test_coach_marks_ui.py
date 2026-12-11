"""Интерактивные подсказки обучения: пузырь у кнопки вместо плашки с текстом сверху."""
import re
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"
HTML = (APP / "index.html").read_text(encoding="utf-8")
COACH_JS = (APP / "coach-marks.js").read_text(encoding="utf-8")
COACH_CSS = (APP / "coach-marks.css").read_text(encoding="utf-8")
TUTOR_CSS = (APP / "tutorial.css").read_text(encoding="utf-8")


def test_assets_load_in_the_right_order():
    assert HTML.index("coach-marks.css") < HTML.index("motion-kit.css")
    assert HTML.index("coach-marks.js") < HTML.index("tutorial.js")
    assert HTML.index("coach-marks.js") < HTML.index("guide.js")
    assert HTML.index("coach-marks.js") < HTML.index("capture-training.js")


def test_every_tutorial_points_at_a_real_control():
    """Каждый сценарий отдаёт target: подсказка показывает пальцем, а не только пишет."""
    for name in ("spy", "cipher", "outage", "smuggle"):
        src = (APP / f"tutorial-{name}.js").read_text(encoding="utf-8")
        assert "target" in src and "return { step, total, text, talk" in src, name
    shell = (APP / "tutorial.js").read_text(encoding="utf-8")
    assert "ZhidaoCoach.show" in shell and "tutor-coach" not in shell
    assert "tutor-coach" not in TUTOR_CSS


def test_capture_training_and_tour_use_the_bubble():
    for name in ("capture-training.js", "guide.js"):
        src = (APP / name).read_text(encoding="utf-8")
        assert "ZhidaoCoach.show" in src, name
        assert "ZhidaoCoach.hide" in src, name
        assert "innerHTML" not in src, name


def test_lessons_are_cards_with_feedback_not_a_wall_of_text():
    src = (APP / "games.js").read_text(encoding="utf-8")
    assert "lesson-card" in src and "lesson-option" in src and "is-wrong" in src
    assert "Попробовать · 3 шага" not in src


def test_coach_is_safe_and_never_blocks_touches():
    assert "innerHTML" not in COACH_JS
    ring = re.search(r"\.zc-ring \{[^}]*\}", COACH_CSS).group(0)
    assert "pointer-events: none" in ring


def test_font_floor_and_motion_gating():
    for css in (COACH_CSS, TUTOR_CSS):
        for size in re.findall(r"font(?:-size)?:[^;]*?(\d+(?:\.\d+)?)px", css):
            assert float(size) >= 11
        for line in css.splitlines():
            if re.search(r"\banimation\s*:", line) and "none" not in line:
                assert line.lstrip().startswith(":root[data-motion=\"full\"]"), line
