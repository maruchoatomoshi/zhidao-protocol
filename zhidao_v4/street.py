"""Hainan vending machines. All mutations run in the shop's immediate transaction."""
from .cases import CaseError, authorize, finish, replay

PRODUCTS = {}


def machine(name, rows):
    for code, slot, price, title, info in rows:
        PRODUCTS[code] = dict(code=code, machine=name, slot=slot, price=price, name_ru=title,
                              note_ru=info, kind="supply" if slot == "use" else "cosmetic", stock=10)


machine("digital", [
    ("classic","theme",60,"Рубеж 2000","Серебристые кнопки и синие панели рабочего стола."),
    ("aqua","theme",60,"Aqua OS","Прозрачные бирюзовые панели и стеклянные иконки."),
    ("sakura","weather",25,"Сакура","Лепестки над рабочим столом."),
    ("spark","trail",30,"Электрический след","Голубая искра при касании."),
    ("reef","weather",45,"Аквариум","Стайка тропических рыб за иконками."),
    ("crt","screen",25,"Старый монитор","Тонкие полосы ЭЛТ на экране."),
    ("boot","boot",40,"Старт с диска","Заставка при входе в OS."),
])
machine("happy", [
    ("vaccine","use",15,"Антивирусная вакцина","Автоматически блокирует одно заражение при встрече или обмене."),
    ("wrap","use",5,"Подарочная упаковка","Передай другу один свой сувенир. Он уйдёт с твоей полки."),
    ("firework","use",10,"Фейерверк","Праздничный салют другу при открытии его почты на улице."),
    ("post","use",5,"Добрая открытка","Анонимно отправь участнику пожелание «Пусть сегодня тебе повезёт!»"),
    ("paint","use",15,"Перекраска","Измени цвет подставки одного сувенира."),
    ("melt","use",10,"Переработка","Разбери одно оформление Digital Paradise на два заряда перекраски."),
])
machine("memory", [
    ("coconut","shelf",20,"Кокос","椰子 · yēzi. В Хайкоу кокосовые пальмы растут прямо вдоль улиц."),
    ("ticket","shelf",25,"Билет на Хайнань","机票 · jīpiào. Билет на самолёт."),
    ("guanyin","shelf",50,"Гуаньинь","观音 · Guānyīn. Статуя у побережья Саньи обращена к морю."),
    ("coin","shelf",20,"Монета удачи","铜钱 · tóngqián. Квадратное отверстие позволяло нанизывать монеты на шнур."),
    ("sand","shelf",25,"Песок Саньи","沙子 · shāzi. Маленький пляж в бутылочке."),
    ("dragon","shelf",60,"Нефритовый дракон","玉龙 · yùlóng. В китайской традиции дракон связан с дождём."),
    ("pearl","shelf",40,"Ракушка с жемчужиной","珍珠 · zhēnzhū. Жемчуг образуется внутри моллюска."),
])
machine("zero", [
    ("broken","theme",55,"Повреждённая OS","Аварийная тема рабочего стола."),
    ("redboot","boot",40,"Запуск ZERO","Загрузка с секретной дискеты."),
    ("redbot","bot",45,"Красный Сяочжи","Аварийная версия помощника на рабочем столе."),
    ("retro","theme",50,"Архив OS 0.9","Монохромная версия оформления рабочего стола."),
    ("glitch","name",25,"Помехи","Цветовое расслоение имени в шапке OS."),
    ("album","album",35,"Фотоархив","Портреты команды ZERO на личной полке."),
    ("ring","frame",60,"Разрыв ZERO","Повреждённое кольцо вокруг значка профиля."),
])


def phase(conn, season):
    from . import zero
    rule = zero.scenario()["blackout"]
    day = zero.campaign_day(conn, season)
    if day < rule["day"]:
        return "normal"
    if day == rule["day"]:
        return "blackout" if zero._evening_open(conn, season, rule, None) else "normal"
    return "unlocked"


def available(product, mode):
    if product["machine"] == "zero":
        return mode != "normal"
    return mode != "blackout"


def stock(conn, season, day, item):
    if not available(item, phase(conn, season)):
        raise CaseError("Автомат отключён.", 409)
    conn.execute("INSERT OR IGNORE INTO v4_shop_stock VALUES (?,?,?,?,0)",
                 (season["id"], day, item["code"], item["stock"]))


def inventory(conn, sid, actor):
    return {r["code"]: dict(r) for r in conn.execute(
        "SELECT code,qty,worn,tint FROM v4_street_items WHERE season_id=? AND account_id=? AND qty>0", (sid, actor))}


