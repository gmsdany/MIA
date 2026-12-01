"""
Prepara o banco de dados com as contas de demonstração.

Uso:
    python criar_usuarios.py          # cria as contas de teste
    python criar_usuarios.py --demo   # também cria pacientes fictícios
"""

import sys

from database import Base, SessionLocal, engine, migrar_schema
from seed import USUARIOS_DEMO, criar_pacientes_demo, garantir_usuarios_iniciais

Base.metadata.create_all(bind=engine)
migrar_schema()

with SessionLocal() as db:
    criados = garantir_usuarios_iniciais(db)
    for dados in USUARIOS_DEMO:
        situacao = "criado" if dados["email"] in criados else "já existe"
        print(f"Usuário {situacao}: {dados['email']} ({dados['perfil']})")

    if "--demo" in sys.argv:
        print(f"Pacientes fictícios criados: {criar_pacientes_demo(db)}")

print("Usuários verificados com sucesso!")
