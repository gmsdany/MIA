import { useEffect, useState } from "react";
import { Activity, ArrowRight, BrainCircuit, ChartNoAxesCombined, ClipboardList, UserCog, Users } from "lucide-react";
import { Alerta, Card, Loading, StatCard } from "../components/ui";
import { BarraDistribuicao } from "../components/BarraDistribuicao";
import { ROTULO_PERFIL } from "../utils/perfis";
import { mensagemErro, obterResumoAdmin, type ResumoAdmin } from "../services/api";
import type { Navegar, Usuario } from "../types";
import { primeiroNome } from "../utils/formatacao";

interface Props { usuario: Usuario; navegar: Navegar; }

export default function Administrador({ usuario, navegar }: Props) {
  const [resumo, setResumo] = useState<ResumoAdmin | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    obterResumoAdmin().then(setResumo).catch((e) => setErro(mensagemErro(e, "Não foi possível carregar os indicadores.")));
  }, []);

  return (
    <div className="page-stack">
      <section className="welcome">
        <div>
          <h2>Olá, {primeiroNome(usuario.nome)}!</h2>
          <p>Acompanhe os indicadores e gerencie o acesso à plataforma.</p>
        </div>
        <button className="button button-primary" onClick={() => navegar("usuarios")}><UserCog size={17} /> Gerenciar usuários</button>
      </section>

      {erro && <Alerta>{erro}</Alerta>}

      {!resumo ? (!erro && <Loading />) : (
        <>
          <div className="stat-grid">
            <StatCard icone={UserCog} cor="rose" valor={resumo.usuarios.ativos} rotulo="Usuários ativos" detalhe={`${resumo.usuarios.total} contas no total`} aoClicar={() => navegar("usuarios")} />
            <StatCard icone={Users} cor="blue" valor={resumo.pacientes.total} rotulo="Pacientes cadastradas" detalhe={`${resumo.pacientes.novos_no_mes} ${resumo.pacientes.novos_no_mes === 1 ? "nova" : "novas"} neste mês`} aoClicar={() => navegar("pacientes")} />
            <StatCard icone={ClipboardList} cor="purple" valor={resumo.exames.total} rotulo="Exames registrados" detalhe={`${resumo.exames.no_mes} neste mês`} />
            <StatCard icone={Activity} cor="amber" valor={resumo.exames.por_status.Pendente} rotulo="Exames pendentes" detalhe={`${resumo.exames.sem_paciente} sem paciente vinculado`} />
          </div>

          <div className="dashboard-grid three">
            <Card titulo="Usuários por perfil">
              <BarraDistribuicao itens={[
                { rotulo: ROTULO_PERFIL.medico, valor: resumo.usuarios.por_perfil.medico, cor: "rose" },
                { rotulo: ROTULO_PERFIL.recepcionista, valor: resumo.usuarios.por_perfil.recepcionista, cor: "blue" },
                { rotulo: ROTULO_PERFIL.admin, valor: resumo.usuarios.por_perfil.admin, cor: "purple" },
              ]} />
            </Card>
            <Card titulo="Situação dos exames">
              <BarraDistribuicao itens={[
                { rotulo: "Pendente", valor: resumo.exames.por_status.Pendente, cor: "amber" },
                { rotulo: "Confirmado", valor: resumo.exames.por_status.Confirmado, cor: "blue" },
                { rotulo: "Concluído", valor: resumo.exames.por_status["Concluído"], cor: "green" },
              ]} />
            </Card>
            <Card titulo="Serviço de IA">
              <div className="service-status">
                <span className={`service-icon ${resumo.modelo_ia.carregado ? "ok" : "off"}`}><BrainCircuit size={22} /></span>
                <div>
                  <strong>{resumo.modelo_ia.carregado ? "Modelo carregado" : "Modelo indisponível"}</strong>
                  <small>{resumo.modelo_ia.arquitetura} · classificação normal/suspeito</small>
                </div>
              </div>
              <button className="button button-ghost" onClick={() => navegar("relatorios")}>
                <ChartNoAxesCombined size={15} /> Ver relatórios <ArrowRight size={15} />
              </button>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
