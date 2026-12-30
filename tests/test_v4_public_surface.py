import re
import tempfile
import unittest
from pathlib import Path

from fastapi.testclient import TestClient

from zhidao_v4.api import create_app
from zhidao_v4.migrations import apply_migrations

# Справочники без личных данных и сам вход. Новый открытый адрес добавляется сюда осознанно.
PUBLIC = {
    ("GET", "/api/v4/health"), ("POST", "/api/v4/auth/login"), ("POST", "/api/v4/auth/max"),
    ("GET", "/api/v4/cases/rules"), ("GET", "/api/v4/diary/rules"), ("GET", "/api/v4/shop/catalogue"),
    # «Я здесь впервые»: кодовое слово, выдача открывается персоналом и один раз на человека (first_login.py)
    ("GET", "/api/v4/first-login"), ("POST", "/api/v4/first-login"),
}


class PublicSurfaceTests(unittest.TestCase):
    """Что отвечает сервер человеку без входа."""

    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        path = str(Path(folder.name) / "v4.sqlite3")
        apply_migrations(path)
        self.app = create_app(path, cookie_secure=False)
        self.client = TestClient(self.app, raise_server_exceptions=False)

    def test_everything_else_needs_a_login(self):
        checked = 0
        for path, methods in self.app.openapi()["paths"].items():
            for method in methods:
                if not path.startswith("/api/") or (method.upper(), path) in PUBLIC:
                    continue
                url = re.sub(r"\{[^}]+\}", "1", path)
                with self.subTest(method=method, path=path):
                    self.assertEqual(self.client.request(method.upper(), url).status_code, 401)
                checked += 1
        self.assertGreater(checked, 200)

    def test_no_map_of_the_server_and_no_service_files(self):
        for path in ("/docs", "/redoc", "/openapi.json", "/.env", "/.git/config", "/admin",
                     "/app/%2e%2e/%2e%2e/api.py", "/app/..%2f..%2fapi.py"):
            with self.subTest(path=path):
                self.assertEqual(self.client.get(path).status_code, 404)


if __name__ == "__main__":
    unittest.main()
