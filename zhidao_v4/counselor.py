"""Read-only shift overview. Writes use the existing seasonal staff APIs."""
from fastapi import Depends

from . import calendar_api, cases, diary, economy, rollcall


def register_counselor(app, database, current):
    @app.get("/api/v4/seasons/{season_id}/counselor")
    def overview(season_id: int, user=Depends(current)):
        with database() as db:
            db.execute("BEGIN")
            season = cases.authorize(db, user.account_id, season_id, manage=True)
            today = diary.season_today(season).isoformat()
            rows = db.execute(f"""
                SELECT a.id, a.display_name AS name, g.name AS squad, gm.membership_role AS role,
                       COALESCE(w.stars,0) AS stars, COALESCE(w.rep,0) AS rep,
                       COALESCE(w.scans,0) AS scans, COALESCE(i.quantity,0) AS coupons,
                       dp.room, d.stars AS grade, d.bonus, av.hash AS avatar
                FROM v4_season_memberships m JOIN v4_accounts a ON a.id=m.account_id
                LEFT JOIN v4_group_memberships gm ON gm.season_membership_id=m.id
                    AND gm.left_at IS NULL AND gm.membership_role IN ('member','leader')
                LEFT JOIN v4_groups g ON g.id=gm.group_id
                LEFT JOIN v4_case_wallets w ON w.account_id=a.id AND w.season_id=m.season_id
                LEFT JOIN v4_case_inventory i ON i.account_id=a.id AND i.season_id=m.season_id
                    AND i.item_code=?
                LEFT JOIN v4_diary_ratings d ON d.account_id=a.id AND d.season_id=m.season_id
                    AND d.entry_date=?
                LEFT JOIN v4_dorm_places dp ON dp.account_id=a.id AND dp.season_id=m.season_id
                LEFT JOIN v4_avatars av ON av.account_id=a.id
                WHERE m.season_id=? AND m.status='active' AND a.status='active'
                    AND NOT {cases.STAFF_ROLE_SQL}
                ORDER BY g.name IS NULL,g.name,a.display_name,a.id""",
                (economy.WALK_CODE, today, season_id, season_id))
            members = [dict(row) for row in rows]
            calls = []
            for sheet in rollcall.sheets(db, season_id, today).values():
                counts = dict(pending=0, absent=0, present=0, excused=0)
                for member in sheet["members"].values():
                    counts[member["status"]] += 1
                calls.append(dict(id=sheet["id"], title=sheet["title"], closed=sheet["closed"], **counts))
            return dict(season=season_id, name=season["name"], status=calendar_api.phase(*calendar_api.read(db, season_id)),
                        today=today, timezone=season["timezone"], members=members, calls=calls,
                        caps=dict(stars=economy.GRANT_STARS_CAP, rep=economy.GRANT_REP_CAP,
                                  scans=diary.SCAN_CAP))
