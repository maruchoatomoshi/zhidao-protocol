"""OS 1.9. Keep the demo separate from the session-backed desktop."""
import sys
import shutil
from pathlib import Path
from build import ROOT, read
from season_player import extend
from build_v4 import build_preview, write


def once(source, needle, value):
    if source.count(needle) != 1:
        raise ValueError("OS template changed: " + needle)
    return source.replace(needle, value)


def build(out):
    build_preview(out)
    bridge = ROOT.parents[1] / "zhidao_v4/static/app/vendor/max-web-app.js"
    shutil.copyfile(bridge, out / "max-web-app.js")
    page = (out / "index.html").read_text(encoding="utf-8")
    demo = page
    demo = once(demo, '<div id="icons">', '<a class="back19" href="./">Войти в аккаунт</a><div id="icons">')
    write(out, "demo.html", demo.replace("</head>", '<link rel="stylesheet" href="account.css"></head>'))
    page = once(page, "Демо · ZHIDAO OS 1.8", "ZHIDAO OS 1.9")
    page = once(page, '<div id="device">', read("account.html") + '<div id="device" inert hidden>')
    page = once(page, "</head>", '<link rel="stylesheet" href="account.css"><script defer src="max-web-app.js"></script><script defer src="account.js"></script></head>')
    page = once(page, '<script src="desktop-0.js"></script>', '')
    page = once(page, 'data-open="mart"', 'data-open="profile"')
    page = once(page, 'aria-label="Баланс магазина"', 'aria-label="Баланс и профиль"')
    page = once(page, '<span>Демо · 07</span>', '<span id="name19"></span>')
    page = once(page, '<span id="stars">300</span>', '<span id="stars">—</span>')
    write(out, "index.html", page)
    # The session UI never mounts demo apps. Its code does not modify the
    # demo bundle or the original V4 login page.
    code = (out / "runtime.js").read_text(encoding="utf-8")
    code = once(code, 'const apps=gameSources,', 'const apps={},')
    code = once(code, "function openPanel(k){", """function openPanel(k){
 if(k==='profile'||k==='day'){account19.show();return}
 if(!['menu','stereo','prefs','windows','motion','sound','boot','info'].includes(k)&&!/^base[0-3]$/.test(k))return""")
    code = once(code, "function tickDay(){", "function tickDay(){return;")
    code = once(code, "function update(){syncNotes();", "function update(){")
    code = once(code, "$('stars').textContent=shop?.stars??300", "$('stars').textContent=account19.stars")
    code = once(code, "Object.keys(icons).slice(0,6).map(shortcut).join('')", "account19.shortcuts()")
    code = once(code, "case 'prefs':return", """case 'prefs':return line('profile')+""")
    code = once(code, "+action('stock','Обои магазина',catalog[eq.wallpaper]?.name_ru||'Выбрать')", "")
    code = once(code, "+action('fold',fold?'Показать событие':'Свернуть событие')", "")
    start = code.index("case 'info':return")
    end = code.index("case 'prefs':", start)
    code = code[:start] + """case 'info':return cn('海南　 /　 ZHIDAO OS　1.9')+action('boot','Повторить заставку')+line('prefs')
 """ + code[end:]
    start = code.index("case 'menu':return")
    end = code.index("\n", start)
    code = code[:start] + """case 'menu':return cn('海南　 /　 ZHIDAO OS　1.9')+'<div class="grid">'+account19.shortcuts()+'</div>'+line('info')""" + code[end:]
    code = code.replace("os-hn-", "os-account19-").replace("zhidao.capsule.local.01", "os-account19-capsule")
    code = code.replace("ZHIDAO OS　1.8", "ZHIDAO OS　1.9")
    write(out, "signed.js", extend(code))
    for name in ("account.js", "account.css"):
        write(out, name, read(name))


if __name__ == "__main__":
    build(Path(sys.argv[1]))
