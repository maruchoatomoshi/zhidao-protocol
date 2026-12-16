"""Read-only preflight for the selected trip. Only calendar rules gate a launch."""
from contextlib import closing
from datetime import date, timedelta

from fastapi import Depends

from .calendar_api import phase, read
from .db import connect_database
from .notices import binding, roster


def report(db, sid):
    season, meta = read(db, sid)
    status = phase(season, meta)
    _, people, groups = roster(db, sid)
    issues = []

    def check(title, target, details, level="review"):
        if details:
            issues.append(dict(title=title, target=target, details=details, level=level))

    try:
        start = date.fromisoformat(season["starts_on"] or "")
        end = date.fromisoformat(season["ends_on"] or "")
        days = max(0, (end-start).days+1)
    except ValueError:
        days = 0
    if not days:
        check("Даты поездки", "seasonForm", ["Укажите начало и конец поездки."],
              "block" if status in ("draft", "paused") else "review")
    if status in ("draft", "paused"):
        others = db.execute("SELECT name FROM v4_seasons WHERE status='active' AND id<>?", (sid,))
        check("Уже идёт другая поездка", "tripSelect", [r[0] for r in others], "block")

    staff = {r[0] for r in db.execute("""SELECT account_id FROM v4_role_assignments
        WHERE role_code IN ('operator','architect','system_admin') AND revoked_at IS NULL
          AND (season_id IS NULL OR season_id=?)""", (sid,))}
    assigned = {p["id"]: [] for p in people}
    squads = {gid: dict(name=name, members=0, counselors=0) for gid, name in groups.items()}
    for aid, gid, role in db.execute("""SELECT m.account_id,gm.group_id,gm.membership_role
        FROM v4_group_memberships gm JOIN v4_season_memberships m ON m.id=gm.season_membership_id
        WHERE gm.season_id=? AND gm.left_at IS NULL""", (sid,)):
        if gid not in squads or aid not in assigned:
            continue
        if role == "operator" and aid in staff:
            squads[gid]["counselors"] += 1
        elif role != "operator" and aid not in staff:
            squads[gid]["members"] += 1
            assigned[aid].append(gid)
    students = [p for p in people if p["id"] not in staff]
    missing, unlinked = [], []
    for p in students:
        label = f'{p["display_name"]} · #{p["id"]}'
        ids = assigned[p["id"]]
        if not ids:
            missing.append(label)
        if not binding(p):
            unlinked.append(label)
    check("Состав поездки", "accounts", [] if students else ["Нет активных участников."])
    check("Без действующего отряда", "accounts", missing)
    check("Нет назначенного вожатого", "accounts",
          [s["name"] for s in squads.values() if s["members"] and not s["counselors"]])
    check("Нет подтверждённой привязки для уведомлений MAX", "accounts", unlinked, "info")

    shared, invalid = set(), []
    by_group = {gid: set() for gid in groups}
    for event in meta.get("trip_events", []):
        gid, day = event["group"], event["day"]
        if (gid is not None and gid not in groups) or (days and not season["starts_on"] <= day <= season["ends_on"]):
            invalid.append(day+" · "+event["title"])
        elif gid is None:
            shared.add(day)
        else:
            by_group[gid].add(day)
    check("Проверьте даты и отряды событий", "tripDays", invalid)
    gaps = []
    if days:
        targets = {gid: groups[gid] for gid,s in squads.items() if s["members"]}
        if missing or not targets:
            targets[None] = "Общий календарь"
        for gid, name in targets.items():
            covered = shared | by_group.get(gid, set())
            if days > len(covered):
                dates = []
                for i in range(days):
                    day = start + timedelta(days=i)
                    if day.isoformat() not in covered:
                        dates.append(day.strftime("%d.%m"))
                        if len(dates) == 7:
                            break
                gaps.append(f"{name} · {days-len(covered)} дн. · "+", ".join(dates)+
                            (" …" if days-len(covered) > len(dates) else ""))
    check("Дни без событий", "tripDays", gaps)
    return dict(name=season["name"], phase=status, days=days, participants=len(students),
                assigned=len(students)-len(missing), linked=len(students)-len(unlinked),
                groups=list(squads.values()), issues=issues)


def register_readiness(app, reader):
    @app.get("/api/v4/admin/readiness/{sid}")
    def readiness(sid: int, user=Depends(reader)):
        with closing(connect_database(app.state.db_path)) as db:
            db.execute("BEGIN")
            return report(db, sid)
