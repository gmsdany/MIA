import { useEffect, useState } from "react";
import { ArrowRight, ClipboardList, Clock3, UserPlus, Users } from "lucide-react";
import { Alerta, Avatar, Card, EmptyState, Loading, StatCard, StatusBadge } from "../components/ui";
import { listarExames, listarPacientes, mensagemErro, type Exame, type Paciente } from "../services/api";
import type { Navegar, Usuario } from "../types";
import { formatarData, mesmoMes, primeiroNome } from "../utils/formatacao";

interface Props { usuario: Usuario; navegar: Navegar; }

export default function Recepcao({ usuario, navegar }: Props) {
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

  const recentes = [...pacientes].sort((a, b) => b.data_cadastro.localeCompare(a.data_cadastro)).slice(0, 5);
  const novosNoMes = pacientes.filter((p) => mesmoMes(p.data_cadastro)).length;
  const pendentes = exames.filter((e) => e.status === "Pendente").length;

  return (
    <div className="page-stack">
      <section className="welcome">
        <div>
          <h2>Olá, {primeiroNome(usuario.nome)}!</h2>
          <p>Organize os cadastros e acompanhe a situação dos exames.</p>
        </div>
        <button className="button button-primary" onClick={() => navegar({ pagina: "pacientes", novoCadastro: true })}><UserPlus size={17} /> Cadastrar paciente</button>
      </section>

      {erro && <Alerta>{erro}</Alerta>}

      {carregando ? <Loading /> : (
        <>
          <div className="stat-grid">
            <StatCard icone={Users} cor="blue" valor={pacientes.length} rotulo="Pacientes cadastradas" aoClicar={() => navegar("pacientes")} />
            <StatCard icone={UserPlus} cor="rose" valor={novosNoMes} rotulo="Novos cadastros no mês" />
            <StatCard icone={ClipboardList} cor="purple" valor={exames.length} rotulo="Exames registrados" aoClicar={() => navegar("exames")} />
            <StatCard icone={Clock3} cor="amber" valor={pendentes} rotulo="Aguardando revisão médica" />
          </div>

          <div className="dashboard-grid even">
            <Card
              titulo="Cadastros recentes"
              descricao="Últimas pacientes cadastradas"
              semPadding
              acoes={<button className="button button-ghost" onClick={() => navegar("pacientes")}>Ver todas <ArrowRight size={15} /></button>}
            >
              {recentes.length === 0 ? (
                <EmptyState icone={Users} titulo="Nenhuma paciente cadastrada" acao={<button className="button button-primary" onClick={() => navegar({ pagina: "pacientes", novoCadastro: true })}>Cadastrar</button>} />
              ) : (
                <ul className="list">
                  {recentes.map((p) => (
                    <li key={p.id}>
                      <button className="list-row" onClick={() => navegar({ pagina: "pacientes", pacienteId: p.id })}>
                        <Avatar nome={p.nome} pequeno />
                        <span className="list-main"><strong>{p.nome}</strong><small>{p.idade} anos · {p.telefone}</small></span>
                        <small className="text-muted">{formatarData(p.data_cadastro)}</small>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card
              titulo="Exames recentes"
              descricao="Situação administrativa dos exames"
              semPadding
              acoes={<button className="button button-ghost" onClick={() => navegar("exames")}>Ver todos <ArrowRight size={15} /></button>}
            >
              {exames.length === 0 ? (
                <EmptyState icone={ClipboardList} titulo="Nenhum exame registrado" />
              ) : (
                <ul className="list">
                  {exames.slice(0, 5).map((e) => (
                    <li key={e.id}>
                      <div className="list-row static">
                        <span className="thumb icon-thumb"><ClipboardList size={18} /></span>
                        <span className="list-main"><strong>{e.paciente?.nome ?? "Sem paciente vinculado"}</strong><small>Mamografia #{e.id} · {formatarData(e.data_criacao)}</small></span>
                        <StatusBadge status={e.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