def add(conn, sid, actor, code, qty=1):
    conn.execute("""INSERT INTO v4_street_items(season_id,account_id,code,qty) VALUES(?,?,?,?)
        ON CONFLICT(season_id,account_id,code) DO UPDATE SET qty=qty+excluded.qty""", (sid,actor,code,qty))


def take(conn, sid, actor, code):
    return conn.execute("""UPDATE v4_street_items SET qty=qty-1,worn=NULL,tint=NULL
        WHERE season_id=? AND account_id=? AND code=? AND qty>0""", (sid,actor,code)).rowcount


def state(conn, sid, actor):
    from . import shop
    from .diary import full_wallet
    season = authorize(conn,actor,sid)
    day, mode = shop.shop_day(season), phase(conn,season)
    owned = inventory(conn,sid,actor)
    remaining = {r[0]: r[1] for r in conn.execute(
        "SELECT item_code,stock-sold FROM v4_shop_stock WHERE season_id=? AND shop_day=?", (sid,day))}
    items = [dict(p,remaining=remaining.get(c,p["stock"]),enabled=available(p,mode))
             for c,p in PRODUCTS.items() if available(p,mode) or c in owned]
    friends = [dict(r) for r in conn.execute("""SELECT a.id,a.display_name FROM v4_accounts a
        JOIN v4_season_memberships m ON m.account_id=a.id WHERE m.season_id=? AND m.status='active'
        AND a.status='active' AND a.id<>? ORDER BY a.display_name""",(sid,actor))]
    mail = [dict(r) for r in conn.execute("""SELECT id,code,gift FROM v4_street_mail
        WHERE season_id=? AND recipient=? AND seen=0 ORDER BY id LIMIT 20""",(sid,actor))]
    return dict(items=items,owned=owned,mode=mode,people=friends,mail=mail,shop_day=day,
                stars=full_wallet(conn,actor,sid)["stars"])


def use(conn, sid, actor, key, data, request_id):
    authorize(conn,actor,sid,write=True)
    key,digest,old = replay(conn, actor, "street.use", key, dict(season_id=sid,**data))
    if old is not None:
        return old
    code, target, other = data["code"],data["recipient"],data["item"]
    bag = inventory(conn,sid,actor)
    if code == "read":
        if not conn.execute("UPDATE v4_street_mail SET seen=1 WHERE id=? AND season_id=? AND recipient=? AND seen=0",
                            (data["letter"],sid,actor)).rowcount:
            raise CaseError("Письмо не найдено.",404)
    elif code not in bag or code not in PRODUCTS:
        raise CaseError("Предмета нет в инвентаре.",409)
    elif code in ("post","firework","wrap"):
        if not target or target == actor:
            raise CaseError("Выбери другого участника.",409)
        authorize(conn,target,sid,write=True)
        if code == "wrap":
            if other not in bag or PRODUCTS[other]["slot"] != "shelf":
                raise CaseError("Выбери свой сувенир.",409)
            if other in inventory(conn,sid,target):
                raise CaseError("Такой сувенир уже есть у получателя.",409)
            take(conn,sid,actor,other)
            add(conn,sid,target,other)
        conn.execute("INSERT INTO v4_street_mail(season_id,sender,recipient,code,gift) VALUES(?,?,?,?,?)",
                     (sid,actor,target,code,other if code=="wrap" else None))
        take(conn,sid,actor,code)
    elif code == "paint":
        if other not in bag or PRODUCTS[other]["slot"]!="shelf" or data["tint"] not in ("pink","lime","gold"):
            raise CaseError("Нужны сувенир и цвет.",409)
        conn.execute("UPDATE v4_street_items SET tint=? WHERE season_id=? AND account_id=? AND code=?",
                     (data["tint"],sid,actor,other))
        take(conn,sid,actor,code)
    elif code == "melt":
        if other not in bag or PRODUCTS[other]["machine"]!="digital":
            raise CaseError("Выбери оформление из Digital Paradise.",409)
        take(conn,sid,actor,other)
        take(conn,sid,actor,code)
        add(conn,sid,actor,"paint",2)
    else:
        slot = PRODUCTS[code]["slot"]
        if slot in ("use","shelf","album"):
            raise CaseError("Этот предмет нельзя надеть.",409)
        conn.execute("UPDATE v4_street_items SET worn=NULL WHERE season_id=? AND account_id=? AND worn=?", (sid,actor,slot))
        if data["wear"]:
            conn.execute("UPDATE v4_street_items SET worn=? WHERE season_id=? AND account_id=? AND code=?", (slot,sid,actor,code))
    result = {"code":code,"ok":True}
    finish(conn,actor,sid,"street.use",key,digest,result,request_id)
    return result
