"""Dados iniciais de demonstração (contas de teste e pacientes fictícios)."""

from datetime import datetime, timedelta

from sqlalchemy.orm import Session

import models
from security import gerar_hash_senha

# Contas de DEMONSTRAÇÃO. Troque as senhas antes de qualquer uso real.
USUARIOS_DEMO = [
    {"nome": "Médico Teste", "email": "medico@mia.com", "senha": "123456", "perfil": "medico"},
    {"nome": "Recepcionista Teste", "email": "recepcao@mia.com", "senha": "123456", "perfil": "recepcionista"},
    {"nome": "Administrador Teste", "email": "admin@mia.com", "senha": "123456", "perfil": "admin"},
]

# Pacientes totalmente fictícios, usados apenas para demonstração.
PACIENTES_DEMO = [
    ("Mariana Costa", 48, "(11) 98765-4321", "mariana.costa@exemplo.com", 40),
    ("Luciana Ferreira", 55, "(11) 97654-3210", "luciana.ferreira@exemplo.com", 25),
    ("Beatriz Almeida", 42, "(11) 96543-2109", None, 12),
    ("Helena Ribeiro", 61, "(11) 95432-1098", "helena.ribeiro@exemplo.com", 3),
]


def garantir_usuarios_iniciais(db: Session) -> list[str]:
    """Cria as contas de demonstração que ainda não existem."""
    criados = []
    for dados in USUARIOS_DEMO:
        if db.query(models.Usuario).filter(models.Usuario.email == dados["email"]).first():
            continue
        db.add(models.Usuario(
            nome=dados["nome"], email=dados["email"], perfil=dados["perfil"],
            senha=gerar_hash_senha(dados["senha"]), ativo=True,
        ))
        criados.append(dados["email"])
    db.commit()
    return criados


def criar_pacientes_demo(db: Session) -> int:
    criados = 0
    for nome, idade, telefone, email, dias in PACIENTES_DEMO:
        if db.query(models.Paciente).filter(models.Paciente.nome == nome).first():
            continue
        db.add(models.Paciente(
            nome=nome, idade=idade, telefone=telefone, email=email,
            data_cadastro=datetime.now() - timedelta(days=dias),
        ))
        criados += 1
    db.commit()
    return criados
