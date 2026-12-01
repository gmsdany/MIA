from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

import models
from database import get_db
from schemas import UsuarioAtualizacao, UsuarioEntrada, usuario_saida
from security import exigir_perfis, gerar_hash_senha

router = APIRouter()

somente_admin = exigir_perfis("admin")


@router.get("/")
def listar_usuarios(db: Session = Depends(get_db), _=Depends(somente_admin)):
    usuarios = db.query(models.Usuario).order_by(models.Usuario.nome).all()
    return [usuario_saida(u) for u in usuarios]


@router.post("/", status_code=201)
def criar_usuario(dados: UsuarioEntrada, db: Session = Depends(get_db), _=Depends(somente_admin)):
    if db.query(models.Usuario).filter(models.Usuario.email == dados.email).first():
        raise HTTPException(status_code=409, detail="Já existe um usuário com este e-mail.")
    usuario = models.Usuario(
        nome=dados.nome.strip(),
        email=dados.email,
        senha=gerar_hash_senha(dados.senha),
        perfil=dados.perfil,
        ativo=True,
    )
    db.add(usuario)
    db.commit()
    db.refresh(usuario)
    return usuario_saida(usuario)


@router.patch("/{usuario_id}")
def atualizar_usuario(
    usuario_id: int,
    dados: UsuarioAtualizacao,
    db: Session = Depends(get_db),
    admin: models.Usuario = Depends(somente_admin),
):
    usuario = db.get(models.Usuario, usuario_id)
    if usuario is None:
        raise HTTPException(status_code=404, detail="Usuário não encontrado.")

    if usuario.id == admin.id and (dados.ativo is False or (dados.perfil and dados.perfil != "admin")):
        raise HTTPException(
            status_code=400,
            detail="Você não pode desativar nem alterar o perfil da sua própria conta.",
        )

    if dados.nome is not None:
        usuario.nome = dados.nome.strip()
    if dados.perfil is not None:
        usuario.perfil = dados.perfil
    if dados.ativo is not None:
        usuario.ativo = dados.ativo
    if dados.senha:
        usuario.senha = gerar_hash_senha(dados.senha)

    db.commit()
    db.refresh(usuario)
    return usuario_saida(usuario)
