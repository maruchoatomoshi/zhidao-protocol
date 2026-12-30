"""Narrow opt-in Telegram outbox, isolated from the main database schema."""
import argparse
import hashlib
import hmac
import logging
import sys
import os
import re
import secrets
import sqlite3
import time
from contextlib import contextmanager, closing
from datetime import datetime
from pathlib import Path
from typing import Literal

from fastapi import Header, HTTPException
from pydantic import BaseModel, ConfigDict, Field

PREFIX = "/api/v4/telegram-relay"
CLOCK = r"(?:[01][0-9]|2[0-3]):[0-5][0-9]"
NOTICE = re.compile(rf"#орг ((?:Сбор в холле|Сбор|Выезд|Завтрак|Обед|Ужин|Отбой) в {CLOCK}[.!]?)")
MAX_CLOCK = r"(?:[01]?[0-9]|2[0-3]):[0-5][0-9]"
MAX_NOTICE = re.compile(rf"(?:#орг[ \t]+)?(?:Ребята,[ \t]+)?(Сбор в холле|Сбор|Выезд|Завтрак|Обед|Ужин|Отбой)[ \t]+в[ \t]+({MAX_CLOCK})([.!]?)", re.IGNORECASE)
SECRET = r"[A-Za-z0-9_-]{32,128}"
TOKEN = r"[A-Za-z0-9_-]{16,64}"
CHAT = r"[1-9][0-9]{0,18}"


def ids(env, key, count):
    values = tuple(int(x) for x in env[key].split(","))
    allowed_counts = (count,) if isinstance(count, int) else count
    if len(values) not in allowed_counts or len(set(values)) != len(values) or min(values) <= 0:
        raise ValueError(key)
    return values


def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()


def max_notice(update, group, authors, now):
    """Rebuild only verified, narrowly templated text; never forward raw MAX events."""
    if not isinstance(update, dict) or update.get("update_type") != "message_created":
        return None
    msg = update.get("message")
    if not isinstance(msg, dict):
        return None
    sender, dest, body = (msg.get(k) for k in ("sender", "recipient", "body"))
    if not all(isinstance(x, dict) for x in (sender, dest, body)):
        return None
    uid, mid, stamp = sender.get("user_id"), body.get("mid"), msg.get("timestamp")
    event_stamp = update.get("timestamp")
    if not (type(uid) is int and uid in authors and sender.get("is_bot") is False
            and type(dest.get("chat_id")) is int and dest["chat_id"] == group
            and dest.get("chat_type") == "chat" and dest.get("user_id") is None
            and msg.get("link") is None and msg.get("forward") is None and not msg.get("edited")
            and body.get("attachments") in (None, []) and body.get("markup") in (None, [])
            and isinstance(mid, str) and 0 < len(mid) <= 256
            and type(stamp) is int and now-300000 <= stamp <= now+10000
            and type(event_stamp) is int and abs(now-event_stamp) <= 300000
            and isinstance(body.get("text"), str)):
        return None
    match = MAX_NOTICE.fullmatch(body["text"].strip())
    if match:
        kind, clock, punctuation = match.groups()
        text = f"{kind.capitalize()} в {clock.zfill(5)}{punctuation}"
        return {"event": digest(mid), "text": text, "stamp":stamp}


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)


class Pair(Strict):
    code: str = Field(pattern="^"+TOKEN+"$")
    chat_id: str = Field(pattern="^"+CHAT+"$")


class Stop(Strict):
    chat_id: str = Field(pattern="^"+CHAT+"$")


class Ack(Strict):
    id: str = Field(pattern="^"+TOKEN+"$")
    claim_token: str = Field(pattern="^"+TOKEN+"$")
    outcome: Literal["sent", "failed", "unknown", "retry"]
    retry_after_seconds: int = Field(default=60, ge=1, le=3600)


class Ingest(Strict):
    event: str = Field(pattern=r"^[a-f0-9]{64}$")
    text: str = Field(max_length=100)
    stamp: int


