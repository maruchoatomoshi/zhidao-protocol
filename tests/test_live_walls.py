"""Живые обои: has() и make() должны работать в настоящем порядке вызова.

Раньше has() обращался к списку сцен из чужой области видимости и ронял
весь 3D-магазин с сообщением «нужен WebGL 2».
"""
import json
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "zhidao_v4/static/app"


@unittest.skipUnless(shutil.which("node"), "нужен node")
class LiveWallsTests(unittest.TestCase):
    def test_every_live_wallpaper_on_sale_is_known(self):
        shop = json.loads((APP / "assets/shop/shop.json").read_text(encoding="utf-8"))
        sold = sorted(item["code"] for item in shop["items"] if item["code"].startswith("wp_live_"))
        self.assertTrue(sold)
        script = (
            "const window={},document={currentScript:{src:''},createElement:()=>({getContext:()=>null})};"
            "new Function('window','document',require('fs').readFileSync(process.argv[1],'utf8'))(window,document);"
            "const w=window.LiveWalls,codes=JSON.parse(process.argv[2]);"
            "console.log(JSON.stringify([codes.filter(c=>w.has(c)),w.has('wp_dune'),w.has('wp_live_nope'),w.has(null)]))"
        )
        out = subprocess.run(["node", "-e", script, str(APP / "live-walls.js"), json.dumps(sold)],
                             capture_output=True, text=True, check=True).stdout
        self.assertEqual(json.loads(out), [sold, False, False, False])


if __name__ == "__main__":
    unittest.main()
