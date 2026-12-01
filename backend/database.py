import os
from pathlib import Path

from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import declarative_base, sessionmaker

BASE_DIR = Path(__file__).resolve().parent

# Banco SQLite local. Pode ser trocado pela variável de ambiente MIA_DATABASE_URL
# (usado pelos testes automatizados para não tocar no banco de desenvolvimento).
SQLALCHEMY_DATABASE_URL = os.getenv(
    "MIA_DATABASE_URL", f"sqlite:///{(BASE_DIR / 'mammaia.db').as_posix()}"
)

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


# Colunas adicionadas depois da primeira versão do banco.
# O create_all do SQLAlchemy não altera tabelas existentes, então elas são
# incluídas aqui para que bancos antigos continuem funcionando sem perder dados.
COLUNAS_NOVAS = {
    "exames": {
        "paciente_id": "INTEGER REFERENCES pacientes(id)",
        "status": "VARCHAR DEFAULT 'Pendente'",
        "arquivo_imagem": "VARCHAR",
        "arquivo_miniatura": "VARCHAR",
    },
    "usuarios": {
        "ativo": "BOOLEAN DEFAULT 1",
    },
}


def migrar_schema():
    inspetor = inspect(engine)
    with engine.begin() as conexao:
        for tabela, colunas in COLUNAS_NOVAS.items():
            if not inspetor.has_table(tabela):
                continue
            existentes = {c["name"] for c in inspetor.get_columns(tabela)}
            for nome, definicao in colunas.items():
                if nome not in existentes:
                    conexao.execute(text(f"ALTER TABLE {tabela} ADD COLUMN {nome} {definicao}"))
        if inspetor.has_table("exames"):
            conexao.execute(text("UPDATE exames SET status = 'Pendente' WHERE status IS NULL"))
        if inspetor.has_table("usuarios"):
            conexao.execute(text("UPDATE usuarios SET ativo = 1 WHERE ativo IS NULL"))


# Dependency para injetar a sessão do banco nos endpoints do FastAPI
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
