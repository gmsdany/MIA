from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

import models
from database import get_db
from schemas import LoginEntrada, usuario_saida
from security import criar_token, gerar_hash_senha, senha_tem_hash, usuario_atual, verificar_senha

router = APIRouter()


@router.post("/login")
def login(dados: LoginEntrada, db: Session = Depends(get_db)):
    usuario = (
        db.query(models.Usuario)
        .filter(models.Usuario.email == dados.email.strip().lower())
        .first()
    )

    if usuario is None or not verificar_senha(dados.senha, usuario.senha):
        raise HTTPException(status_code=401, detail="E-mail ou senha incorretos.")

    if not usuario.ativo:
        raise HTTPException(status_code=403, detail="Esta conta está desativada. Procure o administrador.")

    # Converte senhas antigas (texto puro) para hash no primeiro login
    if not senha_tem_hash(usuario.senha):
        usuario.senha = gerar_hash_senha(dados.senha)
        db.commit()

    return {
        "mensagem": "Login realizado com sucesso",
        "token": criar_token(usuario),
        "usuario": usuario_saida(usuario),
    }


@router.get("/me")
def perfil_atual(usuario: models.Usuario = Depends(usuario_atual)):
    return usuario_saida(usuario)