class Relay:
    def __init__(self, env, core_path):
        self.end = int(env["RELAY_END_UNIX"])
        self.secret = env["RELAY_SECRET"]
        self.ingest_secret = env["RELAY_INGEST_SECRET"]
        self.season = int(env["RELAY_SEASON_ID"])
        self.staff = ids(env, "RELAY_STAFF_IDS", 4)
        self.recipients = ids(env, "RELAY_RECIPIENT_IDS", (2, 3))
        self.path = Path(env["RELAY_DB_PATH"])
        self.core = Path(core_path)
        if (env.get("RELAY_ENABLED") != "yes" or env.get("RELAY_STAFF_INFORMED") != "yes"
                or self.season <= 0 or not self.path.is_absolute()
                or self.path.resolve() == self.core.resolve() or set(self.staff) & set(self.recipients)
                or not re.fullmatch(SECRET, self.secret) or not re.fullmatch(SECRET, self.ingest_secret)
                or self.secret == self.ingest_secret):
            raise ValueError("invalid relay configuration")
        # Refuse accidental use of an old state file with a different trip or target set.
        self.scope = digest(str((self.season, sorted(self.staff), sorted(self.recipients), self.end)))
        with self.db() as db:
            db.executescript("""
                CREATE TABLE IF NOT EXISTS config(scope TEXT PRIMARY KEY);
                CREATE TABLE IF NOT EXISTS recipients(
                    account INTEGER PRIMARY KEY, chat TEXT UNIQUE, status TEXT NOT NULL,
                    code TEXT UNIQUE, expires INTEGER, approved INTEGER);
                CREATE TABLE IF NOT EXISTS jobs(
                    id TEXT PRIMARY KEY, source TEXT NOT NULL, account INTEGER NOT NULL,
                    text TEXT NOT NULL, state TEXT NOT NULL, created INTEGER NOT NULL,
                    available INTEGER NOT NULL, token TEXT, claimed INTEGER, attempts INTEGER DEFAULT 0,
                    UNIQUE(source,account));
            """)
            scopes = db.execute("SELECT scope FROM config").fetchall()
            if scopes and scopes != [(self.scope,)]:
                # sqlite.Row isn't a tuple; scope check uses the key below.
                if len(scopes) != 1 or scopes[0][0] != self.scope:
                    raise ValueError("relay state belongs to different trip")
            db.execute("INSERT OR IGNORE INTO config VALUES(?)", (self.scope,))

    @contextmanager
    def db(self):
        # Provision 0700 parent and 0600 database under app service user before activation.
        with closing(sqlite3.connect(self.path, timeout=2, isolation_level=None)) as db:
            db.row_factory = sqlite3.Row
            db.execute("BEGIN IMMEDIATE")
            try:
                yield db
                db.commit()
            except BaseException:
                db.rollback()
                raise

    def guard(self, bearer, ingest=False):
        secret = self.ingest_secret if ingest else self.secret
        if time.time() >= self.end:
            raise HTTPException(404)
        if not hmac.compare_digest((bearer or "").encode(), ("Bearer "+secret).encode()):
            raise HTTPException(403)

    def live_accounts(self):
        with closing(sqlite3.connect(self.core.resolve().as_uri()+"?mode=ro", uri=True)) as core:
            return {x[0] for x in core.execute("""
                SELECT a.id FROM v4_accounts a JOIN v4_season_memberships m ON m.account_id=a.id
                JOIN v4_seasons s ON s.id=m.season_id WHERE s.id=? AND s.status IN ('draft','active')
                AND a.status='active' AND m.status='active'
            """, (self.season,))}

    def issue(self, account):
        if time.time() >= self.end or account not in self.recipients or account not in self.live_accounts():
            raise ValueError("not an eligible account")
        code = secrets.token_urlsafe(24)
        with self.db() as db:
            old = db.execute("SELECT status,expires FROM recipients WHERE account=?", (account,)).fetchone()
            if old and (old[0] == "active" or (old[0] == "pending" and old[1] > time.time())):
                raise ValueError("stop existing pairing first")
            db.execute("""INSERT INTO recipients(account,status,code,expires)
                VALUES(?,'issued',?,?) ON CONFLICT(account) DO UPDATE SET
                status='issued',code=excluded.code,expires=excluded.expires,chat=NULL,approved=NULL""",
                (account,digest(code),int(time.time())+900))
        return code

    def pair(self, item):
        with self.db() as db:
            row = db.execute("SELECT account FROM recipients WHERE code=? AND status='issued' AND expires>?",
                             (digest(item.code),int(time.time()))).fetchone()
            if not row or db.execute("SELECT 1 FROM recipients WHERE chat=?", (item.chat_id,)).fetchone():
                return False
            db.execute("UPDATE recipients SET chat=?,status='pending',code=NULL WHERE account=?",
                       (item.chat_id,row[0]))
            return True

    def approve(self, account, chat):
        if time.time() >= self.end or account not in self.recipients or account not in self.live_accounts():
            raise ValueError("not an eligible account")
        with self.db() as db:
            if not db.execute("""UPDATE recipients SET status='active',approved=?
                WHERE account=? AND chat=? AND status='pending' AND expires>?""",
                (int(time.time()*1000),account,chat,int(time.time()))).rowcount:
                raise ValueError("no valid pending pairing")

    def stop(self, chat):
        with self.db() as db:
            row = db.execute("SELECT account FROM recipients WHERE chat=?", (chat,)).fetchone()
            if row:
                db.execute("UPDATE recipients SET status='stopped',chat=NULL,code=NULL WHERE account=?", (row[0],))
                db.execute("UPDATE jobs SET state='stopped',text='' WHERE account=? AND state IN ('queued','sending')", (row[0],))

    def enqueue(self, source, text, accounts, source_ms=None):
        now = int(time.time())
        if now >= self.end:
            raise ValueError("relay ended")
        live = self.live_accounts()
        with self.db() as db:
            for row in db.execute("SELECT account,approved FROM recipients WHERE status='active'"):
                account = row[0]
                if account in accounts and account in live and (source_ms is None or row[1] < source_ms):
                    db.execute("""INSERT OR IGNORE INTO jobs(id,source,account,text,state,created,available)
                        VALUES(?,?,?,?,'queued',?,?)""",
                        (secrets.token_urlsafe(24), source, account, text, now, now))

    def sync_notices(self):
        """Automatic export only of exact marked timetable text, never arbitrary notice bodies."""
        with closing(sqlite3.connect(self.core.resolve().as_uri()+"?mode=ro", uri=True)) as core:
            rows = core.execute("""SELECT id,title,body,author_id,created_at FROM v4_notices
                WHERE season_id=? AND audience IN (\'Весь активный состав\',\'До старта · вся поездка\')
                AND title=\'#орг\' AND julianday(created_at)>=julianday(\'now\',\'-1 day\')""", (self.season,)).fetchall()
            for nid,title,body,author,created in rows:
                match = NOTICE.fullmatch("#орг "+body)
                if author in self.staff and match:
                    accounts = {x[0] for x in core.execute("SELECT account_id FROM v4_notice_recipients WHERE notice_id=?", (nid,))}
                    stamp = int(datetime.fromisoformat(created.replace("Z","+00:00")).timestamp()*1000)
                    self.enqueue("notice:"+str(nid),match.group(1),accounts,stamp)

    def approve_notice(self, nid):
        """Operator reviews full official whole-trip notice before allowing Telegram export."""
        with closing(sqlite3.connect(self.core.resolve().as_uri()+"?mode=ro", uri=True)) as core:
            row = core.execute("""SELECT title,body,author_id,created_at FROM v4_notices
                WHERE id=? AND season_id=? AND audience IN ('Весь активный состав','До старта · вся поездка')""",
                (nid,self.season)).fetchone()
            if not row or row[2] not in self.staff or not row[0].startswith("#орг "):
                raise ValueError("not an eligible whole-trip notice")
            accounts = {x[0] for x in core.execute("SELECT account_id FROM v4_notice_recipients WHERE notice_id=?", (nid,))}
        # Require explicit approval for each outbound official notice; never scrape history.
        text = row[0][len("#орг "):]+"\n\n"+row[1]
        if re.search(r"https?://|www\.|@|[\d+][\d .()\-]{7,}\d",text,re.IGNORECASE):
            raise ValueError("notice may contain links or contact details")
        stamp = int(datetime.fromisoformat(row[3].replace("Z","+00:00")).timestamp()*1000)
        if time.time()*1000-stamp > 86400000:
            raise ValueError("notice expired")
        self.enqueue("notice:"+str(nid), text, accounts, stamp)

    def claim(self):
        self.sync_notices()
        now = int(time.time())
        live = self.live_accounts()
        with self.db() as db:
            db.execute("UPDATE jobs SET state='unknown',text='' WHERE state='sending' AND claimed<?", (now-120,))
            db.execute("UPDATE jobs SET state='expired',text='' WHERE state='queued' AND created<?", (now-86400,))
            rows = db.execute("""SELECT j.id,j.account,j.text,r.chat FROM jobs j JOIN recipients r ON r.account=j.account
                WHERE j.state='queued' AND j.available<=? AND r.status='active'
                ORDER BY j.created,j.id""",(now,)).fetchall()
            for row in rows:
                if row[1] not in live:
                    db.execute("UPDATE jobs SET state='stopped',text='' WHERE id=?", (row[0],))
                    continue
                token = secrets.token_urlsafe(24)
                db.execute("UPDATE jobs SET state='sending',token=?,claimed=?,attempts=attempts+1 WHERE id=?",
                           (token,now,row[0]))
                return {"id":row[0], "claim_token":token, "chat_id":row[3], "text":row[2]}
        return None

    def ack(self, item):
        with self.db() as db:
            row = db.execute("SELECT state,token,attempts FROM jobs WHERE id=?", (item.id,)).fetchone()
            if not row or not hmac.compare_digest(row[1] or "", item.claim_token):
                raise HTTPException(409)
            if row[0] != "sending":
                # Retransmitted final acknowledgement is harmless.
                if row[0] == item.outcome or (row[0] == "queued" and item.outcome == "retry") or (row[0] == "failed" and item.outcome == "retry" and row[2] >= 3):
                    return
                raise HTTPException(409)
            if item.outcome == "retry" and row[2] < 3:
                db.execute("UPDATE jobs SET state='queued',available=? WHERE id=?",
                           (int(time.time())+item.retry_after_seconds,item.id))
            else:
                state = "failed" if item.outcome == "retry" else item.outcome
                db.execute("UPDATE jobs SET state=?,text='' WHERE id=?", (state,item.id))


