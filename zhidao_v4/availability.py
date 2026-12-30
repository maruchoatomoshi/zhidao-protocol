"""Per-season participant access hours, interpreted in the season timezone."""
import json
from contextlib import closing
from datetime import datetime
from typing import Annotated
from zoneinfo import ZoneInfo

from fastapi import Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field, StrictBool, model_validator

from . import campus, diary
from .auth import utc_text
from . import games_admin
from .db import connect_database, immediate_transaction


FEATURES = {"shop": "Магазин", "cases": "Капсулы", "rating": "Рейтинг",
            "games": "Игры", "diary": "Дневник"}
CLOCK = Annotated[str, Field(pattern=r"^(?:[01][0-9]|2[0-3]):[0-5][0-9]$")]


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Period(StrictModel):
    start: CLOCK
    end: CLOCK

    @model_validator(mode="after")
    def nonempty(self):
        if self.start == self.end:
            raise ValueError("Equal boundaries")
        return self

    def includes(self, clock):
        if self.start < self.end:
            return self.start <= clock < self.end
        return clock >= self.start or clock < self.end


class Rule(StrictModel):
    enabled: StrictBool = True
    hours: Period | None = None
    quiet: StrictBool = False


class Settings(StrictModel):
    night: Period | None = None
    shop: Rule = Rule(quiet=True)
    cases: Rule = Rule(quiet=True)
    rating: Rule = Rule()
    games: Rule = Rule(quiet=True)
    diary: Rule = Rule()


class Save(StrictModel):
    revision: int = Field(ge=1)
    settings: Settings


def evaluate(settings, clock):
    denied = {}
    for key, name in FEATURES.items():
        rule = getattr(settings, key)
        if not rule.enabled:
            denied[key] = f"{name} · отключено организатором"
        elif rule.quiet and settings.night and settings.night.includes(clock):
            denied[key] = f"{name} · ночной режим до {settings.night.end}"
        elif rule.hours and not rule.hours.includes(clock):
            denied[key] = f"{name} · часы доступа {rule.hours.start}–{rule.hours.end}"
    return denied


def load(db, sid):
    row = db.execute("""SELECT status, timezone, revision, metadata_json FROM v4_seasons
                        WHERE id=?""", (sid,)).fetchone()
    if not row:
        raise HTTPException(404, "Сезон не найден")
    meta = json.loads(row["metadata_json"] or "{}")
    if not isinstance(meta, dict):
        raise HTTPException(409, "Неизвестный формат настроек")
    return row, meta


def summary(row, settings):
    time = datetime.now(ZoneInfo(row["timezone"])).strftime("%H:%M")
    return dict(time=time, timezone=row["timezone"], denied=evaluate(settings, time))


def staff(user, sid):
    return any(user.has_role(role, sid) for role in ("system_admin", "architect", "operator"))


def protected(route):
    # Match the resolved route template, including requests via a trailing-slash redirect.
    prefix = "/api/v4/seasons/{season_id}/"
    if route.startswith(prefix):
        part = route[len(prefix):]
        if part.startswith("cases/admin/"):
            return ()
        if part == "diary/leaderboard":
            return ("rating", "diary")
        section = part.split("/")[0]
        if section in ("virus", "meet", "puzzles"):
            return ("games",)
        if section == "rep":
            return ("rating",)
        if section in ("shop", "cases", "diary"):
            return (section,)
    elif route.startswith("/api/v4/"):
        path = route[8:]
        if path in ("games/switches", "games/rooms/{code}/leave", "agent/leave",
                    "capture/duel/leave", "royale/leave", "zombie/leave", "sabotage/leave", "market/offer/cancel"):
            return ()
        if path.split("/")[0] in ("games", "agent", "zombie", "sabotage", "royale",
                                   "market", "capture", "story"):
            return ("games",)
    return ()


# Сезон, запущенный раньше своего первого дня: сезонное закрыто до этой даты и открывается само.
# Закрыты игры, покупки, капсулы, надевание украшений, обмен и «Сигнал 00».
HELD_SEASON = ("shop/buy", "shop/equip", "shop/street", "cases/open", "trade", "workshop", "virus", "meet", "puzzles", "daily-chinese")


def held_route(route, method):
    prefix = "/api/v4/seasons/{season_id}/"
    if route.startswith(prefix):
        part = route[len(prefix):]
        if part == "shop/street" and method == "GET":
            return False
        return any(part == name or part.startswith(name + "/") for name in HELD_SEASON)
    path = route[8:] if route.startswith("/api/v4/") else ""
    return "games" in protected(route) or path == "zero" or path.startswith("zero/")


