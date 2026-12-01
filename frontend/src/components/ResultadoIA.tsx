import { AlertTriangle, CircleCheck, Info } from "lucide-react";
import type { Classe } from "../services/api";
import { percentual } from "../utils/formatacao";

interface Props {
  classe: Classe;
  confianca: number;
  probNormal?: number;
  probSuspeito?: number;
  compacto?: boolean;
}

function nivelConfianca(confianca: number) {
  if (confianca >= 80) return { rotulo: "Alta", texto: "O modelo apresentou alta certeza nesta classificação.", classe: "alta" };
  if (confianca >= 65) return { rotulo: "Moderada", texto: "O modelo apresentou certeza moderada. Recomenda-se revisão cuidadosa.", classe: "moderada" };
  return { rotulo: "Baixa", texto: "Resultado próximo do limite entre as classes: considere-o inconclusivo.", classe: "baixa" };
}

/** Apresentação padronizada do resultado retornado pelo modelo MobileNetV2. */
export default function ResultadoIA({ classe, confianca, probNormal, probSuspeito, compacto = false }: Props) {
  const suspeito = classe === "suspeito";
  const nivel = nivelConfianca(confianca);
  const normal = probNormal ?? (suspeito ? 100 - confianca : confianca);
  const susp = probSuspeito ?? (suspeito ? confianca : 100 - confianca);

  return (
    <div className={`ai-result ${compacto ? "compact" : ""}`}>
      <div className={`ai-verdict ${suspeito ? "suspeito" : "normal"}`}>
        <span className="ai-verdict-icon">{suspeito ? <AlertTriangle size={24} /> : <CircleCheck size={24} />}</span>
        <div>
          <small>Classificação do modelo</small>
          <strong>{suspeito ? "Achado suspeito" : "Sem alterações significativas"}</strong>
          <p>
            {suspeito
              ? "Área potencialmente suspeita identificada pelo modelo. Necessária avaliação profissional."
              : "Nenhuma alteração significativa identificada pelo modelo. A avaliação profissional continua recomendada."}
          </p>
        </div>
      </div>

      <div className="ai-confidence">
        <div className="ai-gauge" style={{ ["--valor" as string]: `${confianca}` }} aria-label={`Confiança de ${percentual(confianca)}`}>
          <span>{percentual(confianca)}</span>
        </div>
        <div>
          <small>Confiança do modelo</small>
          <strong className={`confidence-level ${nivel.classe}`}>{nivel.rotulo}</strong>
          <p>{nivel.texto}</p>
        </div>
      </div>

      <div className="ai-probabilities">
        <small>Probabilidade por classe</small>
        <div className="prob-row">
          <span>Normal</span>
          <div className="prob-bar normal"><span style={{ width: `${normal}%` }} /></div>
          <strong>{percentual(normal)}</strong>
        </div>
        <div className="prob-row">
          <span>Suspeito</span>
          <div className="prob-bar suspeito"><span style={{ width: `${susp}%` }} /></div>
          <strong>{percentual(susp)}</strong>
        </div>
      </div>

      {!compacto && (
        <p className="ai-disclaimer">
          <Info size={15} />
          Resultado experimental gerado por IA. Não representa diagnóstico e não substitui a avaliação de um profissional habilitado.
        </p>
      )}
    </div>
  );
}
