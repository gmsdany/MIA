"""
Indicadores administrativos da plataforma.

Os dados aqui são apenas operacionais e agregados (quantidades, status,
volume por mês). Nenhum resultado clínico individual é exposto ao administrador.
"""

from collections import Counter
from datetime import datetime

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

import models
from database import get_db
from security import exigir_perfis, normalizar_perfil
from services.ia import ia_service

router = APIRouter()

somente_admin = exigir_perfis("admin")


def _ultimos_meses(quantidade: int) -> list[str]:
    hoje = datetime.now()
    meses = []
    ano, mes = hoje.year, hoje.month
    for _ in range(quantidade):
        meses.append(f"{ano:04d}-{mes:02d}")
        mes -= 1
        if mes == 0:
            ano, mes = ano - 1, 12
    return list(reversed(meses))


@router.get("/resumo")
def resumo(db: Session = Depends(get_db), _=Depends(somente_admin)):
    usuarios = db.query(models.Usuario).all()
    pacientes = db.query(models.Paciente).all()
    exames = db.query(models.Exame).all()

    meses = _ultimos_meses(6)
    exames_mes = Counter(e.data_criacao.strftime("%Y-%m") for e in exames if e.data_criacao)
    pacientes_mes = Counter(p.data_cadastro.strftime("%Y-%m") for p in pacientes if p.data_cadastro)
    mes_atual = meses[-1]

    perfis = Counter(normalizar_perfil(u.perfil) or u.perfil for u in usuarios)
    status = Counter(e.status or "Pendente" for e in exames)

    return {
        "usuarios": {
            "total": len(usuarios),
            "ativos": sum(1 for u in usuarios if u.ativo),
            "por_perfil": {p: perfis.get(p, 0) for p in ("medico", "recepcionista", "admin")},
        },
        "pacientes": {
            "total": len(pacientes),
            "novos_no_mes": pacientes_mes.get(mes_atual, 0),
            "com_exames": len({e.paciente_id for e in exames if e.paciente_id}),
        },
        "exames": {
            "total": len(exames),
            "no_mes": exames_mes.get(mes_atual, 0),
            "sem_paciente": sum(1 for e in exames if not e.paciente_id),
            "por_status": {s: status.get(s, 0) for s in ("Pendente", "Confirmado", "Concluído")},
        },
        "por_mes": [
            {"mes": m, "exames": exames_mes.get(m, 0), "pacientes": pacientes_mes.get(m, 0)}
            for m in meses
        ],
        "modelo_ia": {"carregado": ia_service.disponivel, "arquitetura": "MobileNetV2"},
    }