def opens_on(row, meta):
    """Дата, до которой развлечения закрыты, или None."""
    day = meta.get("opens_on")
    if row["status"] != "active" or not day:
        return None
    return day if datetime.now(ZoneInfo(row["timezone"])).date().isoformat() < day else None


def held_message(day):
    return f"Откроется {day[8:10]}.{day[5:7]}"


def enforce(request, user):
    route = getattr(request.scope.get("route"), "path", "")
    keys = protected(route)
    held = held_route(route, request.method)
    if not keys and not held:
        return
    with closing(connect_database(request.app.state.db_path)) as db:
        raw = request.path_params.get("season_id")
        if raw is not None:
            try:
                sid = int(raw)
                if not 0 < sid < 2**63:
                    raise ValueError
            except ValueError:
                raise HTTPException(422, "Некорректный сезон") from None
        else:
            sid = campus.active_season_id(db, user.account_id)
        game = games_admin.ROUTES.get(request.scope["route"].path)
        if game and sid is not None:
            games_admin.require_entry(games_admin.config(db, sid), game)
        if sid is None or staff(user, sid):
            return
        row = db.execute("""SELECT status, timezone, json_extract(metadata_json,'$.availability') AS rules,
                            json_extract(metadata_json,'$.opens_on') AS opens_on
                            FROM v4_seasons WHERE id=?""", (sid,)).fetchone()
        day = held and row and opens_on(row, {"opens_on": row["opens_on"]})
        if day:
            raise HTTPException(403, held_message(day))
        if row and row["rules"]:
            blocked = summary(row, Settings.model_validate_json(row["rules"]))["denied"]
            for key in keys:
                if key in blocked:
                    raise HTTPException(403, blocked[key])


def register_availability(app, reader, writer, current):
    @app.get("/api/v4/admin/availability/{sid}")
    def settings(sid: int, user=Depends(reader)):
        with closing(connect_database(app.state.db_path)) as db:
            row, meta = load(db, sid)
            rules = Settings.model_validate(meta.get("availability", {}))
            return dict(summary(row, rules), revision=row["revision"], settings=rules.model_dump(),
                        editable=row["status"] in ("draft","active"))

    @app.put("/api/v4/admin/availability/{sid}")
    def save(sid: int, cmd: Save, user=Depends(writer)):
        with closing(connect_database(app.state.db_path)) as db, immediate_transaction(db):
            row, meta = load(db, sid)
            if row["status"] not in ("draft", "active"):
                raise HTTPException(409, "Завершённый сезон доступен только для чтения")
            if row["revision"] != cmd.revision:
                raise HTTPException(409, "Сезон изменился. Обновите панель перед сохранением.")
            before = meta.get("availability", {})
            meta["availability"] = cmd.settings.model_dump()
            db.execute("UPDATE v4_seasons SET metadata_json=?, revision=revision+1, updated_at=? WHERE id=?",
                       (json.dumps(meta, ensure_ascii=False), utc_text(), sid))
            db.execute("""INSERT INTO v4_audit_log(actor_account_id,season_id,action,entity_type,entity_id,
                before_json,after_json) VALUES (?,?,'season.availability','season',?,?,?)""",
                       (user.account_id, sid, str(sid), json.dumps(before), cmd.settings.model_dump_json()))
            return {"revision":cmd.revision+1}

    @app.get("/api/v4/availability")
    def availability(user=Depends(current)):
        with closing(connect_database(app.state.db_path)) as db:
            sid = campus.active_season_id(db, user.account_id)
            if sid is None:
                return {"denied": {}}
            row, meta = load(db, sid)
            day = opens_on(row, meta)
            if staff(user, sid):
                return {"denied": {}, "until": day}
            data = summary(row, Settings.model_validate(meta.get("availability", {})))
            if day:
                data["denied"].update({key: held_message(day) for key in ("shop", "cases", "games")})
            return dict(data, until=day)

    @app.get("/api/v4/seasons/{season_id}/balance")
    def balance(season_id: int, user=Depends(current)):
        with closing(connect_database(app.state.db_path)) as db:
            db.execute("BEGIN")
            if not db.execute("""SELECT 1 FROM v4_season_memberships WHERE account_id=? AND season_id=?
                               AND status IN ('active','completed')""",(user.account_id,season_id)).fetchone():
                raise HTTPException(403, "Нет участия в сезоне")
            return diary.full_wallet(db, user.account_id, season_id)
