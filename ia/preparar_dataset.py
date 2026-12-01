"""
preparar_dataset.py

Organiza o dataset Mini-MIAS (imagens .pgm + Info.txt) em duas pastas:
  dataset_organizado/normal/
  dataset_organizado/suspeito/

Isso é necessário porque o Mini-MIAS não vem pré-organizado por classe —
vem como uma lista de imagens soltas e um arquivo de texto (Info.txt)
que diz o que cada imagem contém.

COMO OBTER O DATASET:
1. Baixe em: http://peipa.essex.ac.uk/pix/mias/  (arquivos .pgm)
   e o Info.txt em: http://peipa.essex.ac.uk/info/mias.html
2. Coloque tudo (imagens .pgm + Info.txt) numa pasta chamada `mias_raw/`
   na raiz de `ia/`.

Formato de cada linha do Info.txt (exemplo):
  mdb001 G CIRC B 535 425 197
  mdb002 G NORM
  campos: [nome_arquivo] [tipo_tecido] [classe_anomalia] [severidade] [x] [y] [raio]

  classe_anomalia:
    NORM = normal (sem alteração)
    qualquer outra coisa (CALC, CIRC, SPIC, MISC, ARCH, ASYM) = suspeito
"""

import os
import shutil
from pathlib import Path
from PIL import Image

RAW_DIR = Path(__file__).parent / "mias_raw"
OUT_DIR = Path(__file__).parent / "dataset_organizado"
INFO_FILE = RAW_DIR / "Info.txt"


def ler_classificacoes(info_path: Path) -> dict:
    """Lê o Info.txt e retorna {nome_arquivo: 'normal' | 'suspeito'}"""
    classificacoes = {}
    with open(info_path, "r") as f:
        for linha in f:
            partes = linha.strip().split()
            if not partes:
                continue
            nome_arquivo = partes[0]
            classe_anomalia = partes[2] if len(partes) > 2 else "NORM"
            classificacoes[nome_arquivo] = "normal" if classe_anomalia == "NORM" else "suspeito"
    return classificacoes


def organizar_dataset():
    if not RAW_DIR.exists():
        raise FileNotFoundError(
            f"Pasta '{RAW_DIR}' não encontrada. "
            "Baixe o Mini-MIAS e coloque os arquivos .pgm + Info.txt nela."
        )

    classificacoes = ler_classificacoes(INFO_FILE)

    (OUT_DIR / "normal").mkdir(parents=True, exist_ok=True)
    (OUT_DIR / "suspeito").mkdir(parents=True, exist_ok=True)

    contagem = {"normal": 0, "suspeito": 0}

    for nome_arquivo, classe in classificacoes.items():
        origem = RAW_DIR / f"{nome_arquivo}.pgm"
        if not origem.exists():
            continue  # imagem citada no Info.txt mas não presente na pasta

        # Converte .pgm -> .png (mais fácil de usar com bibliotecas de imagem)
        destino = OUT_DIR / classe / f"{nome_arquivo}.png"
        with Image.open(origem) as img:
            img.convert("L").save(destino)  # "L" = escala de cinza

        contagem[classe] += 1

    print(f"Dataset organizado em: {OUT_DIR}")
    print(f"  Imagens normais:  {contagem['normal']}")
    print(f"  Imagens suspeitas: {contagem['suspeito']}")


if __name__ == "__main__":
    organizar_dataset()
