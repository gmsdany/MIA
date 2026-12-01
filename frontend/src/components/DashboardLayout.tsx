import { CalendarDays, ChartNoAxesCombined, ClipboardList, FileSearch, HeartPulse, LayoutDashboard, LogOut, UserCog, Users } from "lucide-react";
import type { ReactNode } from "react";
import { NOME_PERFIL, type Navegar, type Pagina, type Perfil, type Usuario } from "../types";
import { iniciais } from "../utils/formatacao";

interface Props {
  usuario: Usuario;
  perfil: Perfil;
  pagina: Pagina;
  navegar: Navegar;
  aoSair: () => void;
  children: ReactNode;
}

const menus: Record<Perfil, { id: Pagina; label: string; Icone: typeof Users }[]> = {
  medico: [
    { id: "inicio", label: "Dashboard", Icone: LayoutDashboard },
    { id: "pacientes", label: "Pacientes", Icone: Users },
    { id: "exames", label: "Exames", Icone: ClipboardList },
    { id: "analise", label: "Nova análise", Icone: FileSearch },
  ],
  recepcao: [
    { id: "inicio", label: "Dashboard", Icone: LayoutDashboard },
    { id: "pacientes", label: "Pacientes", Icone: Users },
    { id: "exames", label: "Exames", Icone: ClipboardList },
  ],
  administrador: [
    { id: "inicio", label: "Dashboard", Icone: LayoutDashboard },
    { id: "usuarios", label: "Usuários", Icone: UserCog },
    { id: "pacientes", label: "Pacientes", Icone: Users },
    { id: "relatorios", label: "Relatórios", Icone: ChartNoAxesCombined },
  ],
};

const titulos: Record<Pagina, { titulo: string; subtitulo: string }> = {
  inicio: { titulo: "Dashboard", subtitulo: "Resumo das atividades da plataforma" },
  pacientes: { titulo: "Pacientes", subtitulo: "Cadastro e acompanhamento de pacientes" },
  exames: { titulo: "Exames", subtitulo: "Histórico de mamografias registradas" },
  analise: { titulo: "Nova análise", subtitulo: "Envio de mamografia para classificação por IA" },
  usuarios: { titulo: "Usuários", subtitulo: "Contas e perfis de acesso" },
  relatorios: { titulo: "Relatórios", subtitulo: "Indicadores de uso da plataforma" },
};

const dataHoje = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
const hoje = dataHoje.charAt(0).toUpperCase() + dataHoje.slice(1);

export default function DashboardLayout({ usuario, perfil, pagina, navegar, aoSair, children }: Props) {
  const { titulo, subtitulo } = titulos[pagina];
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark"><HeartPulse size={20} /></div>
          <div><strong>MIA</strong><small>Da imagem ao cuidado</small></div>
        </div>
        <p className="sidebar-caption">Menu principal</p>
        <nav className="sidebar-nav" aria-label="Menu principal">
          {menus[perfil].map(({ id, label, Icone }) => (
            <button
              key={id}
              className={`nav-item ${pagina === id ? "active" : ""}`}
              onClick={() => navegar(id)}
              aria-current={pagina === id ? "page" : undefined}
            >
              <Icone size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <span className="avatar">{iniciais(usuario.nome)}</span>
            <div>
              <strong>{usuario.nome}</strong>
              <small>{NOME_PERFIL[perfil]}</small>
            </div>
            <button className="icon-button" onClick={aoSair} aria-label="Sair da plataforma" title="Sair">
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div>
            <h1>{titulo}</h1>
            <p>{subtitulo}</p>
          </div>
          <div className="topbar-right">
            <span className="date-chip"><CalendarDays size={15} /> {hoje}</span>
            <button className="topbar-logout" onClick={aoSair}><LogOut size={16} /> Sair</button>
          </div>
        </header>
        <main className="page-content">{children}</main>
        <footer className="app-footer">
          <span>MIA · Da imagem ao cuidado</span>
          <span>Ferramenta de apoio. Não substitui a avaliação de um profissional habilitado.</span>
        </footer>
      </div>
    </div>
  );
}
