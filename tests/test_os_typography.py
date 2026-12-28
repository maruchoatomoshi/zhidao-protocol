"""Один шрифт на всех экранах OS 1.9: детских, вожатых и в играх."""

from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"


def read(name: str) -> str:
    return (APP / name).read_text(encoding="utf-8")


def test_fonts19_is_loaded_everywhere() -> None:
    assert "fonts19.css?v=" in read("os-1.9/index.html")
    assert "fonts19.css?v=" in read("os-1.9/travel.html")
    # Окна с 3D (srcdoc) и живые игры получают шрифт отдельно.
    assert read("os-1.9/signed.js").count("fonts19.css") >= 2
    for name in ("staff-os.css", "agent-station.css", "outage-station.css", "royale-training.css"):
        # @import работает только в самом начале файла.
        assert read(name).lstrip().startswith('@import "os-1.9/fonts19.css"'), name


def test_font_files_exist() -> None:
    import re

    urls = re.findall(r"url\(([^)]+)\)", read("os-1.9/fonts19.css"))
    assert urls
    for url in urls:
        assert (APP / "os-1.9" / url.strip("'\"").split("?")[0]).resolve().is_file(), url


def test_zero_pairs_do_not_inherit_the_diary_mark_grid() -> None:
    # diaries.css раскладывает #marks в четыре колонки под оценки.
    assert "#marks{display:block}" in read("zero-staff.css")
