from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session, joinedload

import models
from database import get_db
from schemas import StatusEntrada, VinculoEntrada, exame_saida
from security import eh_medico, exigir_perfis
from services.imagens import caminho_seguro

router = APIRouter()

STATUS_VALIDOS = ["Pendente", "Confirmado", "Concluído"]

todos = exigir_perfis("medico", "recepcionista", "admin")
somente_medico = exigir_perfis("medico")


def _buscar(db: Session, exame_id: int) -> models.Exame:
    exame = (
        db.query(models.Exame)
        .options(joinedload(models.Exame.paciente))
        .filter(models.Exame.id == exame_id)
        .first()
    )
    if not exame:
        raise HTTPException(status_code=404, detail="Exame não encontrado.")
    return exame


@router.get("/")
def listar_exames(db: Session = Depends(get_db), usuario=Depends(todos)):
    exames = (
        db.query(models.Exame)
        .options(joinedload(models.Exame.paciente))
        .order_by(models.Exame.data_criacao.desc())
        .all()
    )
    clinico = eh_medico(usuario)
    return [exame_saida(e, clinico) for e in exames]


@router.get("/{exame_id}")
def buscar_exame(exame_id: int, db: Session = Depends(get_db), usuario=Depends(todos)):
    return exame_saida(_buscar(db, exame_id), eh_medico(usuario))


@router.get("/{exame_id}/imagem")
def imagem_exame(
    exame_id: int,
    tamanho: str = "original",
    db: Session = Depends(get_db),
    _=Depends(somente_medico),
):
    exame = _buscar(db, exame_id)
    nome = exame.arquivo_miniatura if tamanho == "miniatura" else exame.arquivo_imagem
    caminho = caminho_seguro(nome)
    if caminho is None:
        raise HTTPException(status_code=404, detail="Imagem não disponível para este exame.")
    return FileResponse(caminho, media_type="image/png", headers={"Cache-Control": "private, max-age=3600"})


@router.patch("/{exame_id}/status")
def atualizar_status(
    exame_id: int,
    dados: StatusEntrada,
    db: Session = Depends(get_db),
    _=Depends(somente_medico),
):
    if dados.status not in STATUS_VALIDOS:
        raise HTTPException(status_code=400, detail="Status inválido.")
    exame = _buscar(db, exame_id)
    exame.status = dados.status
    db.commit()
    db.refresh(exame)
    return exame_saida(exame, clinico=True)


@router.patch("/{exame_id}/paciente")
def vincular_paciente(
    exame_id: int,
    dados: VinculoEntrada,
    db: Session = Depends(get_db),
    _=Depends(somente_medico),
):
    exame = _buscar(db, exame_id)
    if dados.paciente_id is not None and db.get(models.Paciente, dados.paciente_id) is None:
        raise HTTPException(status_code=404, detail="Paciente não encontrado.")
    exame.paciente_id = dados.paciente_id
    db.commit()
    db.refresh(exame)
    return exame_saida(exame, clinico=True)
