"""
treinamento.py

Fine-tuning de uma MobileNetV2 pré-treinada (ImageNet) para classificar
mamografias em 'normal' ou 'suspeito'.

Estratégia (importante rodando em CPU, sem GPU):
  - Usamos uma rede JÁ treinada (MobileNetV2), então ela já sabe reconhecer
    formas, bordas e texturas em geral.
  - Congelamos (freeze) quase todas as camadas — elas não são retreinadas.
  - Só treinamos a última camada (o "classificador"), que aprende a mapear
    o que a rede já sabe enxergar para as nossas 2 classes.
  - Isso reduz o tempo de treino de horas/dias para minutos em CPU.

Antes de rodar este script, execute preparar_dataset.py.
"""

import torch
import torch.nn as nn
from torch.utils.data import DataLoader, random_split
from torchvision import datasets, transforms, models
from pathlib import Path

DATASET_DIR = Path(__file__).parent / "dataset_organizado"
MODELO_SAIDA = Path(__file__).parent / "modelo.pth"

# Hiperparâmetros — valores conservadores para treino rápido em CPU
TAMANHO_IMAGEM = 224       # padrão esperado pela MobileNetV2
BATCH_SIZE = 8             # pequeno de propósito, pois é CPU
EPOCAS = 8
TAXA_APRENDIZADO = 1e-3


def montar_transformacoes():
    """
    Prepara as imagens no formato que a MobileNetV2 espera:
    RGB (mesmo sendo raio-x em escala de cinza, a rede espera 3 canais),
    224x224, e normalizadas com as médias/desvios usados no treino original.
    """
    return transforms.Compose([
        transforms.Grayscale(num_output_channels=3),
        transforms.Resize((TAMANHO_IMAGEM, TAMANHO_IMAGEM)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406],
                              std=[0.229, 0.224, 0.225]),
    ])


def montar_modelo():
    modelo = models.mobilenet_v2(weights=models.MobileNet_V2_Weights.IMAGENET1K_V1)

    # Congela todas as camadas convolucionais (não serão retreinadas)
    for parametro in modelo.parameters():
        parametro.requires_grad = False

    # Substitui a última camada por uma nova, com saída para 2 classes
    # (normal / suspeito). Só essa camada nova será treinada.
    num_features = modelo.classifier[1].in_features
    modelo.classifier[1] = nn.Linear(num_features, 2)

    return modelo


def treinar():
    if not DATASET_DIR.exists():
        raise FileNotFoundError(
            f"'{DATASET_DIR}' não encontrado. Rode preparar_dataset.py primeiro."
        )

    transformacoes = montar_transformacoes()
    dataset_completo = datasets.ImageFolder(DATASET_DIR, transform=transformacoes)

    print(f"Classes detectadas: {dataset_completo.classes}")
    # Ex: ['normal', 'suspeito'] -> índice 0 = normal, índice 1 = suspeito

    # Separa 80% para treino, 20% para validação
    tamanho_treino = int(0.8 * len(dataset_completo))
    tamanho_val = len(dataset_completo) - tamanho_treino
    treino_ds, val_ds = random_split(dataset_completo, [tamanho_treino, tamanho_val])

    treino_loader = DataLoader(treino_ds, batch_size=BATCH_SIZE, shuffle=True)
    val_loader = DataLoader(val_ds, batch_size=BATCH_SIZE, shuffle=False)

    modelo = montar_modelo()
    criterio = nn.CrossEntropyLoss()
    otimizador = torch.optim.Adam(modelo.classifier[1].parameters(), lr=TAXA_APRENDIZADO)

    for epoca in range(EPOCAS):
        modelo.train()
        perda_total = 0.0

        for imagens, rotulos in treino_loader:
            otimizador.zero_grad()
            saidas = modelo(imagens)
            perda = criterio(saidas, rotulos)
            perda.backward()
            otimizador.step()
            perda_total += perda.item()

        # Validação
        modelo.eval()
        acertos, total = 0, 0
        with torch.no_grad():
            for imagens, rotulos in val_loader:
                saidas = modelo(imagens)
                previsoes = torch.argmax(saidas, dim=1)
                acertos += (previsoes == rotulos).sum().item()
                total += rotulos.size(0)

        acuracia = 100 * acertos / total if total > 0 else 0
        print(f"Época {epoca+1}/{EPOCAS} — perda: {perda_total:.4f} — "
              f"acurácia validação: {acuracia:.1f}%")

    torch.save({
        "state_dict": modelo.state_dict(),
        "classes": dataset_completo.classes,
    }, MODELO_SAIDA)
    print(f"\nModelo salvo em: {MODELO_SAIDA}")


if __name__ == "__main__":
    treinar()
