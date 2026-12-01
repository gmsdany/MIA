from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

import models
from database import get_db
from schemas import exame_saida
from security import exigir_perfis
from services.ia import ia_service
from services.imagens import ImagemInvalida, salvar_imagem, validar_imagem

router = APIRouter()

somente_medico = exigir_perfis("medico")


@router.get("/status", summary="Verificar se o modelo de IA está carregado")
def status_modelo(_=Depends(somente_medico)):
    return {"modelo_carregado": ia_service.disponivel, "classes": ia_service.classes}


@router.post("/predicao", summary="Classificar imagem de mamografia e salvar no banco")
async def classificar_mamografia(
    file: UploadFile = File(...),
    paciente_id: int | None = Form(default=None),
    db: Session = Depends(get_db),
    _=Depends(somente_medico),
):
    if not ia_service.disponivel:
        raise HTTPException(
            status_code=503,
            detail="O modelo de IA não está disponível no servidor (arquivo ia/modelo.pth não encontrado).",
        )

    conteudo = await file.read()
    try:
        imagem = validar_imagem(file.filename, conteudo)
    except ImagemInvalida as erro:
        raise HTTPException(status_code=400, detail=str(erro))

    if paciente_id is not None and db.get(models.Paciente, paciente_id) is None:
        raise HTTPException(status_code=404, detail="Paciente selecionado não foi encontrado.")

    try:
        resultado = ia_service.predict_image(imagem)
        arquivo_imagem, arquivo_miniatura = salvar_imagem(imagem)

        novo_exame = models.Exame(
            nome_arquivo=file.filename,
            resultado_classe=resultado["classe"],
            confianca=resultado["confianca"],
            prob_normal=resultado["probabilidades"].get("normal"),
            prob_suspeito=resultado["probabilidades"].get("suspeito"),
            paciente_id=paciente_id,
            status="Pendente",
            arquivo_imagem=arquivo_imagem,
            arquivo_miniatura=arquivo_miniatura,
        )
        db.add(novo_exame)
        db.commit()
        db.refresh(novo_exame)
    except Exception as erro:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Erro ao processar a imagem ou salvar o exame: {erro}",
        )

    return {
        "sucesso": True,
        "exame_id": novo_exame.id,
        "filename": file.filename,
        "resultado": resultado,
        "exame": exame_saida(novo_exame, clinico=True),
    }


@router.get("/historico", summary="Listar histórico de exames analisados")
def listar_historico(db: Session = Depends(get_db), _=Depends(somente_medico)):
    exames = db.query(models.Exame).order_by(models.Exame.data_criacao.desc()).all()
    return [exame_saida(e, clinico=True) for e in exames]
