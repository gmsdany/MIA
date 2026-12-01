import { useEffect, useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, ClipboardList, Clock3, FileSearch, Info, Users } from "lucide-react";
import ImagemExame from "../components/ImagemExame";
import { Alerta, Card, ClassificacaoBadge, EmptyState, Loading, StatCard, StatusBadge } from "../components/ui";
import { listarExames, listarPacientes, mensagemErro, type Exame, type Paciente } from "../services/api";
import type { Navegar, Usuario } from "../types";
import { formatarDataHora, primeiroNome } from "../utils/formatacao";

interface Props { usuario: Usuario; navegar: Navegar; }

export default function Medico({ usuario, navegar }: Props) {
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [exames, setExames] = useState<Exame[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    Promise.all([listarPacientes(), listarExames()])
      .then(([p, e]) => { setPacientes(p); setExames(e); })
      .catch((e) => setErro(mensagemErro(e, "Não foi possível carregar o resumo.")))
      .finally(() => setCarregando(false));
  }, []);

  const pendentes = exames.filter((e) => e.status === "Pendente");
  const suspeitosPendentes = pendentes.filter((e) => e.resultado_classe === "suspeito");
  const semVinculo = exames.filter((e) => !e.paciente_id);
  const revisados = exames.length - pendentes.length;

  return (
    <div className="page-stack">
      <section className="welcome">
        <div>
          <h2>Olá, {primeiroNome(usuario.nome)}!</h2>
          <p>Aqui está o resumo dos exames e acompanhamentos.</p>
        </div>
        <button className="button button-primary" onClick={() => navegar("analise")}><FileSearch size={17} /> Nova análise</button>
      </section>

      {erro && <Alerta>{erro}</Alerta>}

      {carregando ? <Loading /> : (
        <>
          <div className="stat-grid">
            <StatCard icone={Users} cor="blue" valor={pacientes.length} rotulo="Pacientes cadastradas" aoClicar={() => navegar("pacientes")} />
            <StatCard icone={ClipboardList} cor="purple" valor={exames.length} rotulo="Exames registrados" aoClicar={() => navegar("exames")} />
            <StatCard icone={Clock3} cor="amber" valor={pendentes.length} rotulo="Aguardando revisão" aoClicar={() => navegar("exames")} />
            <StatCard icone={CheckCircle2} cor="green" valor={revisados} rotulo="Exames revisados" />
          </div>

          <div className="dashboard-grid">
            <Card
              titulo="Exames recentes"
              descricao="Últimas mamografias analisadas"
              semPadding
              acoes={<button className="button button-ghost" onClick={() => navegar("exames")}>Ver todos <ArrowRight size={15} /></button>}
            >
              {exames.length === 0 ? (
                <EmptyState
                  icone={FileSearch}
                  titulo="Nenhum exame ainda"
                  texto="Envie a primeira mamografia para análise."
                  acao={<button className="button button-primary" onClick={() => navegar("analise")}>Nova análise</button>}
                />
              ) : (
                <ul className="list">
                  {exames.slice(0, 6).map((e) => (
                    <li key={e.id}>
                      <button className="list-row" onClick={() => navegar({ pagina: "exames", exameId: e.id })}>
                        <ImagemExame exameId={e.id} possuiImagem={e.possui_imagem} className="thumb" />
                        <span className="list-main">
                          <strong>{e.paciente?.nome ?? "Sem paciente vinculado"}</strong>
                          <small>Exame #{e.id} · {formatarDataHora(e.data_criacao)}</small>
                        </span>
                        <ClassificacaoBadge classe={e.resultado_classe} confianca={e.confianca} />
                        <span className="hide-mobile"><StatusBadge status={e.status} /></span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card titulo="Atenção necessária" descricao="Itens que aguardam sua revisão">
              <div className="attention-list">
                {suspeitosPendentes.length === 0 && semVinculo.length === 0 && pendentes.length === 0 ? (
                  <EmptyState icone={CheckCircle2} titulo="Tudo em dia" texto="Não há exames aguardando revisão." />
                ) : (
                  <>
                    {suspeitosPendentes.slice(0, 3).map((e) => (
                      <button key={e.id} className="attention-item danger" onClick={() => navegar({ pagina: "exames", exameId: e.id })}>
                        <AlertTriangle size={18} />
                        <span><strong>{e.paciente?.nome ?? `Exame #${e.id}`}</strong><small>Classificado como suspeito · revisar</small></span>
                        <ArrowRight size={15} />
                      </button>
                    ))}
                    {pendentes.length > 0 && (
                      <button className="attention-item warning" onClick={() => navegar("exames")}>
                        <Clock3 size={18} />
                        <span><strong>{pendentes.length} exame(s) pendente(s)</strong><small>Aguardando avaliação médica</small></span>
                        <ArrowRight size={15} />
                      </button>
                    )}
                    {semVinculo.length > 0 && (
                      <button className="attention-item info" onClick={() => navegar("exames")}>
                        <Users size={18} />
                        <span><strong>{semVinculo.length} exame(s) sem paciente</strong><small>Vincule para manter o histórico completo</small></span>
                        <ArrowRight size={15} />
                      </button>
                    )}
                  </>
                )}
              </div>
              <p className="side-note"><Info size={15} /> A classificação por IA é experimental e deve ser interpretada por profissional habilitado.</p>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
