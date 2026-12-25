from __future__ import annotations

import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path

from fastapi.testclient import TestClient

from zhidao_v4 import weather
from zhidao_v4.api import create_app
from zhidao_v4.auth import provision_local_account
from zhidao_v4.bootstrap import bootstrap_system_admin
from zhidao_v4.db import connect_database, immediate_transaction

NOON = datetime(2027, 1, 4, 4, tzinfo=timezone.utc).timestamp()      # полдень на Хайнане
PASSWORD = "correct horse battery staple"


def forecast(*rows):
    return {"properties": {"timeseries": [
        {"time": datetime.fromtimestamp(NOON + 3600 * hour, timezone.utc).strftime("%Y-%m-%dT%H:00:00Z"),
         "data": {"instant": {"details": {"air_temperature": temp}},
                  "next_1_hours": {"summary": {"symbol_code": symbol}}}}
        for hour, temp, symbol in rows]}}


class Source:
    def __init__(self):
        self.now, self.calls, self.answer = NOON, [], forecast((0, 25.6, "fair_day"), (3, 22.2, "heavyrainshowers_night"))
        self.weather = weather.Weather(self.fetch, lambda: self.now)

    def fetch(self, modified):
        self.calls.append(modified)
        if isinstance(self.answer, Exception):
            raise self.answer
        return self.answer, "Mon, 04 Jan 2027 04:00:00 GMT"


class WeatherTests(unittest.TestCase):
    def test_shows_the_hour_we_are_in_and_asks_the_service_rarely(self):
        source = Source()
        self.assertEqual(source.weather.current(), {"temp": 26, "sky": weather.CLEAR})
        source.now += 3 * 3600 - 60
        source.weather.current()
        self.assertEqual(len(source.calls), 1)
        source.answer = None                                      # «не изменилось»
        source.now += 120
        self.assertEqual(source.weather.current(), {"temp": 22, "sky": weather.RAIN})
        self.assertEqual(source.calls, [None, "Mon, 04 Jan 2027 04:00:00 GMT"])

    def test_without_fresh_data_there_is_no_temperature_at_all(self):
        source = Source()
        source.answer = OSError("нет сети")
        self.assertIsNone(source.weather.current())
        source.now += 60
        source.weather.current()
        self.assertEqual(len(source.calls), 1)                    # повтор не раньше чем через десять минут
        source.now += weather.RETRY_SECONDS
        source.answer = forecast((0, 25, "cloudy"))
        self.assertEqual(source.weather.current(), {"temp": 25, "sky": weather.CLOUDY})
        source.answer = OSError("нет сети")
        source.now += weather.STALE_SECONDS + 60
        self.assertIsNone(source.weather.current())

    def test_route_needs_a_login_and_the_request_names_no_person(self):
        self.assertNotIn("@", weather.AGENT)
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "w.db"
            boss = bootstrap_system_admin(path, username="architect", password=PASSWORD, display_name="Марк")
            conn = connect_database(path)
            with immediate_transaction(conn):
                provision_local_account(conn, username="kid", password=PASSWORD, display_name="Ребёнок",
                                        role_code="participant", actor_account_id=boss["account"]["id"])
            conn.close()
            app = create_app(path, cookie_secure=False, session_hours=1)
            app.state.weather = Source().weather
            with TestClient(app) as client:
                self.assertEqual(client.get("/api/v4/weather").status_code, 401)
                client.post("/api/v4/auth/login", json={"username": "kid", "password": PASSWORD})
                self.assertEqual(client.get("/api/v4/weather").json(),
                                 {"now": {"temp": 26, "sky": 0}, "source": "MET Norway"})


if __name__ == "__main__":
    unittest.main()
