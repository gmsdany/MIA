import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { ArrowRight, FileSearch, ImagePlus, Maximize2, RefreshCw, ScanSearch, Trash2, UploadCloud, UserRound } from "lucide-react";
import ResultadoIA from "../components/ResultadoIA";
import ImagemExame from "../components/ImagemExame";
import VisualizadorImagem from "../components/VisualizadorImagem";
import { Alerta, Card, ClassificacaoBadge, EmptyState } from "../components/ui";
import {
  enviarMamografia,
  listarExames,
  listarPacientes,
  mensagemErro,
  type Exame,
  type Paciente,
  type RespostaPredicao,
} from "../services/api";
import type { Navegar } from "../types";
import { formatarDataHora, tamanhoArquivo } from "../utils/formatacao";
import { EXTENSOES_ACEITAS, TAMANHO_MAXIMO_MB, gerarPrevia, liberarPrevia, validarArquivo, type Previa } from "../utils/imagem";

interface Props {
  navegar: Navegar;
  pacienteInicial?: number;
}

type Etapa = "ocioso" | "enviando" | "processando";

export default function Analise({ navegar, pacienteInicial }: Props) {
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [pacienteId, setPacienteId] = useState<string>(pacienteInicial ? String(pacienteInicial) : "");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [previa, setPrevia] = useState<Previa | null>(null);
  const [arrastando, setArrastando] = useState(false);
  const [etapa, setEtapa] = useState<Etapa>("ocioso");
  const [progresso, setProgresso] = useState(0);
  const [erro, setErro] = useState("");
  const [resultado, setResultado] = useState<RespostaPredicao | null>(null);
  const [recentes, setRecentes] = useState<Exame[]>([]);
  const [ampliada, setAmpliada] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const carregarRecentes = () =>
    listarExames().then((lista) => setRecentes(lista.slice(0, 5))).catch(() => undefined);

  useEffect(() => {
    listarPacientes().then(setPacientes).catch((e) => setErro(mensagemErro(e, "Não foi possível carregar os pacientes.")));
    void carregarRecentes();
  }, []);

  useEffect(() => () => liberarPrevia(previa), [previa]);

  async function selecionar(novo: File | undefined | null) {
    if (!novo) return;
    setErro("");
    const invalido = validarArquivo(novo);
    if (invalido) {
      setErro(invalido);
      return;
    }
    try {
      const gerada = await gerarPrevia(novo);
      setArquivo(novo);
      setPrevia(gerada);
      setResultado(null);
    } catch {
      setErro("Não foi possível ler esta imagem. O arquivo pode estar corrompido.");
    }
  }

  function limpar() {
    setArquivo(null);
    setPrevia(null);
    setErro("");
    if (input.current) input.current.value = "";
  }

  async function analisar() {
    if (!arquivo) return;
    setErro("");
    setResultado(null);
    setProgresso(0);
    setEtapa("enviando");
    try {
      const resposta = await enviarMamografia(arquivo, pacienteId ? Number(pacienteId) : null, (p) => {
        setProgresso(p);
        if (p >= 100) setEtapa("processando");
      });
      setResultado(resposta);
      void carregarRecentes();
    } catch (e) {
      setErro(mensagemErro(e, "Não foi possível analisar a imagem. Confira se o backend e o modelo de IA estão em execução."));
    } finally {
      setEtapa("ocioso");
    }
  }

  const ocupado = etapa !== "ocioso";
  const pacienteSelecionado = pacientes.find((p) => String(p.id) === pacienteId);

  const aoSoltar = (e: DragEvent) => {
    e.preventDefault();
    setArrastando(false);
    if (!ocupado) void selecionar(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="page-stack">
      <div className="analysis-grid">
        <Card titulo="1. Selecionar exame" descricao="Escolha a paciente e a imagem de mamografia." className="upload-card">
          <label className="field">
            <span className="field-label"><UserRound size={15} /> Paciente</span>
            <select value={pacienteId} onChange={(e) => setPacienteId(e.target.value)} disabled={ocupado}>
              <option value="">Sem vínculo (vincular depois)</option>
              {pacientes.map((p) => (
                <option key={p.id} value={p.id}>{p.nome} · {p.idade} anos</option>
              ))}
            </select>
            <small className="field-hint">
              {pacientes.length === 0 ? (
                <>Nenhuma paciente cadastrada. <button type="button" className="link-button" onClick={() => navegar({ pagina: "pacientes", novoCadastro: true })}>Cadastrar paciente</button></>
              ) : "O exame ficará registrado no histórico da paciente selecionada."}
            </small>
          </label>

          {!previa ? (
            <label
              className={`dropzone ${arrastando ? "dragging" : ""}`}
              htmlFor="mamografia"
              onDragOver={(e) => { e.preventDefault(); setArrastando(true); }}
              onDragLeave={() => setArrastando(false)}
              onDrop={aoSoltar}
            >
              <span className="dropzone-icon"><UploadCloud size={28} /></span>
              <strong>Arraste a imagem aqui ou clique para selecionar</strong>
              <span>{EXTENSOES_ACEITAS.map((e) => e.slice(1).toUpperCase()).join(", ")} · até {TAMANHO_MAXIMO_MB} MB</span>
            </label>
          ) : (
            <div className={`preview ${ocupado ? "busy" : ""}`}>
              <button type="button" className="preview-image" onClick={() => setAmpliada(true)} disabled={ocupado} aria-label="Ampliar imagem">
                <img src={previa.url} alt="Prévia da mamografia selecionada" />
                {!ocupado && <span className="preview-zoom"><Maximize2 size={15} /> Ampliar</span>}
                {ocupado && (
                  <span className="scan-overlay">
                    <span className="scan-line" />
                    <span className="scan-label">
                      <ScanSearch size={18} />
                      {etapa === "enviando" ? `Enviando imagem… ${progresso}%` : "Analisando com o modelo de IA…"}
                    </span>
                  </span>
                )}
              </button>
              <div className="preview-info">
                <div>
                  <strong title={arquivo?.name}>{arquivo?.name}</strong>
                  <small>{previa.largura} × {previa.altura} px · {arquivo && tamanhoArquivo(arquivo.size)}</small>
                </div>
                <div className="preview-actions">
                  <button type="button" className="button button-ghost" onClick={() => input.current?.click()} disabled={ocupado}><RefreshCw size={15} /> Trocar</button>
                  <button type="button" className="button button-ghost danger" onClick={limpar} disabled={ocupado}><Trash2 size={15} /> Remover</button>
                </div>
              </div>
            </div>
          )}

          <input
            ref={input}
            id="mamografia"
            className="visually-hidden"
            type="file"
            accept=".png,.jpg,.jpeg,.pgm,.bmp,image/png,image/jpeg,image/bmp"
            onChange={(e: ChangeEvent<HTMLInputElement>) => void selecionar(e.target.files?.[0])}
          />

          {erro && <Alerta aoFechar={() => setErro("")}>{erro}</Alerta>}

          <button className="button button-primary button-block" onClick={() => void analisar()} disabled={!arquivo || ocupado || Boolean(resultado)}>
            {ocupado ? <><RefreshCw className="spin" size={17} /> Processando…</>
              : resultado ? <><FileSearch size={17} /> Análise concluída</>
              : <><FileSearch size={17} /> Analisar mamografia</>}
          </button>
        </Card>

        <Card titulo="2. Resultado da análise" descricao="Classificação gerada pelo modelo MobileNetV2." className="result-card">
          {ocupado ? (
            <div className="result-loading">
              <div className="skeleton tall" />
              <div className="skeleton" />
              <div className="skeleton short" />
              <p>{etapa === "enviando" ? "Enviando a imagem ao servidor…" : "O modelo está processando a imagem. Isso leva poucos segundos."}</p>
            </div>
          ) : resultado ? (
            <>
              <ResultadoIA
                classe={resultado.resultado.classe}
                confianca={resultado.resultado.confianca}
                probNormal={resultado.resultado.probabilidades.normal}
                probSuspeito={resultado.resultado.probabilidades.suspeito}
              />
              <dl className="meta-list">
                <div><dt>Exame</dt><dd>#{resultado.exame_id}</dd></div>
                <div><dt>Paciente</dt><dd>{resultado.exame.paciente?.nome ?? "Não vinculado"}</dd></div>
                <div><dt>Arquivo</dt><dd>{resultado.filename}</dd></div>
                <div><dt>Status</dt><dd>Pendente de revisão</dd></div>
              </dl>
              <div className="card-actions">
                <button className="button button-secondary" onClick={limpar}><ImagePlus size={16} /> Nova análise</button>
                <button className="button button-primary" onClick={() => navegar({ pagina: "exames", exameId: resultado.exame_id })}>
                  Abrir exame <ArrowRight size={16} />
                </button>
              </div>
            </>
          ) : (
            <EmptyState
              icone={FileSearch}
              titulo="Nenhuma análise em andamento"
              texto={pacienteSelecionado
                ? `Selecione a imagem de ${pacienteSelecionado.nome} e clique em “Analisar mamografia”.`
                : "Selecione uma imagem e clique em “Analisar mamografia” para ver a classificação aqui."}
            />
          )}
        </Card>
      </div>

      <Card
        titulo="Últimas análises"
        descricao="Exames enviados recentemente"
        semPadding
        acoes={<button className="button button-ghost" onClick={() => navegar("exames")}>Ver histórico completo <ArrowRight size={15} /></button>}
      >
        {recentes.length === 0 ? (
          <EmptyState icone={FileSearch} titulo="Nenhuma análise registrada" />
        ) : (
          <ul className="list">
            {recentes.map((e) => (
              <li key={e.id}>
                <button className="list-row" onClick={() => navegar({ pagina: "exames", exameId: e.id })}>
                  <ImagemExame exameId={e.id} possuiImagem={e.possui_imagem} className="thumb" />
                  <span className="list-main">
                    <strong>{e.paciente?.nome ?? "Sem paciente vinculado"}</strong>
                    <small>Exame #{e.id} · {formatarDataHora(e.data_criacao)}</small>
                  </span>
                  <ClassificacaoBadge classe={e.resultado_classe} confianca={e.confianca} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {ampliada && previa && (
        <VisualizadorImagem url={previa.url} titulo={arquivo?.name ?? "Mamografia"} subtitulo="Prévia antes do envio" aoFechar={() => setAmpliada(false)} />
      )}
    </div>
  );
}
