import { useEffect, useRef, useState, type PointerEvent, type WheelEvent } from "react";
import { Contrast, Maximize, Minus, Plus, RotateCcw, Sun, X } from "lucide-react";

interface Props {
  url: string;
  titulo: string;
  subtitulo?: string;
  aoFechar: () => void;
}

const ZOOM_MIN = 0.5;
const ZOOM_MAX = 6;

/** Visualizador em tela cheia com zoom, deslocamento, brilho, contraste e inversão. */
export default function VisualizadorImagem({ url, titulo, subtitulo, aoFechar }: Props) {
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [brilho, setBrilho] = useState(100);
  const [contraste, setContraste] = useState(100);
  const [invertido, setInvertido] = useState(false);
  const arraste = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") aoFechar();
      if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(ZOOM_MAX, z * 1.25));
      if (e.key === "-") setZoom((z) => Math.max(ZOOM_MIN, z / 1.25));
    };
    window.addEventListener("keydown", tecla);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", tecla);
      document.body.style.overflow = overflow;
    };
  }, [aoFechar]);

  const restaurar = () => {
    setZoom(1);
    setPos({ x: 0, y: 0 });
    setBrilho(100);
    setContraste(100);
    setInvertido(false);
  };

  const aoRolar = (e: WheelEvent) => {
    setZoom((z) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z * (e.deltaY < 0 ? 1.12 : 1 / 1.12))));
  };

  const iniciar = (e: PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    arraste.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
  };
  const mover = (e: PointerEvent) => {
    if (arraste.current) setPos({ x: e.clientX - arraste.current.x, y: e.clientY - arraste.current.y });
  };
  const soltar = () => {
    arraste.current = null;
  };

  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={`Visualizador: ${titulo}`}>
      <header className="viewer-bar">
        <div className="viewer-title">
          <strong>{titulo}</strong>
          {subtitulo && <small>{subtitulo}</small>}
        </div>
        <div className="viewer-tools">
          <button type="button" onClick={() => setZoom((z) => Math.max(ZOOM_MIN, z / 1.25))} aria-label="Diminuir zoom"><Minus size={17} /></button>
          <span className="viewer-zoom">{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => setZoom((z) => Math.min(ZOOM_MAX, z * 1.25))} aria-label="Aumentar zoom"><Plus size={17} /></button>
          <button type="button" onClick={() => { setZoom(1); setPos({ x: 0, y: 0 }); }} aria-label="Ajustar à tela"><Maximize size={16} /></button>
          <span className="viewer-sep" />
          <label className="viewer-slider" title="Brilho">
            <Sun size={16} />
            <input type="range" min={40} max={200} value={brilho} onChange={(e) => setBrilho(Number(e.target.value))} aria-label="Brilho" />
          </label>
          <label className="viewer-slider" title="Contraste">
            <Contrast size={16} />
            <input type="range" min={40} max={250} value={contraste} onChange={(e) => setContraste(Number(e.target.value))} aria-label="Contraste" />
          </label>
          <button type="button" className={invertido ? "active" : ""} onClick={() => setInvertido((v) => !v)} aria-pressed={invertido}>Inverter</button>
          <button type="button" onClick={restaurar} aria-label="Restaurar ajustes"><RotateCcw size={16} /></button>
          <span className="viewer-sep" />
          <button type="button" onClick={aoFechar} aria-label="Fechar visualizador"><X size={18} /></button>
        </div>
      </header>
      <div
        className="viewer-stage"
        onWheel={aoRolar}
        onPointerDown={iniciar}
        onPointerMove={mover}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        onDoubleClick={() => setZoom((z) => (z > 1 ? 1 : 2))}
      >
        <img
          src={url}
          alt={titulo}
          draggable={false}
          style={{
            transform: `translate(${pos.x}px, ${pos.y}px) scale(${zoom})`,
            filter: `brightness(${brilho}%) contrast(${contraste}%) ${invertido ? "invert(1)" : ""}`,
          }}
        />
      </div>
      <footer className="viewer-hint">Role para aproximar · arraste para mover · duplo clique alterna o zoom · Esc fecha</footer>
    </div>
  );
}
