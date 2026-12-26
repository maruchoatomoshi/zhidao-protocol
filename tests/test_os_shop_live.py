import hashlib
import unittest
from pathlib import Path

OS = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app" / "os-1.9"


class OsShopLiveTests(unittest.TestCase):
    """Автомат OS 1.9 в сезоне работает с сервером; без сезона остаётся демо."""

    def read(self, name):
        return (OS / name).read_text(encoding="utf-8")

    def test_mart_patches_are_guarded_so_the_demo_keeps_working(self):
        mart = self.read("mart-1.js")
        self.assertIn("_L=parent.shopLive&&parent.shopLive.active()?", mart)
        self.assertIn("function sd(){if(_L)return;", mart)
        self.assertIn("function rd(i){if(_L)return parent.shopLive.left(i.code)", mart)
        self.assertIn("!_L&&Me.date!==ph()", mart)

    def test_purchases_and_equipping_go_to_the_server(self):
        signed = self.read("signed.js")
        for needle in ("account19.shop.buy(code,day,catalog[code].price)", "account19.shop.equip(sl,",
                       "shopLive.sync()", "'mart','stock'"):
            self.assertIn(needle, signed)
        account = self.read("account.js")
        for needle in ("/shop/buy", "/shop/equip", "X-Idempotency-Key", "expected_price"):
            self.assertIn(needle, account)

    def test_every_new_drop_has_art_for_the_machine(self):
        import json
        drops = json.loads((OS.parent / "drops.json").read_text(encoding="utf-8"))
        signed = self.read("signed.js")
        for item in drops["items"]:
            self.assertIn(item["code"] + ":[", signed, item["code"])

    def test_every_new_wallpaper_frame_and_sound_is_drawn(self):
        import json
        drops = json.loads((OS.parent / "drops.json").read_text(encoding="utf-8"))
        signed = self.read("signed.js")
        for item in drops["items"]:
            code = item["code"]
            if item["slot"] == "wallpaper":
                self.assertIn(f"code==='{code}'", signed, code)
            elif item["slot"] == "frame":
                self.assertIn(f"code==='{code}'", signed, code)
                self.assertIn(f"{code}:'#", signed, code)  # цвет рамки на рабочем столе
            else:
                self.assertIn(f"{code}:{{open:", signed, code)
        mart = self.read("mart-1.js")
        self.assertIn("parent.shopLive.paint(i,e)", mart)
        self.assertIn("parent.shopLive.frame(i,e,s)", mart)

    def test_collection_screen_ships_its_own_stylesheet_because_of_csp(self):
        # CSP: style-src 'self' — встроенные <style> в окне автомата не работают.
        signed = self.read("signed.js")
        self.assertIn("shop-live.css", signed)
        self.assertNotIn("createElement('style')", signed[signed.index("const shopLive"):])
        css = self.read("shop-live.css")
        for needle in ("#coll19", "#season19", ".row19", ".tease19"):
            self.assertIn(needle, css)
        for needle in ("shopLive.ui(d)", "Собрана ✓", "Тайная коллекция", "note.hours"):
            self.assertIn(needle, signed)

    def test_purchase_is_shown_before_the_item_leaves_the_tray(self):
        mart = self.read("mart-1.js")
        self.assertIn("parent.shopLive.reveal({item:Qr()", mart)
        self.assertIn("done:()=>{_rv=2;pd();_rv=0}", mart)  # без этого выдача открывалась бы бесконечно
        css = self.read("shop-live.css")
        for needle in (".rv19", ".card19", "@keyframes pop19", "prefers-reduced-motion:no-preference"):
            self.assertIn(needle, css)
        signed = self.read("signed.js")
        for needle in ("reveal(x)", "'НОВОЕ!'", "Коллекция собрана ✓", "'Надеть'", "'Дальше'"):
            self.assertIn(needle, signed)

    def test_mart_source_is_shipped_for_the_signed_shell(self):
        self.assertGreater(len((OS / "mart-src.txt").read_text().strip()), 1000)

    def test_mart_has_per_type_shapes(self):
        """Не только банки: открытка, капсула, кассета; купон остаётся банкой."""
        mart = self.read("mart-1.js")
        self.assertIn("userData.alts={can:_c,post:_p,cap:_q,cas:_s}", mart)
        self.assertIn('e.slot=="wallpaper"?"post":e.slot=="frame"?"cap":e.slot=="sounds"?"cas":"can"', mart)

    def test_cases_open_on_the_server_and_demo_stays_local(self):
        cases = self.read("cases-0.js")
        self.assertIn("var _L=!la&&parent.casesLive&&parent.casesLive.active()?parent.casesLive:0", cases)
        self.assertIn("_L?_op():Ah(fv(),!1)", cases)
        self.assertIn("function xh(){if(_L)return;", cases)
        signed = self.read("signed.js")
        for needle in ("const casesLive=", "window.casesLive=casesLive", "window.account19.cases.open(st.rules_version)",
                       "'cases','album'", "fetch('cases-src.txt')"):
            self.assertIn(needle, signed)
        account = self.read("account.js")
        self.assertIn("/cases/open", account)
        self.assertIn("X-Case-Version", account)
        self.assertIn("data-open=\"cases\"", account)
        import base64
        page = base64.b64decode(self.read("cases-src.txt")).decode()
        self.assertIn("cases-0.js", page)

    def test_today_window_uses_server_schedule_and_feed(self):
        signed = self.read("signed.js")
        for needle in ("const todayLive=", "if(todayLive.active())return todayLive.rows(sheetDay)",
                       "if(todayLive.active())return todayLive.hero()", "if(todayLive.active())return todayLive.mail()",
                       "'day','inbox']", "data-plan=\"seen_${f.key}\""):
            self.assertIn(needle, signed)
        account = self.read("account.js")
        for needle in ("itinerary:()=>api('itinerary/'", "snapshot:()=>api('today')", "data-open=\"day\"",
                       "dayText(upcoming.day)"):
            self.assertIn(needle, account)
        # демо-расписание остаётся для аккаунтов без сезона
        self.assertIn("const plans=[", signed)

    def test_rating_window_uses_rep_board(self):
        signed = self.read("signed.js")
        for needle in ("const repLive=", "if(repLive.active())return standingsLive()",
                       "podiumLive()", "'inbox','rating'"):
            self.assertIn(needle, signed)
        account = self.read("account.js")
        for needle in ("board(){return api('seasons/'+this.sid()+'/rep/board')}", "data-open=\"rating\""):
            self.assertIn(needle, account)

    def test_bought_wallpaper_is_worn_from_login_and_kept_by_the_studio(self):
        signed, account = self.read("signed.js"), self.read("account.js")
        self.assertIn("window.dressUp19?.()", account)
        for needle in ("if(draft17&&isLive(scene)){", "Object.assign(cfg,settings,bought?{}:{base:3})",
                       "if(!bought&&shop?.equipped)", "shopLive.wear('wallpaper',null)", "Вернуть Живую бухту", "data-card19"):
            self.assertIn(needle, signed)

    def test_no_demo_leaks_into_a_real_trip(self):
        """Ни завершённый сезон, ни вожатый-«Игрок», ни погода не показывают выдуманного."""
        signed, account = self.read("signed.js"), self.read("account.js")
        self.assertIn("if(window.account19?.departure||window.account19?.over)return {}", signed)
        self.assertIn("if(over()&&key!=='rating'){sayOver(name);return true}", account)
        self.assertIn("!current.is_member)api('cups').then(()=>refresh()", account)
        self.assertNotIn("temp17", signed)
        self.assertNotIn("<small>ДЕМО</small>", signed)
        # демо-таблица остаётся для аккаунтов без сезона
        self.assertIn("const players16=", signed)

    def test_my_things_window_syncs_shop_and_cases(self):
        signed = self.read("signed.js")
        for needle in ("Promise.all([shopLive.sync(),casesLive.sync(),chipsLive.sync()", "capsule=casesLive.initial()",
                       "shopLive.wear(a.k,next.equipped[a.k])", "'rating','files'"):
            self.assertIn(needle, signed)
        self.assertIn("data-open=\"files\"", self.read("account.js"))

    def test_events_window_opens_real_games(self):
        signed = self.read("signed.js")
        for needle in ("const eventsLive=", "const GAMES19=", "function openLiveGame(k,disc)",
                       "if(eventsLive.live(g.key)){openLiveGame(eventsLive.open(g.key),g.key);return}", "'rating','files','events',"):
            self.assertIn(needle, signed)
        # до запуска сезона игры за столом открывает только персонал (проверить их с ботами)
        self.assertIn("return Boolean(s?.can_manage&&s.status==='draft')", signed)
        self.assertIn("data-open=\"events\"", self.read("account.js"))
        self.assertTrue((OS / "game-frame.css").exists())
        # игры открываются в ночной теме приложения, не трогая сохранённый выбор темы
        self.assertIn("d.documentElement.dataset.theme='dark'", signed)

    def test_together_scripts_and_cache_keys(self):
        page = self.read("index.html")
        self.assertLess(page.index("code-panel19.js"), page.index("together19.js"))
        self.assertLess(page.index("together19.js"), page.index("account.js"))
        for asset in ("table19.js", "together19.js", "together19.css", "code-panel19.js", "account.js", "signed.js"):
            digest = hashlib.sha256((OS / asset).read_bytes()).hexdigest()[:8]
            source = self.read("account.js") if asset == "signed.js" else page
            self.assertIn(f"{asset}?v={digest}", source)

    def test_together_has_no_private_keypad_or_rating_writes(self):
        app = self.read("together19.js")
        self.assertIn("window.openCode19", app)
        self.assertNotIn("inputmode", app.lower())
        self.assertNotIn("iframe", app.lower())
        self.assertNotIn("diary/ratings", app)
        for path in ("trade/offer", "trade/join", "workshop/craft", "virus/test/answer",
                     "diary/mine", "diary/leaderboard", "story/"):
            self.assertIn(path, app)

    def test_table_uses_shared_panel_and_scoped_room_styles(self):
        page = self.read("index.html")
        self.assertLess(page.index("code-panel19.js"), page.index("table19.js"))
        bridge = self.read("table19.js")
        self.assertIn("window.openCode19", bridge)
        self.assertIn("length:4", bridge)
        self.assertIn("['Создать','Ввести код']", bridge)
        self.assertNotIn("createElement('input')", bridge)
        self.assertNotIn("#gameRoomPhase", bridge)
        self.assertIn("!intro.hidden||!room.hidden", bridge)
        css = self.read("game-frame.css")
        self.assertIn("#gameRoom[data-catalog=table]", css)
        for game in ("spy", "cipher", "outage", "smuggle"):
            self.assertIn(f"#gameRoom[data-game={game}]", css)
            self.assertTrue((OS.parent / "assets" / "games" / f"cover-{game}.webp").exists())
        digest = hashlib.sha256((OS / "game-frame.css").read_bytes()).hexdigest()[:8]
        self.assertIn("game-frame.css?v=" + digest, self.read("signed.js"))

    def test_meet_uses_the_shared_code_panel(self):
        page = self.read("index.html")
        self.assertLess(page.index("code-panel19.js"), page.index("meet19.js"))
        self.assertIn("code-panel19.css", page)
        self.assertIn("window.openCode19", self.read("meet19.js"))
        self.assertIn("#codePanel19[open]", self.read("signed.js"))


if __name__ == "__main__":
    unittest.main()