import os
import sys
import tempfile
from pathlib import Path

import pytest

# Banco e uploads isolados: os testes nunca tocam no mammaia.db de desenvolvimento.
_TMP = Path(tempfile.mkdtemp(prefix="mia-testes-"))
os.environ["MIA_DATABASE_URL"] = f"sqlite:///{(_TMP / 'teste.db').as_posix()}"
os.environ["MIA_UPLOADS_DIR"] = str(_TMP / "uploads")
os.environ.setdefault("MIA_SECRET_KEY", "chave-apenas-para-testes")

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from fastapi.testclient import TestClient  # noqa: E402

import main  # noqa: E402


@pytest.fixture(scope="session")
def client():
    return TestClient(main.app)


def _login(client, email):
    r = client.post("/auth/login", json={"email": email, "senha": "123456"})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['token']}"}


@pytest.fixture(scope="session")
def medico(client):
    return _login(client, "medico@mia.com")


@pytest.fixture(scope="session")
def recepcao(client):
    return _login(client, "recepcao@mia.com")


@pytest.fixture(scope="session")
def admin(client):
    return _login(client, "admin@mia.com")
