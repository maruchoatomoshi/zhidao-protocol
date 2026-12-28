"""Одноразовый стенд для записи трейлера: вымышленные участники, база во временной папке.

    LD_PRELOAD=/usr/lib/x86_64-linux-gnu/faketime/libfaketime.so.1 FAKETIME_DONT_FAKE_MONOTONIC=1 \\
      FAKETIME="@2027-01-05 06:10:00" TZ=UTC python tools/promo_video/trailer/stand.py   # http://127.0.0.1:8788
    node tools/promo_video/trailer/record.cjs
"""
import json as J
import sys
import tempfile
import uuid
from datetime import datetime, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT))

import uvicorn

from zhidao_v4 import capture, cases, story
from zhidao_v4.api import create_app
from zhidao_v4.auth import provision_local_account
from zhidao_v4.db import connect_database, immediate_transaction
from zhidao_v4.migrations import apply_migrations

# Второй день поездки, середина боёв за кампус (14:10 по Шанхаю). Часы всего сервера
# подменяет libfaketime (см. шапку): иначе ночью всплывёт «Отбой», а игры будут закрыты.
FIXED = datetime.fromisoformat("2027-01-05T06:10:00+00:00")


# В трейлере из капсулы выпадает редкий чип, а не пустая миска (шанс фиолетового -- 15%).
cases.weighted = lambda values: next((v for v in values if v.get("code") in ("purple", "implant_panda")), values[0])


def seed(path):
    apply_migrations(path)
    conn = connect_database(path)
    with immediate_transaction(conn):
        conn.execute("INSERT INTO v4_seasons(id,code,name,status,starts_on,ends_on) VALUES (1,'preview','Хайнань','active','2027-01-03','2027-01-18')")
        conn.execute("INSERT INTO v4_groups(id,season_id,code,name) VALUES (1,1,'group','Группа')")
        ids = {}
        for u,n,r in [('case.student','Саша','participant'),('bot.one','Соня','participant'),('bot.two','Ян','participant'),('bot.three','Лена','participant'),('staff.one','Вожатый','operator'),('arch.one','Марк Альбертович','architect')]:
            a = provision_local_account(conn, username=u, password='preview-only-passphrase', display_name=n, role_code=r)['id']
            ids[u]=a
            conn.execute("INSERT INTO v4_season_memberships(season_id,account_id,status) VALUES (1,?,'active')", (a,))
        conn.execute("INSERT INTO v4_group_memberships(season_id,group_id,season_membership_id) SELECT 1,1,id FROM v4_season_memberships WHERE season_id=1")
        stamp = (FIXED - timedelta(hours=30)).strftime("%Y-%m-%dT%H:%M:%S.000Z")
        conn.execute("INSERT OR REPLACE INTO v4_capture_state(season_id,enabled,updated_at) VALUES (1,1,?)", (stamp,))
        for (u,f) in [('case.student','azure'),('bot.one','crimson'),('bot.two','gold'),('bot.three','azure')]:
            conn.execute("INSERT INTO v4_capture_factions(season_id,account_id,faction) VALUES (1,?,?)", (ids[u],f))
        for u,a in ids.items():
            conn.execute("INSERT OR REPLACE INTO v4_case_wallets(season_id,account_id,stars,scans) VALUES (1,?,250,0)", (a,))
        it=[x['code'] for x in J.load(open(ROOT/'zhidao_v4/static/app/assets/implants/implants.json', encoding='utf-8'))['implants']]
        def inv(u,code,n): conn.execute("INSERT OR REPLACE INTO v4_case_inventory(season_id,account_id,item_code,quantity,effect_state) VALUES (1,?,?,?,'pending')",(ids[u],code,n))
        inv('case.student',it[0],2); inv('bot.one',it[1],2)
        from zhidao_v4 import workshop as W
        inv('case.student',next(c for c in it[2:] if W.recipe_for(c)),4)
        try:
            from zhidao_v4 import diary as D
            conn.execute("UPDATE v4_seasons SET starts_on='2026-09-01' WHERE id=1")
            D.rate(conn,ids['arch.one'],1,str(uuid.uuid4()),ids['case.student'],'2026-09-02',3,True,0)
        except Exception as e: print('DIARY',repr(e))
        pz=J.load(open(ROOT/'zhidao_v4/static/app/assets/puzzles/puzzles.json', encoding='utf-8'))['puzzles'][0]
        for k in (0,1,3,4,6,7,8):
            conn.execute("INSERT INTO v4_puzzle_pieces(season_id,account_id,puzzle_code,piece) VALUES (1,?,?,?)",(ids['case.student'],pz['code'],k))
        centres = story.feature_centres()
        plan = {'stadium':('azure',2),'canteen':('crimson',1),'canteen1':('gold',3),'sports':('azure',1),'teaching':('crimson',3),'labs':(None,0),'basketball':('gold',1),'library':('azure',3),'dorm1':('crimson',2),'dorm2':(None,0)}
        for code,pt in capture.points().items():
            lon,lat = centres[pt['feature']]
            owner,level = plan[code]
            conn.execute("INSERT INTO v4_capture_points(season_id,point_code,lon,lat,confirmed_at,owner,level,changed_at) VALUES (1,?,?,?,?,?,?,?)",(code,lon,lat,stamp,owner,level,stamp))
            if owner:
                conn.execute("INSERT INTO v4_capture_holds(season_id,point_code,faction,since,until) VALUES (1,?,?,?,NULL)",(code,owner,stamp))
    conn.close()


if __name__ == "__main__":
    with tempfile.TemporaryDirectory(prefix="zhidao-trailer-") as directory:
        path = Path(directory) / "preview.sqlite"
        seed(path)
        uvicorn.run(create_app(path, cookie_secure=False), host="127.0.0.1", port=8788)
