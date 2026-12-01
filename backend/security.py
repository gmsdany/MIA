"""
Autenticação e permissões do MIA.

- Senhas são armazenadas com PBKDF2-SHA256 (biblioteca padrão do Python).
  Senhas antigas em texto puro continuam aceitas e são convertidas para hash
  no primeiro login.
- O login devolve um token assinado (HMAC) com validade limitada, enviado pelo
  frontend no cabeçalho Authorization: Bearer <token>.
- Cada rota declara quais perfis podem acessá-la.
"""

import base64
import hashlib
import hmac
import json
import os
import secrets
import time
import unicodedata
from pathlib import Path

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from database import get_db
import models

PERFIS = ("medico", "recepcionista", "admin")
VALIDADE_TOKEN_SEGUNDOS = 60 * 60 * 10  # 10 horas
_ITERACOES = 200_000
_ARQUIVO_CHAVE = Path(__file__).resolve().parent / ".secret_key"


def _carregar_chave() -> bytes:
    chave = os.getenv("MIA_SECRET_KEY")
    if chave:
        return chave.encode()
    # Em desenvolvimento, gera uma chave local (ignorada pelo Git) na primeira execução.
    if not _ARQUIVO_CHAVE.exists():
        _ARQUIVO_CHAVE.write_text(secrets.token_hex(32), encoding="utf-8")
    return _ARQUIVO_CHAVE.read_text(encoding="utf-8").strip().encode()


SECRET_KEY = _carregar_chave()


# ----------------------------------------------------------------- perfis
def normalizar_perfil(perfil: str | None) -> str | None:
    if not perfil:
        return None
    valor = unicodedata.normalize("NFD", perfil.strip().lower())
    valor = "".join(c for c in valor if unicodedata.category(c) != "Mn")
    if valor in ("medico", "medica"):
        return "medico"
    if valor in ("recepcao", "recepcionista"):
        return "recepcionista"
    if valor in ("admin", "administrador", "administradora"):
        return "admin"
    return None


# ----------------------------------------------------------------- senhas
def gerar_hash_senha(senha: str) -> str:
    sal = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", senha.encode(), sal.encode(), _ITERACOES)
    return f"pbkdf2_sha256${_ITERACOES}${sal}${digest.hex()}"


def senha_tem_hash(valor: str) -> bool:
    return valor.startswith("pbkdf2_sha256$")


def verificar_senha(senha: str, armazenada: str) -> bool:
    if not senha_tem_hash(armazenada):
        return hmac.compare_digest(senha, armazenada)
    try:
        _, iteracoes, sal, digest = armazenada.split("$")
        calculado = hashlib.pbkdf2_hmac("sha256", senha.encode(), sal.encode(), int(iteracoes))
        return hmac.compare_digest(calculado.hex(), digest)
    except ValueError:
        return False


# ----------------------------------------------------------------- tokens
def _b64(dados: bytes) -> str:
    return base64.urlsafe_b64encode(dados).rstrip(b"=").decode()


def _b64_decode(texto: str) -> bytes:
    return base64.urlsafe_b64decode(texto + "=" * (-len(texto) % 4))


def criar_token(usuario: models.Usuario) -> str:
    payload = {"sub": usuario.id, "perfil": normalizar_perfil(usuario.perfil),
               "exp": int(time.time()) + VALIDADE_TOKEN_SEGUNDOS}
    corpo = _b64(json.dumps(payload, separators=(",", ":")).encode())
    assinatura = _b64(hmac.new(SECRET_KEY, corpo.encode(), hashlib.sha256).digest())
    return f"{corpo}.{assinatura}"


def ler_token(token: str) -> dict | None:
    try:
        corpo, assinatura = token.split(".")
        esperada = _b64(hmac.new(SECRET_KEY, corpo.encode(), hashlib.sha256).digest())
        if not hmac.compare_digest(assinatura, esperada):
            return None
        payload = json.loads(_b64_decode(corpo))
        if payload.get("exp", 0) < time.time():
            return None
        return payload
    except (ValueError, json.JSONDecodeError):
        return None


# ----------------------------------------------------------------- dependências
_bearer = HTTPBearer(auto_error=False)


def usuario_atual(
    credenciais: HTTPAuthorizationCredentials | None = Depends(_bearer),
    db: Session = Depends(get_db),
) -> models.Usuario:
    erro = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Sessão expirada ou inválida. Entre novamente.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if credenciais is None:
        raise erro
    payload = ler_token(credenciais.credentials)
    if payload is None:
        raise erro
    usuario = db.get(models.Usuario, payload.get("sub"))
    if usuario is None or not usuario.ativo:
        raise erro
    return usuario


def exigir_perfis(*perfis: str):
    def _verificar(usuario: models.Usuario = Depends(usuario_atual)) -> models.Usuario:
        if normalizar_perfil(usuario.perfil) not in perfis:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Seu perfil não tem permissão para acessar este recurso.",
            )
        return usuario

    return _verificar


def eh_medico(usuario: models.Usuario) -> bool:
    return normalizar_perfil(usuario.perfil) == "medico"
