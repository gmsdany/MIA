import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import models
from database import Base, SessionLocal, engine, migrar_schema
from routers import auth, exames, ia, pacientes, relatorios, usuarios
from seed import garantir_usuarios_iniciais

Base.metadata.create_all(bind=engine)
migrar_schema()

with SessionLocal() as _db:
    garantir_usuarios_iniciais(_db)

app = FastAPI(
    title="MIA API",
    description="API da plataforma MIA — apoio à análise de mamografias com inteligência artificial.",
    version="1.0.0",
)

# Origens permitidas para o frontend (separadas por vírgula). O padrão cobre o Vite local.
origens = os.getenv("MIA_CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in origens if o.strip()],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def inicio():
    return {"mensagem": "MIA API funcionando"}


app.include_router(auth.router, prefix="/auth", tags=["Autenticação"])
app.include_router(pacientes.router, prefix="/pacientes", tags=["Pacientes"])
app.include_router(exames.router, prefix="/exames", tags=["Exames"])
app.include_router(ia.router, prefix="/ia", tags=["Classificação de Mamografia"])
app.include_router(usuarios.router, prefix="/usuarios", tags=["Usuários"])
app.include_router(relatorios.router, prefix="/relatorios", tags=["Relatórios"])


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
