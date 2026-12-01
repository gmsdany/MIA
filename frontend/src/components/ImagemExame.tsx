import { useEffect, useState } from "react";
import { ImageOff, LoaderCircle } from "lucide-react";
import { urlImagemExame } from "../services/imagensExame";

interface Props {
  exameId: number;
  possuiImagem?: boolean;
  tamanho?: "original" | "miniatura";
  className?: string;
  alt?: string;
}

export default function ImagemExame({ exameId, possuiImagem = true, tamanho = "miniatura", className = "", alt }: Props) {
  const [url, setUrl] = useState<string | null>(null);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    if (!possuiImagem) return;
    let ativo = true;
    urlImagemExame(exameId, tamanho)
      .then((u) => ativo && setUrl(u))
      .catch(() => ativo && setFalhou(true));
    return () => {
      ativo = false;
    };
  }, [exameId, tamanho, possuiImagem]);

  if (!possuiImagem || falhou) {
    return (
      <span className={`exam-image placeholder ${className}`} title="Imagem não disponível para este exame">
        <ImageOff size={tamanho === "miniatura" ? 18 : 32} />
        {tamanho === "original" && <small>Imagem não disponível</small>}
      </span>
    );
  }
  if (!url) {
    return (
      <span className={`exam-image placeholder ${className}`}>
        <LoaderCircle className="spin" size={18} />
      </span>
    );
  }
  return <img className={`exam-image ${className}`} src={url} alt={alt ?? `Mamografia do exame #${exameId}`} draggable={false} />;
}
