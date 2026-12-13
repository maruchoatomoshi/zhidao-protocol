"""Build an isolated static preview for V4's existing /app/ CSP. No API access."""
import base64
import hashlib
import json
import re
import shutil
import sys
from pathlib import Path

from build import ASSET, GAMES, ROOT, compile_page, read

FONT = re.compile(r"data:font/(otf|woff2);base64,([A-Za-z0-9+/=]+)")


# Markup is built from local templates. Apply computed visual properties using
# CSSOM, restricted to the properties used by the OS and capsule gallery.
DECORATE = """
(() => {
 const allowed = new Set(['font-size','color','height','width','transform','background-image',
   '--art','--still','--ink','--pos','--h','--gem','--n','--j','--b','--start'])
 function paint(node) {
   const declarations = node.getAttribute('data-os-paint')
   if (!declarations) return
   node.removeAttribute('data-os-paint')
   for (const declaration of declarations.split(';')) {
     const split = declaration.indexOf(':')
     const name = declaration.slice(0, split).trim()
     if (split > 0 && allowed.has(name))
       node.style.setProperty(name, declaration.slice(split + 1).trim())
   }
 }
 new MutationObserver(changes => {
   for (const change of changes) for (const node of change.addedNodes) {
     if (node.nodeType !== 1) continue
     paint(node)
     node.querySelectorAll('[data-os-paint]').forEach(paint)
   }
 }).observe(document.documentElement, {childList:true, subtree:true})
})()
"""


def write(out, name, text):
    (out / name).write_text(text, encoding="utf-8")


def script_text(code, key):
    # The normal launcher patches these hooks in srcdoc. After extraction
    # they're in external scripts, so apply them here before shipping.
    if key in ("mart", "cases"):
        bridge = "shopStore" if key == "mart" else "capsuleStore"
        code = code.replace("localStorage", "parent." + bridge)
    if key == "royale":
        trigger = "if(!ok||index===6){"
        if code.count(trigger) != 1:
            raise ValueError("Training hook changed")
        code = code.replace(trigger, "if(ok&&index===6)parent.winSix();" + trigger)
    return code.replace(' style="', ' data-os-paint="')


def externalize(out, key, html):
    def font(match):
        data = base64.b64decode(match[2], validate=True)
        name = "font-" + hashlib.sha256(data).hexdigest()[:24] + "." + match[1]
        (out / name).write_bytes(data)
        return name

    def stylesheet(match):
        name = key + ".css"
        write(out, name, FONT.sub(font, match[1]))
        return '<link rel="stylesheet" href="' + name + '">'

    scripts = []

    def script(match):
        name = key + "-" + str(len(scripts)) + ".js"
        scripts.append(name)
        code = script_text(match[1], key)
        write(out, name, code)
        helper = '<script src="paint.js"></script>' if key in ("desktop", "cases") else ""
        return helper + '<script src="' + name + '"></script>'

    html, styles = re.subn(r"<style>(.*?)</style>", stylesheet, html, flags=re.S)
    html = re.sub(r"<script>(.*?)</script>", script, html, flags=re.S)
    if styles != 1 or not scripts or "<script>" in html or "<style>" in html:
        raise ValueError("Unexpected markup in " + key)
    return html


def build_preview(out):
    out.mkdir()
    assets = set(ASSET.findall(compile_page()) + ASSET.findall(read(GAMES["royale"])))
    assets.update(p.name for p in ROOT.glob("OFL*.txt"))
    for name in sorted(assets):
        shutil.copyfile(ROOT / name, out / name)
    write(out, "paint.js", DECORATE)
    # The frame HTML is tiny after extracting scripts, CSS and fonts. Keep it
    # in the loader so no game fetches or media downloads delay startup.
    frames = {}
    for key, path in GAMES.items():
        page = ASSET.sub(r"\1", read(path)) if key == "royale" else read(path)
        page = externalize(out, key, page)
        frames[key] = base64.b64encode(page.encode()).decode()
    boot = ("window.gameSources = " + json.dumps(frames) + ";\n"
            "const runtime = document.createElement('script');\n"
            "runtime.src = 'runtime.js';\ndocument.body.appendChild(runtime);")
    page, count = re.subn(r"<script>.*?</script>", lambda _: "<script>" + boot + "</script>",
                          read("index.html"), flags=re.S)
    if count != 1:
        raise ValueError("Expected a single loader")
    page = page.replace("<title>ZHIDAO OS", "<title>Демо · ZHIDAO OS")
    page = page.replace("Игрок 07", "Демо · 07")
    write(out, "index.html", externalize(out, "desktop", page))
    code = re.sub(r"window\.trackUrls\[('[\w-]+\.mp3')\]", r"\1", read("runtime.js"))
    if "window.trackUrls" in code:
        raise ValueError("Unresolved audio path")
    write(out, "runtime.js", script_text(code, "desktop"))


if __name__ == "__main__":
    build_preview(Path(sys.argv[1]))
