from __future__ import annotations

import hashlib
import re
import subprocess
import sys
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
APP_DIR = ROOT / "zhidao_v4" / "static" / "app"
INDEX = APP_DIR / "index.html"


class AppAssetVersionTests(unittest.TestCase):
    """Версия в адресе должна соответствовать содержимому файла.

    Приложение отдаёт версионные адреса как `immutable` на год. Пока тег
    правился руками, забыть его было делом одной правки CSS — и каталог
    имплантов уехал на сервер без единого стиля, потому что браузер
    совершенно законно держал прежнюю копию `aero-grade.css`. Ошибка при
    этом не видна ни в одном логе: сервер отдаёт новый файл тем, кто его
    просит, а никто не просит.
    """

    def test_versions_match_file_contents(self):
        result = subprocess.run(
            [sys.executable, "-X", "utf8", str(ROOT / "tools" / "stamp_assets.py"), "--check"],
            capture_output=True,
            text=True,
            encoding="utf-8",
            cwd=ROOT,
        )
        self.assertEqual(
            result.returncode,
            0,
            f"{result.stdout}\n{result.stderr}",
        )

    def test_versions_written_inside_scripts_match_too(self):
        # stamp_assets видит только index.html, а OS 1.9 подключает файлы из скриптов:
        # так «Разговорник» остался со старым адресом после починки тёмной темы.
        stale = []
        for host in [*APP_DIR.glob("os-1.9/*.js"), *APP_DIR.glob("os-1.9/*.html"), *APP_DIR.glob("*.html")]:
            text = host.read_text(encoding="utf-8", errors="ignore")
            for ref, version in re.findall(r"([\w./-]+\.(?:js|css|html|json))\?v=([0-9a-f]{6,})", text):
                target = next((p for p in (host.parent / ref, APP_DIR / ref) if p.exists()), None)
                self.assertIsNotNone(target, f"{host.name}: нет файла {ref}")
                data = target.read_bytes()
                if not any(h(data).hexdigest().startswith(version) for h in (hashlib.sha256, hashlib.sha1)):
                    stale.append(f"{host.name}: {ref}")
        self.assertEqual(stale, [])

    def test_every_local_asset_reference_is_versioned(self):
        # Адрес без ?v= обслуживается как no-cache: работать будет, но каждый
        # заход снова спрашивает сервер. Для файла, который не меняется
        # месяцами, это лишний обмен на плохой связи.
        text = INDEX.read_text(encoding="utf-8")
        unversioned = [
            match.group("path")
            for match in re.finditer(
                r'(?:src|href)="\./(?P<path>[^"?]+\.(?:css|js))"', text
            )
        ]
        self.assertEqual(unversioned, [], "ссылки без версии")

    def test_referenced_files_exist(self):
        text = INDEX.read_text(encoding="utf-8")
        missing = [
            match.group("path")
            for match in re.finditer(r'(?:src|href)="\./(?P<path>[^"?]+)\?v=', text)
            if not (APP_DIR / match.group("path")).exists()
        ]
        self.assertEqual(missing, [], "ссылки на несуществующие файлы")


if __name__ == "__main__":
    unittest.main()
