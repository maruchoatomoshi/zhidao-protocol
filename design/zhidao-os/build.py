"""Compile the offline edition and the directory-based static preview."""
import base64
import json
import mimetypes
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OFFLINE = "ZHIDAO-OS-1.8.html"
ASSET = re.compile(r"@([\w-]+\.(?:otf|mp3|woff2|svg|png|jpg|webp))")
GAMES = {
    "mart": "games/ZHIDAO-Mart-4.html",
    "cases": "games/ZHIDAO-Capsule.html",
    "agent": "games/ZHIDAO-Agent.html",
    "fault": "games/BlueJoy-Outage.html",
    "customs": "games/ZHIDAO-Customs.html",
    "royale": "games/Training.html",
}


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def encode(data):
    return base64.b64encode(data).decode("ascii")


def inline(match):
    name = match[1]
    mime = mimetypes.guess_type(name)[0] or "application/octet-stream"
    return f"data:{mime};base64," + encode((ROOT / name).read_bytes())


def compile_page():
    script = read("os.js")
    for key, names in {
        "stereo": ["stereo"], "climate": ["bay", "climate"],
        "arena": ["trophy", "arena"], "locker": ["locker"],
        "planner": ["planner"], "pass": ["pass"], "rack": ["rack"],
        "editions": ["editions"],
    }.items():
        script = script.replace(f"/*{key}*/", "\n".join(read(name + ".js") for name in names))
    css = "".join(read(n + ".css") for n in
                  "os pass rack editions planner locker arena climate stereo".split())
    catalog = {i["code"]: i for i in json.loads(read("shop.json"))["items"]}
    script = script.replace("/*catalog*/{}", json.dumps(catalog, ensure_ascii=False))
    return read("os.html").replace("/*style*/", css).replace("/*script*/", script)


def build():
    page = compile_page()
    games = {key: encode((ROOT / path).read_bytes()) for key, path in GAMES.items()}
    games["royale"] = encode(ASSET.sub(inline, read(GAMES["royale"])).encode("utf-8"))
    bundled = ASSET.sub(inline, page.replace("/*games*/{}", json.dumps(games)))
    licenses = "\n".join(read(p).replace("--", "—") for p in sorted(ROOT.glob("OFL*.txt")))
    (ROOT / OFFLINE).write_bytes((bundled + "<!--" + licenses + "-->").encode("utf-8"))

    # HTTP edition reuses same-origin resources. The game frames still run as
    # srcdoc so their inventory and navigation bridges work without a backend.
    web = ASSET.sub(r"\1", page.replace("/*games*/{}", "gameSources"))
    boot = "window.zhGamePaths = " + json.dumps(GAMES) + ";\n" + read("web-loader.js")
    before, rest = web.split("<script>", 1)
    code, after = rest.split("</script>", 1)
    # Blob URLs allow seeking even when the static server lacks byte ranges.
    sounds = sorted(set(re.findall(r"'([\w-]+\.mp3)'", code)))
    for filename in sounds:
        code = code.replace(repr(filename), f"window.trackUrls[{filename!r}]")
    boot = "window.zhAudioPaths = " + json.dumps(sounds) + ";\n" + boot
    (ROOT / "runtime.js").write_bytes(code.encode("utf-8"))
    (ROOT / "index.html").write_bytes((before + "<script>\n" + boot + "\n</script>" + after).encode("utf-8"))


if __name__ == "__main__":
    build()
