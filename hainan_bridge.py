"""Standalone Hainan announcement relay. Never mount in the participant app."""
import asyncio
import hashlib
import json
import logging
import os
import re
import secrets
import sys
import time
from contextlib import closing, contextmanager, asynccontextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path

import httpx
from fastapi import FastAPI, Request, Response

from zhidao_v4.db import connect_database, immediate_transaction

MINUTE = 60000
CLOCK = r"(?:[01][0-9]|2[0-3]):[0-5][0-9]"
NOTICE = re.compile(
    rf"#орг ((?:Сбор в холле|Выезд|Завтрак|Обед|Ужин|Отбой) в {CLOCK}[.!]?)"
)


def now():
    return time.time_ns() // 1000000


def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()


def positive(value):
    return type(value) is int and 0 < value < 2**63


def empty(value):
    return value is None or value == []


class Relay:
    def __init__(self, env):
        self.group = int(env["MAX_GROUP"])
        self.target = int(env["TG_PRIVATE"])
        self.authors = json.loads(env["MAX_AUTHORS"])
        self.token = env["TG_TOKEN"]
        self.keys = {"/max": env["MAX_SECRET"], "/tg": env["TG_SECRET"]}
        self.until = int(env["END_UNIX"]) * 1000
        directory = Path(env["STATE_DIR"])
        if not (
            env.get("ENABLED") == env.get("STAFF_INFORMED") == "yes"
            and directory.is_absolute() and directory.is_dir()
            and not directory.stat().st_mode & 0o077
            and -2**63 < self.group < 0 and positive(self.target)
            and isinstance(self.authors, dict) and len(self.authors) == 4
            and all(positive(int(k)) and str(int(k)) == k
                    and re.fullmatch("[А-Яа-яЁёA-Za-z -]{1,48}", v)
                    for k, v in self.authors.items())
            and re.fullmatch("[0-9]+:[a-zA-Z0-9_-]{24,}", self.token)
            and len(set(self.keys.values())) == 2
            and all(re.fullmatch("[a-zA-Z0-9-]{32,64}", k) for k in self.keys.values())
            and now() < self.until < 2**63
        ):
            raise ValueError("invalid or disabled relay")
        self.stop = directory / "STOP"
        self.path = directory / "relay.sqlite"
        scope = digest(json.dumps([self.group, self.target, self.authors, self.token,
                                   self.until], sort_keys=True))
        with self.write() as db:
            db.execute("""CREATE TABLE IF NOT EXISTS binding(
                scope TEXT PRIMARY KEY, code TEXT, deadline INTEGER, pending INTEGER,
                active INTEGER, pause INTEGER DEFAULT 0)""")
            db.execute("""CREATE TABLE IF NOT EXISTS jobs(
                id TEXT PRIMARY KEY, payload TEXT, due INTEGER, expires INTEGER,
                tries INTEGER DEFAULT 0, status TEXT DEFAULT 'queued')""")
            db.execute("INSERT OR IGNORE INTO binding(scope) VALUES(?)", (scope,))
            if db.execute("SELECT count(*) FROM binding").fetchone()[0] != 1:
                raise ValueError("new state directory required")

    @contextmanager
    def write(self):
        with closing(connect_database(self.path)) as db, immediate_transaction(db):
            yield db

    def enabled(self):
        return now() < self.until and not self.stop.exists()

    def issue(self):
        code = secrets.token_hex(12)
        with self.write() as db:
            db.execute("UPDATE binding SET code=?, deadline=?, pending=NULL, active=NULL",
                       (digest(code), now() + 10 * MINUTE))
            db.execute("UPDATE jobs SET payload=NULL,status='cancelled' WHERE payload IS NOT NULL")
        return code

    def approve(self):
        with self.write() as db:
            return db.execute("""UPDATE binding SET active=?, pending=NULL, deadline=NULL
                WHERE pending=1 AND deadline>?""", (now(), now())).rowcount == 1

    def start(self, update):
        msg = update.get("message")
        if not isinstance(msg, dict):
            return
        chat, user = msg.get("chat"), msg.get("from")
        if not (isinstance(chat, dict) and isinstance(user, dict)
                and chat.get("type") == "private" and user.get("is_bot") is False
                and positive(chat.get("id")) and positive(user.get("id"))
                and chat["id"] == user["id"] == self.target
                and not any(k in msg for k in ("forward_origin", "sender_chat",
                                               "via_bot", "business_connection_id"))
                and isinstance(msg.get("text"), str)
                and re.fullmatch("/start [0-9a-f]{24}", msg["text"])):
            return
        with self.write() as db:
            db.execute("""UPDATE binding SET pending=1, code=NULL
                WHERE code=? AND deadline>?""", (digest(msg["text"][7:]), now()))

    def enqueue(self, update):
        if update.get("update_type") != "message_created":
            return
        msg = update.get("message")
        if not isinstance(msg, dict):
            return
        sender, dest, body = (msg.get(k) for k in ("sender", "recipient", "body"))
        if not all(isinstance(x, dict) for x in (sender, dest, body)):
            return
        uid, mid, stamp = sender.get("user_id"), body.get("mid"), msg.get("timestamp")
        t = now()
        if not (
            positive(uid) and str(uid) in self.authors and sender.get("is_bot") is False
            and type(dest.get("chat_id")) is int and dest["chat_id"] == self.group
            and dest.get("chat_type") == "chat" and dest.get("user_id") is None
            and msg.get("link") is None and msg.get("forward") is None
            and not msg.get("edited") and empty(body.get("attachments"))
            and empty(body.get("markup")) and isinstance(mid, str) and 0 < len(mid) <= 256
            and positive(update.get("timestamp")) and abs(t - update["timestamp"]) <= 5 * MINUTE
            and positive(stamp) and t - 5 * MINUTE <= stamp <= t + 10000
            and isinstance(body.get("text"), str)
        ):
            return
        match = NOTICE.fullmatch(body["text"])
        if not match:
            return
        date = datetime.fromtimestamp(stamp / 1000, timezone(timedelta(hours=8)))
        payload = f"{self.authors[str(uid)]} · {date:%d.%m.%Y %H:%M} UTC+8\n{match[1]}"
        with self.write() as db:
            active = db.execute("SELECT active FROM binding").fetchone()[0]
            if not active or stamp < active:
                return
            if db.execute("SELECT count(*) FROM jobs WHERE payload IS NOT NULL").fetchone()[0] >= 100:
                return 503
            db.execute("""INSERT OR IGNORE INTO jobs(id,payload,due,expires)
                          VALUES(?,?,?,?)""", (digest(mid), payload, t, stamp + 15 * MINUTE))

    async def tick(self, client):
        t = now()
        with self.write() as db:
            db.execute("DELETE FROM jobs WHERE expires<=?", (t,))
            if not self.enabled():
                db.execute("DELETE FROM jobs")
                db.execute("UPDATE binding SET active=NULL,code=NULL,pending=NULL")
                return
            job = db.execute("""SELECT jobs.* FROM jobs,binding WHERE active IS NOT NULL
                AND pause<=? AND payload IS NOT NULL ORDER BY jobs.rowid LIMIT 1""", (t,)).fetchone()
            if not job or job["due"] > t:
                return
            db.execute("UPDATE jobs SET due=?, tries=tries+1 WHERE id=?", (t+60000, job["id"]))
        if not self.enabled():
            return
        status, wait = "retry", 2 ** (job["tries"] + 1)
        try:
            response = await client.post(
                f"https://api.telegram.org/bot{self.token}/sendMessage",
                json={"chat_id": self.target, "text": job["payload"], "protect_content": True,
                      "link_preview_options": {"is_disabled": True}})
            data = response.json()
            if response.status_code == 200 and data.get("ok") is True:
                status = "sent"
            elif response.status_code == 429 or data.get("error_code") == 429:
                delay = data.get("parameters", {}).get("retry_after")
                wait = max(wait, min(delay, 86400) if positive(delay) else 60)
                status = "limited"
            elif 400 <= response.status_code < 500:
                status = "failed"
        except (httpx.HTTPError, ValueError, AttributeError):
            pass
        due = now() + wait * 1000
        with self.write() as db:
            if status == "limited":
                db.execute("UPDATE binding SET pause=?", (due,))
            if status != "sent" and (job["tries"] >= 5 or due >= job["expires"]):
                status = "failed"
            db.execute("""UPDATE jobs SET status=?,due=?,payload=CASE WHEN ? THEN NULL ELSE payload END
                          WHERE id=?""", (status, due, status in ("sent", "failed"), job["id"]))
        print(time.strftime("%FT%TZ", time.gmtime()), status, flush=True)


