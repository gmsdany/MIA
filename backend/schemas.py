"""Formatos de entrada (validação) e saída das rotas."""

import re

from pydantic import AfterValidator, BaseModel, Field, field_validator
from typing import Annotated

import models
from security import PERFIS

_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _validar_email(valor: str) -> str:
    valor = valor.strip().lower()
    if not _EMAIL_RE.match(valor):
        raise ValueError("Informe um e-mail válido.")
    return valor


EmailStr = Annotated[str, AfterValidator(_validar_email)]


class LoginEntrada(BaseModel):
    email: str
    senha: str


class PacienteEntrada(BaseModel):
    nome: str = Field(min_length=3, max_length=120)
    idade: int = Field(ge=1, le=120)
    telefone: str = Field(min_length=8, max_length=20)
    email: EmailStr | None = None

    @field_validator("nome", "telefone", mode="before")
    @classmethod
    def _limpar(cls, valor):
        return valor.strip() if isinstance(valor, str) else valor

    @field_validator("email", mode="before")
    @classmethod
    def _email_vazio(cls, valor):
        if isinstance(valor, str) and not valor.strip():
            return None
        return valor.strip() if isinstance(valor, str) else valor

    @field_validator("telefone")
    @classmethod
    def _telefone(cls, valor: str):
        digitos = "".join(c for c in valor if c.isdigit())
        if not 10 <= len(digitos) <= 11:
            raise ValueError("Informe um telefone com DDD (10 ou 11 dígitos).")
        return valor


class UsuarioEntrada(BaseModel):
    nome: str = Field(min_length=3, max_length=120)
    email: EmailStr
    senha: str = Field(min_length=6, max_length=128)
    perfil: str

    @field_validator("perfil")
    @classmethod
    def _perfil(cls, valor: str):
        if valor not in PERFIS:
            raise ValueError("Perfil inválido.")
        return valor


class UsuarioAtualizacao(BaseModel):
    nome: str | None = Field(default=None, min_length=3, max_length=120)
    perfil: str | None = None
    ativo: bool | None = None
    senha: str | None = Field(default=None, min_length=6, max_length=128)

    @field_validator("perfil")
    @classmethod
    def _perfil(cls, valor):
        if valor is not None and valor not in PERFIS:
            raise ValueError("Perfil inválido.")
        return valor


class StatusEntrada(BaseModel):
    status: str


class VinculoEntrada(BaseModel):
    paciente_id: int | None


# ------------------------------------------------------------------ saídas
def paciente_saida(p: models.Paciente | None) -> dict | None:
    if p is None:
        return None
    return {
        "id": p.id,
        "nome": p.nome,
        "idade": p.idade,
        "telefone": p.telefone,
        "email": p.email,
        "data_cadastro": p.data_cadastro.isoformat() if p.data_cadastro else None,
    }


def exame_saida(e: models.Exame, clinico: bool) -> dict:
    """Recepção e administração recebem apenas dados administrativos do exame."""
    dados = {
        "id": e.id,
        "data_criacao": e.data_criacao.isoformat() if e.data_criacao else None,
        "status": e.status or "Pendente",
        "paciente_id": e.paciente_id,
        "paciente": paciente_saida(e.paciente),
    }
    if clinico:
        dados.update({
            "nome_arquivo": e.nome_arquivo,
            "resultado_classe": e.resultado_classe,
            "confianca": e.confianca,
            "prob_normal": e.prob_normal,
            "prob_suspeito": e.prob_suspeito,
            "possui_imagem": bool(e.arquivo_imagem),
        })
    return dados


def usuario_saida(u: models.Usuario) -> dict:
    from security import normalizar_perfil

    return {
        "id": u.id,
        "nome": u.nome,
        "email": u.email,
        "perfil": normalizar_perfil(u.perfil) or u.perfil,
        "ativo": bool(u.ativo),
    }
