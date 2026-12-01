import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronRight, ClipboardList, FileSearch, Maximize2, Search, UserRound } from "lucide-react";
import ImagemExame from "../components/ImagemExame";
import { urlImagemExame } from "../services/imagensExame";
import ResultadoIA from "../components/ResultadoIA";
import VisualizadorImagem from "../components/VisualizadorImagem";
import { Alerta, Card, ClassificacaoBadge, EmptyState, Loading, StatusBadge } from "../components/ui";
import {
  STATUS_EXAME,
  atualizarStatusExame,
  buscarExame,
  listarExames,
  listarPacientes,
  mensagemErro,
  vincularPaciente,
  type Exame,
  type Paciente,
  type StatusExame,
} from "../services/api";
import type { Navegar, Perfil } from "../types";
import { formatarData, formatarDataHora } from "../utils/formatacao";

interface Props {
  perfil: Perfil;
  navegar: Navegar;
  exameInicial?: number;
}

export default function Exames({ perfil, navegar, exameInicial }: Props) {
  const clinico = perfil === "medico";
  const [exames, setExames] = useState<Exame[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState<StatusExame | "Todos">("Todos");
  const [filtroClasse, setFiltroClasse] = useState<"todas" | "normal" | "suspeito">("todas");
  const [selecionadoId, setSelecionadoId] = useState<number | null>(exameInicial ?? null);

  const carregar = async () => {
    try {
      setExames(await listarExames());
      setErro("");
    } catch (e) {
      setErro(mensagemErro(e, "Não foi possível carregar os exames."));
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    void carregar();
  }, []);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return exames.filter((e) => {
      if (filtroStatus !== "Todos" && e.status !== filtroStatus) return false;
      if (clinico && filtroClasse !== "todas" && e.resultado_classe !== filtroClasse) return false;
      if (!termo) return true;
      return [e.paciente?.nome, e.nome_arquivo, `#${e.id}`].some((v) => v?.toLowerCase().includes(termo));
    });
  }, [exames, busca, filtroStatus, filtroClasse, clinico]);

  const contagem = (s: StatusExame) => exames.filter((e) => e.status === s).length;

  if (selecionadoId !== null && clinico) {
    return (
      <DetalheExame
        exameId={selecionadoId}
        aoVoltar={() => { setSelecionadoId(null); void carregar(); }}
        navegar={navegar}
      />
    );
  }

  return (
    <div className="page-stack">
      {!clinico && (
        <Alerta tipo="aviso">
          Os resultados clínicos e as imagens dos exames são visíveis apenas para o perfil médico.
        </Alerta>
      )}

      <div className="toolbar">
        <div className="search-input">
          <Search size={16} />
          <input
            placeholder={clinico ? "Buscar por paciente, arquivo ou nº do exame" : "Buscar por paciente ou nº do exame"}
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            aria-label="Buscar exames"
          />
        </div>
        <div className="segmented" role="tablist" aria-label="Filtrar por status">
          {(["Todos", ...STATUS_EXAME] as const).map((s) => (
            <button key={s} role="tab" aria-selected={filtroStatus === s} className={filtroStatus === s ? "active" : ""} onClick={() => setFiltroStatus(s)}>
              {s}
              <span className="count">{s === "Todos" ? exames.length : contagem(s)}</span>
            </button>
          ))}
        </div>
        {clinico && (
          <select className="select-compact" value={filtroClasse} onChange={(e) => setFiltroClasse(e.target.value as typeof filtroClasse)} aria-label="Filtrar por classificação">
            <option value="todas">Todas as classificações</option>
            <option value="suspeito">Somente suspeitos</option>
            <option value="normal">Somente normais</option>
          </select>
        )}
      </div>

      {erro && <Alerta>{erro}</Alerta>}

      <Card semPadding>
        {carregando ? (
          <Loading texto="Carregando exames..." />
        ) : filtrados.length === 0 ? (
          <EmptyState
            icone={ClipboardList}
            titulo={exames.length === 0 ? "Nenhum exame registrado" : "Nenhum exame encontrado"}
            texto={exames.length === 0
              ? clinico ? "Envie a primeira mamografia para começar o histórico." : "Os exames enviados pela equipe médica aparecerão aqui."
              : "Ajuste a busca ou os filtros para ver outros exames."}
            acao={exames.length === 0 && clinico
              ? <button className="button button-primary" onClick={() => navegar("analise")}><FileSearch size={16} /> Nova análise</button>
              : undefined}
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  {clinico && <th className="col-thumb">Imagem</th>}
                  <th>Exame</th>
                  <th>Paciente</th>
                  <th>Data</th>
                  {clinico && <th>Classificação IA</th>}
                  <th>Status</th>
                  {clinico && <th aria-label="Abrir" />}
                </tr>
              </thead>
              <tbody>
                {filtrados.map((e) => (
                  <tr key={e.id} className={clinico ? "clickable" : ""} onClick={clinico ? () => setSelecionadoId(e.id) : undefined}>
                    {clinico && (
                      <td className="col-thumb"><ImagemExame exameId={e.id} possuiImagem={e.possui_imagem} className="thumb" /></td>
                    )}
                    <td>
                      <strong className="cell-title">Mamografia #{e.id}</strong>
                      {clinico && <small className="cell-sub">{e.nome_arquivo}</small>}
                    </td>
                    <td>{e.paciente?.nome ?? <span className="text-muted">Não vinculado</span>}</td>
                    <td>{formatarData(e.data_criacao)}</td>
                    {clinico && <td><ClassificacaoBadge classe={e.resultado_classe} confianca={e.confianca} /></td>}
                    <td><StatusBadge status={e.status} /></td>
                    {clinico && (
                      <td className="col-action">
                        <button className="icon-button" aria-label={`Abrir exame #${e.id}`} onClick={(ev) => { ev.stopPropagation(); setSelecionadoId(e.id); }}>
                          <ChevronRight size={17} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------
function DetalheExame({ exameId, aoVoltar, navegar }: { exameId: number; aoVoltar: () => void; navegar: Navegar }) {
  const [exame, setExame] = useState<Exame | null>(null);
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [visualizador, setVisualizador] = useState<string | null>(null);

  useEffect(() => {
    buscarExame(exameId).then(setExame).catch((e) => setErro(mensagemErro(e, "Não foi possível carregar o exame.")));
    listarPacientes().then(setPacientes).catch(() => undefined);
  }, [exameId]);

  const abrirVisualizador = async () => {
    try {
      setVisualizador(await urlImagemExame(exameId, "original"));
    } catch {
      setErro("Não foi possível abrir a imagem deste exame.");
    }
  };

  const executar = async (acao: () => Promise<Exame>, mensagem: string) => {
    setSalvando(true);
    setErro("");
    setSucesso("");
    try {
      setExame(await acao());
      setSucesso(mensagem);
    } catch (e) {
      setErro(mensagemErro(e, "Não foi possível salvar a alteração."));
    } finally {
      setSalvando(false);
    }
  };

  if (!exame) {
    return (
      <div className="page-stack">
        <button className="back-link" onClick={aoVoltar}><ArrowLeft size={16} /> Voltar para exames</button>
        {erro ? <Alerta>{erro}</Alerta> : <Loading texto="Carregando exame..." />}
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="detail-header">
        <button className="back-link" onClick={aoVoltar}><ArrowLeft size={16} /> Voltar para exames</button>
        <div className="detail-title">
          <div>
            <h2>Mamografia #{exame.id}</h2>
            <p>{exame.paciente?.nome ?? "Sem paciente vinculado"} · {formatarDataHora(exame.data_criacao)}</p>
          </div>
          <StatusBadge status={exame.status} />
        </div>
      </div>

      {erro && <Alerta aoFechar={() => setErro("")}>{erro}</Alerta>}
      {sucesso && <Alerta tipo="sucesso" aoFechar={() => setSucesso("")}>{sucesso}</Alerta>}

      <div className="exam-detail-grid">
        <Card titulo="Imagem do exame" descricao={exame.nome_arquivo} className="image-card">
          {exame.possui_imagem ? (
            <button type="button" className="image-frame" onClick={() => void abrirVisualizador()} aria-label="Abrir visualizador">
              <ImagemExame exameId={exame.id} tamanho="original" className="full" />
              <span className="preview-zoom"><Maximize2 size={15} /> Abrir visualizador</span>
            </button>
          ) : (
            <div className="image-frame empty">
              <ImagemExame exameId={exame.id} possuiImagem={false} tamanho="original" className="full" />
              <p>Este exame foi registrado antes do armazenamento de imagens.</p>
            </div>
          )}
        </Card>

        <div className="page-stack">
          <Card titulo="Resultado da IA">
            {exame.resultado_classe && exame.confianca !== undefined ? (
              <ResultadoIA classe={exame.resultado_classe} confianca={exame.confianca} probNormal={exame.prob_normal} probSuspeito={exame.prob_suspeito} />
            ) : (
              <EmptyState icone={FileSearch} titulo="Sem resultado registrado" />
            )}
          </Card>

          <Card titulo="Revisão médica" descricao="Atualize o vínculo e a situação do exame.">
            <label className="field">
              <span className="field-label"><UserRound size={15} /> Paciente</span>
              <div className="inline-field">
                <select
                  value={exame.paciente_id ?? ""}
                  disabled={salvando}
                  onChange={(e) => {
                    const valor = e.target.value ? Number(e.target.value) : null;
                    void executar(() => vincularPaciente(exame.id, valor), valor ? "Exame vinculado à paciente." : "Vínculo removido.");
                  }}
                >
                  <option value="">Sem vínculo</option>
                  {pacientes.map((p) => <option key={p.id} value={p.id}>{p.nome} · {p.idade} anos</option>)}
                </select>
                {exame.paciente_id && (
                  <button className="button button-ghost" onClick={() => navegar({ pagina: "pacientes", pacienteId: exame.paciente_id ?? undefined })}>
                    Ver paciente
                  </button>
                )}
              </div>
            </label>

            <div className="field">
              <span className="field-label">Situação do exame</span>
              <div className="segmented full" role="radiogroup" aria-label="Situação do exame">
                {STATUS_EXAME.map((s) => (
                  <button
                    key={s}
                    role="radio"
                    aria-checked={exame.status === s}
                    className={exame.status === s ? "active" : ""}
                    disabled={salvando}
                    onClick={() => exame.status !== s && void executar(() => atualizarStatusExame(exame.id, s), `Status atualizado para “${s}”.`)}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <small className="field-hint">Pendente: aguardando revisão · Confirmado: resultado revisado · Concluído: acompanhamento finalizado.</small>
            </div>
          </Card>
        </div>
      </div>

      {visualizador && (
        <VisualizadorImagem
          url={visualizador}
          titulo={`Mamografia #${exame.id}`}
          subtitulo={`${exame.paciente?.nome ?? "Sem paciente vinculado"} · ${exame.nome_arquivo ?? ""}`}
          aoFechar={() => setVisualizador(null)}
        />
      )}
    </div>
  );
}
