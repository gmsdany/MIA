import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowLeft, ChevronRight, ClipboardList, FileSearch, Mail, Phone, Plus, Search, Users } from "lucide-react";
import ImagemExame from "../components/ImagemExame";
import { Alerta, Avatar, Card, ClassificacaoBadge, EmptyState, Loading, Modal, StatusBadge } from "../components/ui";
import { cadastrarPaciente, listarExames, listarPacientes, mensagemErro, type Exame, type Paciente } from "../services/api";
import type { Navegar, Perfil } from "../types";
import { formatarData, formatarDataHora, mascaraTelefone } from "../utils/formatacao";

interface Props {
  perfil: Perfil;
  navegar: Navegar;
  pacienteInicial?: number;
  abrirCadastro?: boolean;
}

function situacao(exames: Exame[]): { texto: string; cor: string } {
  if (!exames.length) return { texto: "Sem exames", cor: "neutral" };
  if (exames.some((e) => e.status === "Pendente")) return { texto: "Aguardando revisão", cor: "amber" };
  return { texto: "Em acompanhamento", cor: "green" };
}

export default function Pacientes({ perfil, navegar, pacienteInicial, abrirCadastro }: Props) {
  const clinico = perfil === "medico";
  const podeCadastrar = perfil !== "administrador";
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [exames, setExames] = useState<Exame[]>([]);
  const [busca, setBusca] = useState("");
  const [selecionadoId, setSelecionadoId] = useState<number | null>(pacienteInicial ?? null);
  const [cadastro, setCadastro] = useState(Boolean(abrirCadastro && podeCadastrar));
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [carregando, setCarregando] = useState(true);

  const carregar = async () => {
    try {
      const [p, e] = await Promise.all([listarPacientes(), listarExames()]);
      setPacientes(p);
      setExames(e);
    } catch (e) {
      setErro(mensagemErro(e, "Não foi possível carregar os pacientes."));
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    void carregar();
  }, []);

  const examesPor = useMemo(() => {
    const mapa = new Map<number, Exame[]>();
    for (const e of exames) {
      if (!e.paciente_id) continue;
      mapa.set(e.paciente_id, [...(mapa.get(e.paciente_id) ?? []), e]);
    }
    return mapa;
  }, [exames]);

  const filtrados = pacientes.filter((p) => {
    const termo = busca.trim().toLowerCase();
    return !termo || p.nome.toLowerCase().includes(termo) || p.telefone.includes(termo) || p.email?.toLowerCase().includes(termo);
  });

  const selecionado = pacientes.find((p) => p.id === selecionadoId);

  if (carregando) return <Loading texto="Carregando pacientes..." />;

  if (selecionado) {
    const lista = examesPor.get(selecionado.id) ?? [];
    const sit = situacao(lista);
    return (
      <div className="page-stack">
        <button className="back-link" onClick={() => setSelecionadoId(null)}><ArrowLeft size={16} /> Voltar para pacientes</button>

        <section className="card patient-hero">
          <Avatar nome={selecionado.nome} />
          <div className="patient-hero-main">
            <h2>{selecionado.nome}</h2>
            <p>{selecionado.idade} anos · Cadastrada em {formatarData(selecionado.data_cadastro)}</p>
          </div>
          <span className={`badge badge-${sit.cor}`}><span className="badge-dot" />{sit.texto}</span>
          <dl className="patient-contact">
            <div><dt><Phone size={14} /> Telefone</dt><dd>{selecionado.telefone}</dd></div>
            <div><dt><Mail size={14} /> E-mail</dt><dd>{selecionado.email || "Não informado"}</dd></div>
            <div><dt><ClipboardList size={14} /> Exames</dt><dd>{lista.length}</dd></div>
          </dl>
          {clinico && (
            <button className="button button-primary" onClick={() => navegar({ pagina: "analise", pacienteId: selecionado.id })}>
              <FileSearch size={16} /> Nova análise
            </button>
          )}
        </section>

        <Card titulo="Histórico de exames" descricao={clinico ? "Clique em um exame para ver a imagem e o resultado." : "Resultados clínicos visíveis apenas para o perfil médico."} semPadding>
          {lista.length === 0 ? (
            <EmptyState icone={ClipboardList} titulo="Nenhum exame vinculado" texto="Os exames vinculados a esta paciente aparecerão aqui." />
          ) : (
            <ul className="list">
              {lista.map((e) => (
                <li key={e.id}>
                  {clinico ? (
                    <button className="list-row" onClick={() => navegar({ pagina: "exames", exameId: e.id })}>
                      <ImagemExame exameId={e.id} possuiImagem={e.possui_imagem} className="thumb" />
                      <span className="list-main">
                        <strong>Mamografia #{e.id}</strong>
                        <small>{formatarDataHora(e.data_criacao)}</small>
                      </span>
                      <ClassificacaoBadge classe={e.resultado_classe} confianca={e.confianca} />
                      <StatusBadge status={e.status} />
                      <ChevronRight size={16} className="text-muted" />
                    </button>
                  ) : (
                    <div className="list-row static">
                      <span className="thumb icon-thumb"><ClipboardList size={18} /></span>
                      <span className="list-main">
                        <strong>Mamografia #{e.id}</strong>
                        <small>{formatarDataHora(e.data_criacao)}</small>
                      </span>
                      <StatusBadge status={e.status} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="toolbar">
        <div className="search-input">
          <Search size={16} />
          <input placeholder="Buscar por nome, telefone ou e-mail" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar pacientes" />
        </div>
        <span className="toolbar-info">{filtrados.length} de {pacientes.length} pacientes</span>
        {podeCadastrar && (
          <button className="button button-primary" onClick={() => setCadastro(true)}><Plus size={16} /> Nova paciente</button>
        )}
      </div>

      {erro && <Alerta aoFechar={() => setErro("")}>{erro}</Alerta>}
      {sucesso && <Alerta tipo="sucesso" aoFechar={() => setSucesso("")}>{sucesso}</Alerta>}

      <Card semPadding>
        {filtrados.length === 0 ? (
          <EmptyState
            icone={Users}
            titulo={pacientes.length ? "Nenhuma paciente encontrada" : "Nenhuma paciente cadastrada"}
            texto={pacientes.length ? "Tente buscar por outro termo." : podeCadastrar ? "Cadastre a primeira paciente para começar." : "As pacientes cadastradas pela equipe aparecerão aqui."}
            acao={!pacientes.length && podeCadastrar ? <button className="button button-primary" onClick={() => setCadastro(true)}><Plus size={16} /> Cadastrar paciente</button> : undefined}
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Paciente</th>
                  <th>Idade</th>
                  <th>Telefone</th>
                  <th>Último exame</th>
                  <th>Situação</th>
                  <th aria-label="Abrir" />
                </tr>
              </thead>
              <tbody>
                {filtrados.map((p) => {
                  const lista = examesPor.get(p.id) ?? [];
                  const sit = situacao(lista);
                  return (
                    <tr key={p.id} className="clickable" onClick={() => setSelecionadoId(p.id)}>
                      <td>
                        <span className="person-cell">
                          <Avatar nome={p.nome} pequeno />
                          <span><strong className="cell-title">{p.nome}</strong><small className="cell-sub">{p.email || "Sem e-mail"}</small></span>
                        </span>
                      </td>
                      <td>{p.idade} anos</td>
                      <td>{p.telefone}</td>
                      <td>{formatarData(lista[0]?.data_criacao)}</td>
                      <td><span className={`badge badge-${sit.cor}`}><span className="badge-dot" />{sit.texto}</span></td>
                      <td className="col-action"><ChevronRight size={17} className="text-muted" /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {cadastro && (
        <FormularioPaciente
          aoFechar={() => setCadastro(false)}
          aoSalvar={async (novo) => {
            setCadastro(false);
            setSucesso(`${novo.nome} foi cadastrada com sucesso.`);
            await carregar();
          }}
        />
      )}
    </div>
  );
}

function FormularioPaciente({ aoFechar, aoSalvar }: { aoFechar: () => void; aoSalvar: (p: Paciente) => Promise<void> }) {
  const [nome, setNome] = useState("");
  const [idade, setIdade] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setErro("");
    const idadeNum = Number(idade);
    if (nome.trim().length < 3) return setErro("Informe o nome completo da paciente.");
    if (!Number.isInteger(idadeNum) || idadeNum < 1 || idadeNum > 120) return setErro("Informe uma idade entre 1 e 120 anos.");
    const digitos = telefone.replace(/\D/g, "");
    if (digitos.length < 10) return setErro("Informe um telefone com DDD.");

    setSalvando(true);
    try {
      const novo = await cadastrarPaciente({ nome: nome.trim(), idade: idadeNum, telefone, email: email.trim() || null });
      await aoSalvar(novo);
    } catch (err) {
      setErro(mensagemErro(err, "Não foi possível cadastrar a paciente."));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Modal titulo="Nova paciente" descricao="Preencha os dados para o cadastro." aoFechar={aoFechar}>
      <form className="form" onSubmit={enviar} noValidate>
        <label className="field">
          <span className="field-label">Nome completo *</span>
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Maria da Silva" autoFocus />
        </label>
        <div className="form-row">
          <label className="field">
            <span className="field-label">Idade *</span>
            <input type="number" min={1} max={120} value={idade} onChange={(e) => setIdade(e.target.value)} placeholder="Anos" />
          </label>
          <label className="field">
            <span className="field-label">Telefone *</span>
            <input value={telefone} onChange={(e) => setTelefone(mascaraTelefone(e.target.value))} placeholder="(11) 91234-5678" inputMode="tel" />
          </label>
        </div>
        <label className="field">
          <span className="field-label">E-mail</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="opcional" />
        </label>
        {erro && <Alerta>{erro}</Alerta>}
        <div className="form-actions">
          <button type="button" className="button button-secondary" onClick={aoFechar}>Cancelar</button>
          <button type="submit" className="button button-primary" disabled={salvando}>{salvando ? "Salvando..." : "Cadastrar paciente"}</button>
        </div>
      </form>
    </Modal>
  );
}
