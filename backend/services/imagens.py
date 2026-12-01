"""
Validação e armazenamento das imagens de mamografia enviadas.

Cada envio gera dois arquivos PNG em backend/uploads/:
  - <id>.png        imagem em tamanho original, para o visualizador
  - <id>_thumb.png  miniatura para as listagens
O formato PNG permite exibir no navegador mesmo quando o original é .pgm.
"""

import io
import os
import uuid
from pathlib import Path

from PIL import Image, UnidentifiedImageError

UPLOADS_DIR = Path(
    os.getenv("MIA_UPLOADS_DIR", Path(__file__).resolve().parent.parent / "uploads")
)
EXTENSOES_PERMITIDAS = (".png", ".jpg", ".jpeg", ".pgm", ".bmp")
TAMANHO_MAXIMO_MB = 20
TAMANHO_MINIATURA = (320, 320)


class ImagemInvalida(ValueError):
    """Erro de validação com mensagem pronta para o usuário."""


def validar_imagem(nome_arquivo: str | None, conteudo: bytes) -> Image.Image:
    if not nome_arquivo or not nome_arquivo.lower().endswith(EXTENSOES_PERMITIDAS):
        raise ImagemInvalida(
            "Formato de arquivo inválido. Envie uma imagem PNG, JPG, JPEG, PGM ou BMP."
        )
    if not conteudo:
        raise ImagemInvalida("O arquivo enviado está vazio.")
    if len(conteudo) > TAMANHO_MAXIMO_MB * 1024 * 1024:
        raise ImagemInvalida(f"A imagem excede o limite de {TAMANHO_MAXIMO_MB} MB.")
    try:
        with Image.open(io.BytesIO(conteudo)) as teste:
            teste.verify()
        imagem = Image.open(io.BytesIO(conteudo))
        imagem.load()
    except (UnidentifiedImageError, OSError, SyntaxError):
        raise ImagemInvalida(
            "Não foi possível ler a imagem. O arquivo pode estar corrompido ou não ser uma imagem válida."
        )
    if min(imagem.size) < 32:
        raise ImagemInvalida("A imagem é pequena demais para ser analisada.")
    return imagem


def salvar_imagem(imagem: Image.Image) -> tuple[str, str]:
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    identificador = uuid.uuid4().hex
    nome_original = f"{identificador}.png"
    nome_miniatura = f"{identificador}_thumb.png"

    # Mamografias são em escala de cinza: salva em "L" (8 bits) para manter o arquivo leve.
    convertida = imagem.convert("L")
    convertida.save(UPLOADS_DIR / nome_original, optimize=True)

    miniatura = convertida.copy()
    miniatura.thumbnail(TAMANHO_MINIATURA)
    miniatura.save(UPLOADS_DIR / nome_miniatura, optimize=True)

    return nome_original, nome_miniatura


def caminho_seguro(nome: str | None) -> Path | None:
    """Resolve um arquivo dentro de uploads/, recusando caminhos fora da pasta."""
    if not nome:
        return None
    caminho = (UPLOADS_DIR / nome).resolve()
    if caminho.parent != UPLOADS_DIR.resolve() or not caminho.exists():
        return None
    return caminho