def register_relay(app):
    if os.getenv("RELAY_ENABLED") != "yes":
        return
    # Invalid relay config must not disrupt the core service.
    try:
        relay = Relay(os.environ, app.state.db_path)
    except (ValueError, KeyError, OSError, sqlite3.Error):
        logging.getLogger(__name__).warning("Telegram relay unavailable: invalid configuration or state")
        return

    @app.post(PREFIX+"/pair")
    def pair(item: Pair, authorization: str | None = Header(None)):
        relay.guard(authorization)
        return {"accepted":relay.pair(item)}

    @app.post(PREFIX+"/claim")
    def claim(authorization: str | None = Header(None)):
        relay.guard(authorization)
        return {"job":relay.claim()}

    @app.post(PREFIX+"/ack")
    def ack(item: Ack, authorization: str | None = Header(None)):
        relay.guard(authorization)
        relay.ack(item)
        return {"ok":True}

    @app.post(PREFIX+"/stop")
    def stop(item: Stop, authorization: str | None = Header(None)):
        relay.guard(authorization)
        relay.stop(item.chat_id)
        return {"ok":True}

    @app.post(PREFIX+"/ingest")
    def ingest(item: Ingest, authorization: str | None = Header(None)):
        relay.guard(authorization, ingest=True)
        if not NOTICE.fullmatch("#орг "+item.text):
            raise HTTPException(422)
        if not int(time.time()*1000)-300000 <= item.stamp <= int(time.time()*1000)+10000:
            raise HTTPException(422)
        relay.enqueue("max:"+item.event,item.text,relay.recipients,item.stamp)
        return {"ok":True}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--core-db", required=True)
    sub = parser.add_subparsers(dest="command", required=True)
    issue = sub.add_parser("issue"); issue.add_argument("account",type=int)
    approve = sub.add_parser("approve"); approve.add_argument("account",type=int); approve.add_argument("chat")
    notice = sub.add_parser("approve-notice"); notice.add_argument("notice_id",type=int)
    status = sub.add_parser("status")
    sub.add_parser("pending")
    args = parser.parse_args()
    relay = Relay(os.environ,args.core_db)
    if args.command == "issue":
        print(relay.issue(args.account))
    elif args.command == "approve":
        relay.approve(args.account,args.chat)
    elif args.command == "approve-notice":
        relay.approve_notice(args.notice_id)
    elif args.command == "pending":
        if not sys.stdout.isatty():
            raise SystemExit("pending identifiers only displayed in private terminal")
        with relay.db() as db:
            for row in db.execute("SELECT account,chat FROM recipients WHERE status=\'pending\' AND expires>?",(int(time.time()),)):
                print(row[0],row[1])
    elif args.command == "status":
        with relay.db() as db:
            # Do not print codes, Telegram IDs or message bodies.
            print([tuple(r) for r in db.execute("SELECT account,status FROM recipients")])
            print([tuple(r) for r in db.execute("SELECT state,count(*) FROM jobs GROUP BY state")])


if __name__ == "__main__":
    main()
