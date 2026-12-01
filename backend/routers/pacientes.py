from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

import models
from database import get_db
from schemas import PacienteEntrada, paciente_saida
from security import exigir_perfis

router = APIRouter()

todos = exigir_perfis("medico", "recepcionista", "admin")
cadastro = exigir_perfis("medico", "recepcionista")


@router.get("/")
def listar_pacientes(db: Session = Depends(get_db), _=Depends(todos)):
    pacientes = db.query(models.Paciente).order_by(models.Paciente.nome).all()
    return [paciente_saida(p) for p in pacientes]


@router.post("/", status_code=201)
def cadastrar_paciente(dados: PacienteEntrada, db: Session = Depends(get_db), _=Depends(cadastro)):
    paciente = models.Paciente(
        nome=dados.nome,
        idade=dados.idade,
        telefone=dados.telefone,
        email=dados.email,
    )
    db.add(paciente)
    db.commit()
    db.refresh(paciente)
    return paciente_saida(paciente)


@router.get("/{paciente_id}")
def buscar_paciente(paciente_id: int, db: Session = Depends(get_db), _=Depends(todos)):
    paciente = db.get(models.Paciente, paciente_id)
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado.")
    return paciente_saida(paciente)
