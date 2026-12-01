from datetime import datetime

from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from database import Base


class Paciente(Base):
    __tablename__ = "pacientes"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, nullable=False)
    idade = Column(Integer, nullable=False)
    telefone = Column(String, nullable=False)
    email = Column(String, nullable=True)
    data_cadastro = Column(DateTime, default=datetime.now)

    exames = relationship("Exame", back_populates="paciente")


class Exame(Base):
    __tablename__ = "exames"

    id = Column(Integer, primary_key=True, index=True)
    nome_arquivo = Column(String)
    resultado_classe = Column(String)
    confianca = Column(Float)
    prob_normal = Column(Float)
    prob_suspeito = Column(Float)
    data_criacao = Column(DateTime, default=datetime.now)

    paciente_id = Column(Integer, ForeignKey("pacientes.id"), nullable=True)
    status = Column(String, default="Pendente")

    # Arquivos gerados no envio (PNG para visualização e miniatura para listagens)
    arquivo_imagem = Column(String, nullable=True)
    arquivo_miniatura = Column(String, nullable=True)

    paciente = relationship("Paciente", back_populates="exames")


class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    senha = Column(String, nullable=False)
    perfil = Column(String, nullable=False)
    ativo = Column(Boolean, default=True, nullable=False)
