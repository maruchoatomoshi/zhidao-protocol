"""Погода в Линшуе для рабочего стола. Источник: MET Norway (api.met.no), лицензия CC BY 4.0.

К службе ходит только сервер: телефоны детей чужих адресов не видят. Прогноз на
много часов берётся раз в три часа и держится в памяти; нет свежих данных —
нет и градусов, выдуманных значений не бывает.
"""
from __future__ import annotations

import gzip
import json
import logging
import os
import threading
import time
import urllib.error
import urllib.request
from datetime import datetime

from fastapi import Depends

# Две цифры после запятой: погода одна на весь городок.
URL = "https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=18.40&lon=110.02"
# Служба требует назвать приложение и контакт. Это домен проекта, не чья-то почта.
AGENT = "zhidao china.marucho.icu"
REFRESH_SECONDS = 3 * 3600      # чаще трёх часов вне Скандинавии служба не просит спрашивать
RETRY_SECONDS = 10 * 60
STALE_SECONDS = 12 * 3600
CLEAR, CLOUDY, RAIN = 0, 1, 2
log = logging.getLogger("zhidao.weather")


def sky_of(symbol: str) -> int:
    name = symbol.split("_")[0]
    if any(word in name for word in ("rain", "sleet", "snow", "thunder")):
        return RAIN
    return CLEAR if name in ("clearsky", "fair") else CLOUDY


def series_of(body: dict) -> list[tuple[float, int, int]]:
    """Прогноз службы → [(время, градусы, небо)]."""
    result = []
    for entry in body["properties"]["timeseries"]:
        data = entry["data"]
        summary = data.get("next_1_hours") or data.get("next_6_hours")
        if not summary:
            continue
        moment = datetime.fromisoformat(entry["time"].replace("Z", "+00:00")).timestamp()
        result.append((moment, round(data["instant"]["details"]["air_temperature"]),
                       sky_of(summary["summary"]["symbol_code"])))
    return result


def download(modified: str | None):
    """(прогноз или None, если не изменился; отметка Last-Modified)."""
    headers = {"User-Agent": AGENT, "Accept-Encoding": "gzip"}
    if modified:
        headers["If-Modified-Since"] = modified
    try:
        with urllib.request.urlopen(urllib.request.Request(URL, headers=headers), timeout=5) as answer:
            raw = answer.read(2_000_000)
            if answer.headers.get("Content-Encoding") == "gzip":
                raw = gzip.decompress(raw)
            return json.loads(raw), answer.headers.get("Last-Modified")
    except urllib.error.HTTPError as error:
        if error.code == 304:
            return None, modified
        raise


class Weather:
    def __init__(self, fetch=download, clock=time.time):
        self.fetch, self.clock = fetch, clock
        self.series: list[tuple[float, int, int]] = []
        self.fetched = self.tried = 0.0
        self.modified = None
        self.lock = threading.Lock()

    def _refresh(self, now: float) -> None:
        if now - self.fetched < REFRESH_SECONDS or now - self.tried < RETRY_SECONDS:
            return
        # Один поток идёт за прогнозом, остальные не ждут и берут что есть.
        if not self.lock.acquire(blocking=False):
            return
        try:
            self.tried = now
            body, modified = self.fetch(self.modified if self.series else None)
            if body is not None:
                self.series = series_of(body)
            self.modified, self.fetched = modified, now
        except Exception as error:   # сеть, формат — погода не повод ронять приложение
            log.warning("weather unavailable: %s", error)
        finally:
            self.lock.release()

    def current(self) -> dict | None:
        now = self.clock()
        self._refresh(now)
        if now - self.fetched > STALE_SECONDS:
            return None
        past = [row for row in self.series if row[0] <= now + 1800]
        if not past or now - past[-1][0] > 6 * 3600:
            return None
        return {"temp": past[-1][1], "sky": past[-1][2]}


def register_weather(app, current_principal):
    # ZHIDAO_V4_WEATHER=off — сервер никуда не ходит (стенд без сети).
    app.state.weather = None if os.getenv("ZHIDAO_V4_WEATHER") == "off" else Weather()

    @app.get("/api/v4/weather")
    def weather_now(principal=Depends(current_principal)):
        source = app.state.weather
        return {"now": source.current() if source else None, "source": "MET Norway"}
