import io
from pathlib import Path

import torch
from PIL import Image
from torchvision import transforms

MODEL_PATH = Path(__file__).resolve().parent.parent.parent / "ia" / "modelo.pth"


class IAService:
    def __init__(self):
        self.device = torch.device("cpu")
        self.classes = ["normal", "suspeito"]
        # Mesmo pré-processamento usado no treinamento (ia/treinamento.py)
        self.transform = transforms.Compose([
            transforms.Grayscale(num_output_channels=3),
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
        ])
        self.model = None
        self._load_model()

    @property
    def disponivel(self) -> bool:
        return self.model is not None

    def _load_model(self):
        if not MODEL_PATH.exists():
            print(f"Aviso: modelo.pth não encontrado em {MODEL_PATH}")
            return

        from torchvision.models import mobilenet_v2

        checkpoint = torch.load(MODEL_PATH, map_location=self.device)
        if isinstance(checkpoint, dict) and "state_dict" in checkpoint:
            state_dict = checkpoint["state_dict"]
            self.classes = list(checkpoint.get("classes", self.classes))
        else:
            state_dict = checkpoint

        model = mobilenet_v2(weights=None)
        model.classifier[1] = torch.nn.Linear(model.last_channel, len(self.classes))
        model.load_state_dict(state_dict)
        model.to(self.device)
        model.eval()
        self.model = model
        print(f"Modelo IA carregado com sucesso de: {MODEL_PATH}")

    def predict_image(self, image: Image.Image) -> dict:
        if self.model is None:
            raise RuntimeError("Modelo de IA não foi carregado.")

        tensor = self.transform(image.convert("L")).unsqueeze(0).to(self.device)

        with torch.no_grad():
            outputs = self.model(tensor)
            probabilities = torch.nn.functional.softmax(outputs[0], dim=0)
            confidence, predicted_idx = torch.max(probabilities, 0)

        return {
            "classe": self.classes[predicted_idx.item()],
            "confianca": round(float(confidence) * 100, 2),
            "probabilidades": {
                self.classes[i]: round(float(probabilities[i]) * 100, 2)
                for i in range(len(self.classes))
            },
        }

    def predict(self, image_bytes: bytes) -> dict:
        return self.predict_image(Image.open(io.BytesIO(image_bytes)))


ia_service = IAService()
