"""Private season music. MP3s live alongside the database, outside static assets."""
import base64
import hashlib
import json
import re
from contextlib import closing
from pathlib import Path
from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, ConfigDict, Field

from .auth import utc_text
from .cases import can_manage, encoded
from .db import connect_database, immediate_transaction

LIMIT = 20 * 1024 * 1024
Key = Annotated[str, Field(pattern="^[a-f0-9]{64}$")]
Name = Annotated[str, Field(min_length=1, max_length=64, pattern=r'^[^<>"&\x00-\x1f]+$')]


class Strict(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid", str_strip_whitespace=True)


class Chunk(Strict):
    key: Key
    title: Name
    offset: int = Field(ge=0, lt=LIMIT)
    data: str = Field(min_length=4, max_length=700000)
    last: bool


class Playlist(Strict):
    name: Name
    tracks: list[Key] = Field(max_length=40)


class Edit(Strict):
    revision: int
    lists: list[Playlist] = Field(min_length=1, max_length=8)
    active: int | None = None
    remove: Key | None = None


def duration(raw):
    """Walk contiguous MPEG layer III frames including variable bitrate."""
    pos = 0
    if raw.startswith(b"ID3") and len(raw) >= 10:
        pos = 10
        for i, b in enumerate(raw[6:10]):
            pos += (b & 127) << (7 * (3-i))
    end = len(raw) - (128 if raw[-128:-125] == b"TAG" else 0)
    seconds = 0
    while pos+4 <= end:
        a, b, c = raw[pos:pos+3]
        version, rate, idx = (b >> 3) & 3, (c >> 2) & 3, c >> 4
        if a != 255 or b & 0xe6 != 0xe2 or version == 1 or rate == 3 or idx in (0, 15):
            break
        hz = (44100, 48000, 32000)[rate] // (1 if version == 3 else 2 if version == 2 else 4)
        kbps = ((0,32,40,48,56,64,80,96,112,128,160,192,224,256,320) if version == 3 else
                (0,8,16,24,32,40,48,56,64,80,96,112,128,144,160))[idx]
        samples = 1152 if version == 3 else 576
        pos += samples * 125 * kbps // hz + ((c >> 1) & 1)
        seconds += samples / hz
    if pos != end or seconds < 0.25:
        raise HTTPException(422, "Не удалось прочитать MP3. Экспортируйте трек в MP3 заново.")
    return round(seconds, 2)


def library(db, sid):
    row = db.execute("SELECT json_extract(metadata_json,'$.music') FROM v4_seasons WHERE id=?", (sid,)).fetchone()
    if not row:
        raise HTTPException(404, "Сезон не найден")
    return json.loads(row[0]) if row[0] else dict(revision=0, active=None, tracks={},
                                                 lists=[dict(name="Хайнань", tracks=[])])


def save(db, sid, actor, data, action):
    data["revision"] += 1
    db.execute("""UPDATE v4_seasons SET metadata_json=json_set(coalesce(metadata_json,'{}'),'$.music',json(?)),
        updated_at=? WHERE id=?""", (encoded(data), utc_text(), sid))
    db.execute("""INSERT INTO v4_audit_log(actor_account_id,season_id,action,entity_type,entity_id,after_json)
        VALUES(?,?,?,'music',?,?)""", (actor, sid, action, str(sid), encoded(data)))
    return data


def published(db, sid, actor):
    data = library(db, sid)
    if not can_manage(db, actor, sid) and not db.execute("""SELECT 1 FROM v4_season_memberships m
        JOIN v4_seasons s ON s.id=m.season_id WHERE s.id=? AND s.status='active'
        AND m.account_id=? AND m.status='active'""", (sid, actor)).fetchone():
        raise HTTPException(403, "Нет доступа к музыке сезона")
    if data["active"] is None:
        return {"name": "", "tracks": []}
    album = data["lists"][data["active"]]
    return dict(name=album["name"], tracks=[dict(key=k, **data["tracks"][k]) for k in album["tracks"]])


def register_music(app, reader, writer, current):
    root = Path(app.state.db_path).resolve().parent / "season-music"

    def database():
        return closing(connect_database(app.state.db_path))

    @app.get("/api/v4/admin/music/{sid}")
    def catalog(sid: int, user=Depends(reader)):
        with database() as db:
            return library(db, sid)

    @app.post("/api/v4/admin/music/{sid}/upload")
    def upload(sid: int, cmd: Chunk, user=Depends(writer)):
        try:
            chunk = base64.b64decode(cmd.data, validate=True)
        except ValueError:
            raise HTTPException(400, "Часть файла повреждена")
        if cmd.offset + len(chunk) > LIMIT:
            raise HTTPException(413, "Максимум 20 МБ")
        folder = root / str(sid)
        with database() as db, immediate_transaction(db):
            data = library(db, sid)
            if cmd.key in data["tracks"]:
                raise HTTPException(409, "Трек уже загружен")
            if len(data["tracks"]) >= 40:
                raise HTTPException(409, "В сезоне уже 40 треков")
            folder.mkdir(mode=0o700, parents=True, exist_ok=True)
            part = folder / f"{user.account_id}.part"
            if cmd.offset and (not part.exists() or part.stat().st_size != cmd.offset):
                raise HTTPException(409, "Начните загрузку заново")
            with part.open("ab" if cmd.offset else "wb") as stream:
                stream.write(chunk)
            if not cmd.last:
                return {"offset": cmd.offset+len(chunk)}
            raw = part.read_bytes()
            if hashlib.sha256(raw).hexdigest() != cmd.key:
                raise HTTPException(409, "Файл изменился. Повторите загрузку.")
            data["tracks"][cmd.key] = dict(title=cmd.title, seconds=duration(raw))
            part.replace(folder / (cmd.key+".mp3"))
            return save(db, sid, user.account_id, data, "music.upload")

    @app.post("/api/v4/admin/music/{sid}/save")
    def edit(sid: int, cmd: Edit, user=Depends(writer)):
        with database() as db, immediate_transaction(db):
            data = library(db, sid)
            if cmd.revision != data["revision"]:
                raise HTTPException(409, "Коллекция изменилась. Обновите список.")
            if cmd.remove:
                if cmd.remove not in data["tracks"]:
                    raise HTTPException(404, "Трек не найден")
                del data["tracks"][cmd.remove]
            for album in cmd.lists:
                if len(set(album.tracks)) != len(album.tracks) or not set(album.tracks) <= data["tracks"].keys():
                    raise HTTPException(409, "Проверьте состав плейлиста")
            if cmd.active is not None and (not 0 <= cmd.active < len(cmd.lists) or not cmd.lists[cmd.active].tracks):
                raise HTTPException(409, "Для публикации нужен непустой плейлист")
            data.update(active=cmd.active, lists=cmd.model_dump()["lists"])
            save(db, sid, user.account_id, data, "music.edit")
            if cmd.remove:
                (root / str(sid) / (cmd.remove+".mp3")).unlink(missing_ok=True)
            return data

    @app.get("/api/v4/seasons/{sid}/music")
    def playlist(sid: int, user=Depends(current)):
        with database() as db:
            return published(db, sid, user.account_id)

    @app.get("/api/v4/seasons/{sid}/music/{key}")
    def play(sid: int, key: str, user=Depends(current)):
        with database() as db:
            if user.has_global_role("architect") or user.has_global_role("system_admin"):
                allowed = key in library(db, sid)["tracks"]
            else:
                allowed = any(t["key"] == key for t in published(db, sid, user.account_id)["tracks"])
        if not allowed or not re.fullmatch("[0-9a-f]{64}", key):
            raise HTTPException(404, "Трек недоступен")
        path = root / str(sid) / (key+".mp3")
        if not path.is_file():
            raise HTTPException(404, "Трек недоступен")
        return FileResponse(path, media_type="audio/mpeg", headers={"Cache-Control": "private, no-store",
                            "X-Content-Type-Options": "nosniff"})
