"""MAX handoff; only existing polling loop reads events. No outbound Telegram calls."""
import os
import queue
import re
import threading
import time

import httpx

from ..telegram_relay import PREFIX, SECRET, ids, max_notice


class Handoff:
    def __init__(self, env):
        self.group = int(env["RELAY_MAX_GROUP"])
        self.authors = ids(env,"RELAY_MAX_AUTHORS",4)
        self.end = int(env["RELAY_END_UNIX"])
        self.secret = env["RELAY_INGEST_SECRET"]
        self.url = env.get("RELAY_LOCAL_API","http://127.0.0.1:8770")
        if (env.get("RELAY_STAFF_INFORMED") != "yes" or self.group >= 0
            or not re.fullmatch(SECRET,self.secret)
            or not re.fullmatch(r"http://127\.0\.0\.1:[0-9]{1,5}",self.url)):
            raise ValueError("invalid MAX handoff")
        self.pending = queue.Queue(maxsize=32)

    def offer(self, update):
        if time.time() >= self.end:
            return
        item = max_notice(update,self.group,self.authors,time.time_ns()//1000000)
        if item:
            try:
                self.pending.put_nowait(item)
            except queue.Full:
                print("local announcement handoff queue full",flush=True)

    def run(self):
        with httpx.Client(timeout=2,trust_env=False,follow_redirects=False) as client:
            while True:
                item = self.pending.get()
                try:
                    if time.time() < self.end:
                        response = client.post(self.url+PREFIX+"/ingest",json=item,
                            headers={"Authorization":"Bearer "+self.secret})
                        response.raise_for_status()
                except Exception:
                    print("local announcement handoff failed",flush=True)
                finally:
                    self.pending.task_done()


def launch():
    if os.getenv("RELAY_ENABLED") != "yes":
        return None
    try:
        result = Handoff(os.environ)
    except (ValueError, KeyError):
        print("Telegram MAX handoff unavailable: invalid configuration",flush=True)
        return None
    threading.Thread(target=result.run,daemon=True,name="telegram-handoff").start()
    return result
