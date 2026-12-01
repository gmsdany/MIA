import { useEffect, useState } from "react";
import { CheckCircle2, ClipboardList, Download, Link2, ShieldCheck, UserPlus } from "lucide-react";
import { Alerta, Card, Loading, StatCard } from "../components/ui";
import { mensagemErro, obterResumoAdmin, type ResumoAdmin } from "../services/api";
import { formatarMes } from "../utils/formatacao";
import { BarraDistribuicao } from "../components/BarraDistribuicao";
import { ROTULO_PERFIL } from "../utils/perfis";

function exportarCsv(resumo: ResumoAdmin) {
  const linhas = [
    ["Indicador", "Valor"],
    ["Usuários (total)", resumo.usuarios.total],
    ["Usuários ativos", resumo.usuarios.ativos],
    ...Object.entries(resumo.usuarios.por_perfil).map(([p, v]) => [`Usuários - ${ROTULO_PERFIL[p as keyof typeof ROTULO_PERFIL]}`, v]),
    ["Pacientes (total)", resumo.pacientes.total],
    ["Pacientes com exames", resumo.pacientes.com_exames],
    ["Exames (total)", resumo.exames.total],
    ["Exames sem paciente", resumo.exames.sem_paciente],
    ...Object.entries(resumo.exames.por_status).map(([s, v]) => [`Exames - ${s}`, v]),
    [],
    ["Mês", "Exames", "Novas pacientes"],
    ...resumo.por_mes.map((m) => [formatarMes(m.mes), m.exames, m.pacientes]),
  ];
  const csv = "﻿" + linhas.map((l) => l.join(";")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `mia-relatorio-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Relatorios() {
  const [resumo, setResumo] = useState<ResumoAdmin | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    obterResumoAdmin().then(setResumo).catch((e) => setErro(mensagemErro(e, "Não foi possível carregar os relatórios.")));
  }, []);

  if (erro) return <Alerta>{erro}</Alerta>;
  if (!resumo) return <Loading texto="Carregando relatórios..." />;

  const maximo = Math.max(1, ...resumo.por_mes.flatMap((m) => [m.exames, m.pacientes]));
  const vinculo = resumo.exames.total ? Math.round(((resumo.exames.total - resumo.exames.sem_paciente) / resumo.exames.total) * 100) : 0;
  const revisados = resumo.exames.total ? Math.round(((resumo.exames.total - resumo.exames.por_status.Pendente) / resumo.exames.total) * 100) : 0;

  return (
    <div className="page-stack">
      <div className="toolbar end">
        <span className="toolbar-info"><ShieldCheck size={15} /> Somente dados agregados — nenhum resultado clínico individual é exibido.</span>
        <button className="button button-secondary" onClick={() => exportarCsv(resumo)}><Download size={16} /> Exportar CSV</button>
      </div>

      <div className="stat-grid">
        <StatCard icone={UserPlus} cor="blue" valor={resumo.pacientes.novos_no_mes} rotulo="Novas pacientes no mês" />
        <StatCard icone={ClipboardList} cor="purple" valor={resumo.exames.no_mes} rotulo="Exames no mês" />
        <StatCard icone={Link2} cor="green" valor={`${vinculo}%`} rotulo="Exames vinculados a pacientes" />
        <StatCard icone={CheckCircle2} cor="rose" valor={`${revisados}%`} rotulo="Exames já revisados" />
      </div>

      <Card titulo="Atividade nos últimos 6 meses" descricao="Exames registrados e novas pacientes por mês">
        <div className="chart-legend">
          <span><span className="dot rose" /> Exames</span>
          <span><span className="dot blue" /> Novas pacientes</span>
        </div>
        <div className="bar-chart" role="img" aria-label="Gráfico de exames e pacientes por mês">
          {resumo.por_mes.map((m) => (
            <div className="bar-group" key={m.mes}>
              <div className="bars">
                <span className="bar rose" style={{ height: `${(m.exames / maximo) * 100}%` }} title={`${m.exames} exames`}><em>{m.exames || ""}</em></span>
                <span className="bar blue" style={{ height: `${(m.pacientes / maximo) * 100}%` }} title={`${m.pacientes} pacientes`}><em>{m.pacientes || ""}</em></span>
              </div>
              <small>{formatarMes(m.mes)}</small>
            </div>
          ))}
        </div>
      </Card>

      <div className="dashboard-grid even">
        <Card titulo="Situação dos exames">
          <BarraDistribuicao itens={[
            { rotulo: "Pendente", valor: resumo.exames.por_status.Pendente, cor: "amber" },
            { rotulo: "Confirmado", valor: resumo.exames.por_status.Confirmado, cor: "blue" },
            { rotulo: "Concluído", valor: resumo.exames.por_status["Concluído"], cor: "green" },
          ]} />
        </Card>
        <Card titulo="Equipe por perfil" descricao={`${resumo.usuarios.ativos} de ${resumo.usuarios.total} contas ativas`}>
          <BarraDistribuicao itens={[
            { rotulo: ROTULO_PERFIL.medico, valor: resumo.usuarios.por_perfil.medico, cor: "rose" },
            { rotulo: ROTULO_PERFIL.recepcionista, valor: resumo.usuarios.por_perfil.recepcionista, cor: "blue" },
            { rotulo: ROTULO_PERFIL.admin, valor: resumo.usuarios.por_perfil.admin, cor: "purple" },
          ]} />
        </Card>
      </div>
    </div>
  );
}
