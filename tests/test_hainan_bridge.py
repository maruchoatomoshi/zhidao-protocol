import asyncio
import json

import httpx
import pytest
from fastapi.testclient import TestClient

import hainan_bridge as bridge


@pytest.fixture
def setup(tmp_path, monkeypatch):
    clock = [1800000000000]
    monkeypatch.setattr(bridge, "now", lambda: clock[0])
    env = dict(STATE_DIR=str(tmp_path), MAX_GROUP="-9", TG_PRIVATE="8",
               MAX_AUTHORS=json.dumps(dict(enumerate("ABCD", 1))),
               ENABLED="yes", STAFF_INFORMED="yes", END_UNIX="1800010000",
               MAX_SECRET="m"*32, TG_SECRET="t"*32, TG_TOKEN="1:"+"x"*30)
    relay = bridge.Relay(env)
    # No lifespan thread. Drive the real worker tick against MockTransport.
    client = TestClient(bridge.app_for(relay))
    client.headers.update({"X-Max-Bot-Api-Secret": env["MAX_SECRET"],
                           "X-Telegram-Bot-Api-Secret-Token": env["TG_SECRET"]})
    return relay, client, clock, env


def start(relay, client, code, target=8, kind="private"):
    return client.post("/tg", json={"message": {
        "from": {"id": target, "is_bot": False}, "chat": {"id": target, "type": kind},
        "text": "/start " + code}})


def event(uid=1):
    return {"update_type": "message_created", "timestamp": bridge.now(), "message": {
        "timestamp": bridge.now(), "sender": {"user_id": uid, "is_bot": False, "name": "Fake"},
        "recipient": {"chat_id": -9, "chat_type": "chat"},
        "body": {"mid": str(uid), "text": "#орг Выезд в 08:30"}}}


def tick(relay, outcome=200):
    calls = []

    def send(request):
        assert request.url.host == "api.telegram.org" and request.url.path.endswith("/sendMessage")
        calls.append(json.loads(request.content))
        if not outcome:
            raise httpx.ConnectError("offline")
        return httpx.Response(outcome, json={"ok": outcome == 200, "parameters": {"retry_after": 30}})

    async def run():
        async with httpx.AsyncClient(transport=httpx.MockTransport(send)) as client:
            await relay.tick(client)
    asyncio.run(run())
    return calls


def test_binding(setup):
    relay, client, clock, env = setup
    code = relay.issue()
    start(relay, client, code, 7)
    start(relay, client, code, kind="group")
    start(relay, client, "0"*24)
    assert not relay.approve()
    start(relay, client, code)
    client.post("/max", json=event())
    assert not tick(relay)
    clock[0] += 601000
    assert not relay.approve()
    start(relay, client, relay.issue())
    assert relay.approve()
    assert not relay.approve()
    with pytest.raises(ValueError):
        bridge.Relay(dict(env, TG_PRIVATE="7"))


@pytest.fixture
def active(setup):
    relay, client, *_ = setup
    start(relay, client, relay.issue())
    assert relay.approve()
    return setup


def test_authors(active):
    relay, client, clock, env = active
    for uid in range(1, 5):
        assert client.post("/max", json=event(uid)).status_code == 200
        client.post("/max", json=event(uid))
    for name in "ABCD":
        call, = tick(bridge.Relay(env))
        assert call["chat_id"] == 8 and "parse_mode" not in call
        assert call["text"] == name + " · 15.01.2027 16:00 UTC+8\nВыезд в 08:30"
    client.post("/max", json=event())
    assert not tick(relay)


def test_privacy(active):
    relay, client, clock, env = active
    assert client.post("/max", json=event(), headers={"X-Max-Bot-Api-Secret": "bad"}).status_code == 403
    client.post("/max", json=event(5))
    client.post("/max", json=dict(event(), update_type="message_edited"))
    for key, value in [
        ("sender.is_bot", True), ("recipient.chat_id", -10), ("recipient.chat_type", "dialog"),
        ("link", {"type": "reply"}), ("link", {"type": "forward"}),
        ("body.attachments", [{}]), ("body.markup", [{}]), ("timestamp", bridge.now()-400000),
        ("body.text", "Выезд в 08:30"), ("body.text", "#орг Выезд в 08:30 @private")]:
        data = event()
        target = data["message"]
        for field in key.split(".")[:-1]:
            target = target[field]
        target[key.split(".")[-1]] = value
        client.post("/max", json=data)
        assert not tick(relay)


@pytest.mark.parametrize("status,delay", [(0, 2), (429, 30), (503, 2)])
def test_restart(active, status, delay):
    relay, client, clock, env = active
    client.post("/max", json=event())
    assert tick(relay, status)
    clock[0] += delay*1000 - 1
    assert not tick(bridge.Relay(env))
    clock[0] += 1
    assert tick(bridge.Relay(env))


@pytest.mark.parametrize("stop", [True, False])
def test_stop(active, stop):
    relay, client, clock, env = active
    client.post("/max", json=event())
    if stop:
        relay.stop.touch()
    else:
        clock[0] = relay.until
    assert not tick(relay)
    with relay.write() as db:
        assert not db.execute("SELECT * FROM jobs").fetchall()


def test_lifespan_and_secret(setup, monkeypatch):
    relay, _, clock, env = setup
    sent = []

    async def capture(self, url, json):
        sent.append(json)
        return httpx.Response(200, json={"ok": True})

    monkeypatch.setattr(httpx.AsyncClient, "post", capture)
    relay.issue()
    with TestClient(bridge.app_for(relay)) as client:
        assert start(relay, client, relay.issue()).status_code == 403
        client.headers.update({"X-Telegram-Bot-Api-Secret-Token": env["TG_SECRET"]})
        start(relay, client, relay.issue())
        assert relay.approve()
        client.headers.update({"X-Max-Bot-Api-Secret": env["MAX_SECRET"]})
        assert client.post("/max", json=event()).status_code == 200
        for _ in range(60):
            if sent:
                break
            bridge.time.sleep(0.05)
    assert len(sent) == 1 and sent[0]["chat_id"] == 8
