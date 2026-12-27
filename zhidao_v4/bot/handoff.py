"""Opt-in local handoff. Only the existing MAX polling loop reads updates."""
import json
import os
import queue
import re
import threading
import time

import httpx

MINUTE = 60000
CLOCK = r"(?:[01][0-9]|2[0-3]):[0-5][0-9]"
NOTICE = re.compile(
    rf"#орг ((?:Сбор в холле|Выезд|Завтрак|Обед|Ужин|Отбой) в {CLOCK}[.!]?)"
)


def positive(value):
    return type(value) is int and 0 < value < 2**63


def empty(value):
    return value is None or value == []


def notice(update, group, authors, t):
    if update.get("update_type") != "message_created":
        return
    msg = update.get("message")
    if not isinstance(msg, dict):
        return
    sender, dest, body = (msg.get(k) for k in ("sender", "recipient", "body"))
    if not all(isinstance(x, dict) for x in (sender, dest, body)):
        return
    uid, mid, stamp = sender.get("user_id"), body.get("mid"), msg.get("timestamp")

    if not (
        positive(uid) and str(uid) in authors and sender.get("is_bot") is False
        and type(dest.get("chat_id")) is int and dest["chat_id"] == group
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
    # Rebuild a minimal event. Never queue profiles, names or raw updates.
    return {
        "update_type": "message_created", "timestamp": update["timestamp"],
        "message": {
            "sender": {"user_id": uid, "is_bot": False},
            "recipient": {"chat_id": group, "chat_type": "chat"},
            "timestamp": stamp,
            "body": {"mid": mid, "text": body["text"]},
        },
    }


class Handoff:
    def __init__(self, env):
        self.group = int(env["MAX_GROUP"])
        self.authors = json.loads(env["MAX_AUTHORS"])
        self.until = int(env["END_UNIX"]) * 1000
        self.socket = env["BRIDGE_SOCKET"]
        self.secret = env["BRIDGE_SECRET"]
        if not (env.get("STAFF_INFORMED") == "yes" and self.group < 0
                and os.path.isabs(self.socket) and isinstance(self.authors, dict)
                and len(self.authors) == 4 and all(positive(int(k)) for k in self.authors)
                and re.fullmatch("[a-zA-Z0-9-]{32,64}", self.secret)):
            raise ValueError("invalid local handoff")
        self.pending = queue.Queue(maxsize=32)

    def offer(self, update):
        t = time.time_ns() // 1000000
        if t >= self.until:
            return
        item = notice(update, self.group, self.authors, t)
        if item:
            self.pending.put_nowait(item)

    def deliver_one(self, client):
        item = self.pending.get()
        try:
            if time.time_ns() // 1000000 < self.until:
                response = client.post("http://localhost/internal/notice", json=item,
                                       headers={"X-Bridge-Secret": self.secret})
                response.raise_for_status()
        except Exception:
            print("local announcement handoff failed", flush=True)
        finally:
            self.pending.task_done()

    def run(self):
        transport = httpx.HTTPTransport(uds=self.socket, trust_env=False)
        with httpx.Client(transport=transport, timeout=1, trust_env=False) as client:
            while True:
                self.deliver_one(client)


def launch(env):
    handoff = Handoff(env)
    threading.Thread(target=handoff.run, daemon=True, name="notice-handoff").start()
    return handoff