def app_for(relay):
    async def worker():
        async with httpx.AsyncClient(timeout=8, trust_env=False) as client:
            while True:
                try:
                    await relay.tick(client)
                except Exception:
                    print("worker error", flush=True)
                await asyncio.sleep(1.2)

    @asynccontextmanager
    async def lifespan(app):
        task = asyncio.create_task(worker())
        try:
            yield
        finally:
            task.cancel()
            await asyncio.gather(task, return_exceptions=True)

    app = FastAPI(lifespan=lifespan, openapi_url=None, docs_url=None, redoc_url=None)

    @app.post("/max")
    @app.post("/tg")
    async def receive(request: Request):
        path = request.scope["path"]
        header = "x-max-bot-api-secret" if path == "/max" else "x-telegram-bot-api-secret-token"
        key = request.headers.get(header, "")
        if not key.isascii() or not secrets.compare_digest(key, relay.keys[path]):
            return Response(status_code=403)
        if not relay.enabled():
            return Response(status_code=200)
        raw = bytearray()
        async for chunk in request.stream():
            raw.extend(chunk)
            if len(raw) > 65536:
                return Response(status_code=413)
        try:
            update = json.loads(raw)
        except (ValueError, RecursionError):
            return Response(status_code=400)
        if not isinstance(update, dict):
            return Response(status_code=400)
        handler = relay.enqueue if path == "/max" else relay.start
        return Response(status_code=handler(update) or 200)

    return app


if __name__ == "__main__":
    import uvicorn

    os.umask(0o077)
    logging.getLogger("httpx").disabled = True
    logging.getLogger("httpcore").setLevel(logging.WARNING)
    try:
        service = Relay(os.environ)
    except Exception:
        sys.exit("Check private relay configuration and state")
    if not service.enabled():
        sys.exit("Stopped")
    if sys.argv[1:] == ["issue"] and sys.stdout.isatty():
        print("/start", service.issue())
    elif sys.argv[1:] == ["approve"]:
        print("Approved" if service.approve() else "No valid request")
    elif sys.argv[1:] == ["serve"]:
        uvicorn.run(app_for(service), host="127.0.0.1", port=8788, access_log=False)
    else:
        sys.exit("Use issue (private terminal), approve or serve")
