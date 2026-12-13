"""Build an isolated static preview for V4's existing /app/ CSP. No API access."""
import base64
import hashlib
import json
import re
import shutil
import sys
from html.parser import HTMLParser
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


class TemplateBlocks(HTMLParser):
    """Find inline blocks in our source templates without rewriting the HTML."""

    def __init__(self, html):
        super().__init__(convert_charrefs=False)
        self.html = html
        self.starts = [0] + [i + 1 for i, char in enumerate(html) if char == "\n"]
        self.open_block = None
        self.blocks = []
        self.feed(html)
        self.close()
        if self.open_block:
            raise ValueError("Unclosed template block")

    def position_in_source(self):
        line, column = self.getpos()
        return self.starts[line - 1] + column

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"):
            if attrs or self.open_block:
                raise ValueError("Expected plain inline template block")
            start = self.position_in_source()
            self.open_block = tag, start, start + len(self.get_starttag_text())

    def handle_endtag(self, tag):
        if tag in ("script", "style"):
            if not self.open_block or self.open_block[0] != tag:
                raise ValueError("Mismatched template block")
            _, start, content = self.open_block
            end = self.position_in_source()
            self.blocks.append((tag, start, self.html.index(">", end) + 1, self.html[content:end]))
            self.open_block = None


def externalize(out, key, html, loader=None):
    def font(match):
        data = base64.b64decode(match[2], validate=True)
        name = "font-" + hashlib.sha256(data).hexdigest()[:24] + "." + match[1]
        (out / name).write_bytes(data)
        return name

    def stylesheet(css):
        name = key + ".css"
        write(out, name, FONT.sub(font, css))
        return '<link rel="stylesheet" href="' + name + '">'

    scripts = []

    def script(source):
        name = key + "-" + str(len(scripts)) + ".js"
        scripts.append(name)
        code = script_text(source, key)
        write(out, name, code)
        helper = '<script src="paint.js"></script>' if key in ("desktop", "cases") else ""
        return helper + '<script src="' + name + '"></script>'

    parts = []
    cursor = styles = 0
    for tag, start, end, content in TemplateBlocks(html).blocks:
        parts.append(html[cursor:start])
        if tag == "style":
            styles += 1
            parts.append(stylesheet(content))
        else:
            parts.append(script(loader if loader is not None else content))
        cursor = end
    if styles != 1 or not scripts or (loader is not None and len(scripts) != 1):
        raise ValueError("Unexpected markup in " + key)
    parts.append(html[cursor:])
    return "".join(parts)


def add_original_intro(out, page):
    """Use the V4 artwork and daily scene schedule, independent of MAX."""
    source = ROOT.parents[1] / "zhidao_v4/static/app"
    scripts = ("motion-kit.js", "intro-schedule.js", "intro-sound.js", "intro.js")
    (out / "assets/intro").mkdir(parents=True)
    for name in (*scripts, "intro.css", "assets/intro/logo.webp"):
        shutil.copyfile(source / name, out / name)
    # After the scene, the logo should fly to the OS menu orb.
    intro = (source / "intro.js").read_text(encoding="utf-8")
    intro = intro.replace(".app-header .brand-logo", "#hub img")
    intro = intro.replace("zhidao.v4.intro-seen", "zhidao.os.intro-seen")
    intro = intro.replace("if (!forced && sessionStorage", "if (!forced && !document.currentScript?.hasAttribute('data-replay') && sessionStorage")
    write(out, "intro.js", intro)
    head = '<link rel="stylesheet" href="intro.css">'
    head += "".join(f'<script src="{name}"></script>' for name in scripts)
    page = page.replace("</head>", head + "</head>")
    page = page.replace("<body>", '<body><div id="appIntro" class="app-intro" aria-hidden="true"></div>')
    page = page.replace('id="boot"', 'id="boot" hidden')
    page = page.replace("viewport-fit=cover", "viewport-fit=contain")
    css = (out / "desktop.css").read_text(encoding="utf-8")
    write(out, "desktop.css", css + read("mobile-v4.css"))
    return page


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
    page = read("index.html")
    page = page.replace("<title>ZHIDAO OS", "<title>Демо · ZHIDAO OS")
    page = page.replace("Игрок 07", "Демо · 07")
    page = externalize(out, "desktop", page, loader=boot)
    write(out, "index.html", add_original_intro(out, page))
    code = re.sub(r"window\.trackUrls\[('[\w-]+\.mp3')\]", r"\1", read("runtime.js"))
    if "window.trackUrls" in code:
        raise ValueError("Unresolved audio path")
    start = code.index("function finish(){clearTimeout(timeout)")
    end = code.index("const canvas=$('water')", start)
    code = code[:start] + read("replay-v4.js") + code[end:]
    code = code.replace("resize();update();boot()", "resize();update()")
    write(out, "runtime.js", script_text(code, "desktop"))


if __name__ == "__main__":
    build_preview(Path(sys.argv[1]))
