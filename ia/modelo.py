"""
modelo.py

Wrapper de inferência: carrega o modelo treinado (modelo.pth) e expõe
uma função simples para classificar uma nova imagem.

Este é o arquivo que o backend (services/ia.py) vai importar depois,
na Etapa de integração.

IMPORTANTE: o resultado deste modelo é experimental e NÃO é um
diagnóstico médico. Deve sempre ser tratado como apoio à decisão do
profissional de saúde.
"""

import torch
import torch.nn.functional as F
from torchvision import transforms, models
from pathlib import Path
from PIL import Image

CAMINHO_MODELO = Path(__file__).parent / "modelo.pth"

_TRANSFORMACOES = transforms.Compose([
    transforms.Grayscale(num_output_channels=3),
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406],
                          std=[0.229, 0.224, 0.225]),
])


class ModeloMammaia:
    def __init__(self, caminho_modelo: Path = CAMINHO_MODELO):
        checkpoint = torch.load(caminho_modelo, map_location="cpu")
        self.classes = checkpoint["classes"]  # ex: ['normal', 'suspeito']

        self.modelo = models.mobilenet_v2()
        num_features = self.modelo.classifier[1].in_features
        self.modelo.classifier[1] = torch.nn.Linear(num_features, len(self.classes))
        self.modelo.load_state_dict(checkpoint["state_dict"])
        self.modelo.eval()

    def prever(self, caminho_imagem: str) -> dict:
        """
        Recebe o caminho de uma imagem e retorna um resultado no formato:
        {
            "classe": "suspeito",
            "score": 0.82,
            "mensagem": "Área potencialmente suspeita identificada pelo
                         modelo. Necessária avaliação profissional."
        }
        """
        imagem = Image.open(caminho_imagem)
        tensor = _TRANSFORMACOES(imagem).unsqueeze(0)  # adiciona dimensão de batch

        with torch.no_grad():
            saida = self.modelo(tensor)
            probabilidades = F.softmax(saida, dim=1)[0]

        indice_previsto = torch.argmax(probabilidades).item()
        classe_prevista = self.classes[indice_previsto]
        score = probabilidades[indice_previsto].item()

        mensagem = (
            "Área potencialmente suspeita identificada pelo modelo. "
            "Necessária avaliação profissional."
            if classe_prevista == "suspeito"
            else "Nenhuma alteração significativa identificada pelo modelo. "
                 "Resultado experimental — avaliação profissional continua recomendada."
        )

        return {
            "classe": classe_prevista,
            "score": round(score, 4),
            "mensagem": mensagem,
        }


# Uso esperado pelo backend:
#   modelo = ModeloMammaia()
#   resultado = modelo.prever("uploads/exame123.png")
