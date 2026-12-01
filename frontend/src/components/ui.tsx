import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, LoaderCircle, type LucideIcon } from "lucide-react";
import type { Classe, StatusExame } from "../services/api";
import { iniciais, percentual } from "../utils/formatacao";

export function PageHeader({ titulo, descricao, acoes }: { titulo: string; descricao?: string; acoes?: ReactNode }) {
  return (
    <div className="page-header">
      <div>
        <h2>{titulo}</h2>
        {descricao && <p>{descricao}</p>}
      </div>
      {acoes && <div className="page-header-actions">{acoes}</div>}
    </div>
  );
}

export function StatCard({
  icone: Icone, rotulo, valor, detalhe, cor = "rose", aoClicar,
}: {
  icone: LucideIcon; rotulo: string; valor: ReactNode; detalhe?: string;
  cor?: "rose" | "purple" | "blue" | "green" | "amber"; aoClicar?: () => void;
}) {
  const conteudo = (
    <>
      <span className={`stat-icon ${cor}`}><Icone size={20} /></span>
      <div>
        <strong className="stat-value">{valor}</strong>
        <span className="stat-label">{rotulo}</span>
        {detalhe && <small>{detalhe}</small>}
      </div>
    </>
  );
  return aoClicar ? (
    <button type="button" className="stat-card clickable" onClick={aoClicar}>{conteudo}</button>
  ) : (
    <article className="stat-card">{conteudo}</article>
  );
}

export function Card({ titulo, descricao, acoes, children, className = "", semPadding = false }: {
  titulo?: string; descricao?: string; acoes?: ReactNode; children: ReactNode; className?: string; semPadding?: boolean;
}) {
  return (
    <section className={`card ${className}`}>
      {(titulo || acoes) && (
        <header className="card-header">
          <div>
            {titulo && <h3>{titulo}</h3>}
            {descricao && <p>{descricao}</p>}
          </div>
          {acoes}
        </header>
      )}
      <div className={semPadding ? "" : "card-body"}>{children}</div>
    </section>
  );
}

export function EmptyState({ icone: Icone, titulo, texto, acao }: {
  icone: LucideIcon; titulo: string; texto?: string; acao?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><Icone size={26} /></span>
      <strong>{titulo}</strong>
      {texto && <p>{texto}</p>}
      {acao}
    </div>
  );
}

export function Loading({ texto = "Carregando..." }: { texto?: string }) {
  return (
    <div className="loading-state" role="status">
      <LoaderCircle className="spin" size={22} />
      <span>{texto}</span>
    </div>
  );
}

export function Alerta({ tipo = "erro", children, aoFechar }: {
  tipo?: "erro" | "sucesso" | "aviso"; children: ReactNode; aoFechar?: () => void;
}) {
  const Icone = tipo === "sucesso" ? CheckCircle2 : AlertCircle;
  return (
    <div className={`alert alert-${tipo}`} role={tipo === "erro" ? "alert" : "status"}>
      <Icone size={18} />
      <div>{children}</div>
      {aoFechar && <button type="button" className="alert-close" onClick={aoFechar} aria-label="Fechar aviso">×</button>}
    </div>
  );
}

export function StatusBadge({ status }: { status: StatusExame | string }) {
  const classe = status === "Pendente" ? "amber" : status === "Confirmado" ? "blue" : "green";
  return <span className={`badge badge-${classe}`}><span className="badge-dot" />{status}</span>;
}

export function ClassificacaoBadge({ classe, confianca }: { classe?: Classe; confianca?: number }) {
  if (!classe) return <span className="badge badge-neutral">—</span>;
  return (
    <span className={`badge ${classe === "suspeito" ? "badge-red" : "badge-green"}`}>
      {classe === "suspeito" ? "Suspeito" : "Normal"}
      {confianca !== undefined && <span className="badge-extra">{percentual(confianca, 0)}</span>}
    </span>
  );
}

export function Avatar({ nome, pequeno = false }: { nome: string; pequeno?: boolean }) {
  return <span className={`avatar ${pequeno ? "small" : ""}`}>{iniciais(nome)}</span>;
}

export function Modal({ titulo, descricao, children, aoFechar, largura = 520 }: {
  titulo: string; descricao?: string; children: ReactNode; aoFechar: () => void; largura?: number;
}) {
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && aoFechar()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={titulo} style={{ maxWidth: largura }}>
        <header className="modal-header">
          <div>
            <h3>{titulo}</h3>
            {descricao && <p>{descricao}</p>}
          </div>
          <button type="button" className="icon-button" onClick={aoFechar} aria-label="Fechar">×</button>
        </header>
        {children}
      </div>
    </div>
  );
}
