import { FormEvent, ReactNode, useState } from "react";

type Role = "doctor" | "reception" | "admin";
type Screen = string;

const roleLabels: Record<Role, string> = {
  doctor: "Médico",
  reception: "Recepcionista",
  admin: "Administrador",
};

const icons: Record<string, ReactNode> = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
  file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
  chart: <><path d="M3 3v18h18"/><path d="m7 16 4-5 4 3 5-7"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6 1.7 1.7 0 0 0-.4 1.1V21H9.6v-.1A1.7 1.7 0 0 0 8.55 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.5-1H3v-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.5V3h4v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 9a1.7 1.7 0 0 0 1.5 1h.1v4h-.1a1.7 1.7 0 0 0-1.5 1z"/></>,
  search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5"/><path d="M5 20h14"/></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
  arrow: <path d="m9 18 6-6-6-6"/>,
  back: <path d="m15 18-6-6 6-6"/>,
  edit: <><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4z"/></>,
  trash: <><path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6"/></>,
  logout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M14 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  alert: <><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.7 2.4 18a2 2 0 0 0 1.75 3h15.7a2 2 0 0 0 1.75-3L13.7 3.7a2 2 0 0 0-3.4 0z"/></>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/></>,
};

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;
}

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="logo">
      <div className="logo-mark" aria-hidden="true">
        <span />
        <span />
      </div>
      {!compact && <div><strong>MIA</strong><small>Da imagem ao cuidado</small></div>}
    </div>
  );
}

function Login({ onLogin }: { onLogin: (role: Role) => void }) {
  const [role, setRole] = useState<Role>("doctor");
  const [showPassword, setShowPassword] = useState(false);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onLogin(role);
  };

  return (
    <main className="login-page">
      <section className="login-intro">
        <Logo />
        <div className="intro-copy">
          <div className="eyebrow">Cuidado que acompanha</div>
          <h1>Informação precisa.<br /><em>Cuidado contínuo.</em></h1>
          <p>Uma plataforma inteligente para apoiar clínicas no acompanhamento da saúde mamária.</p>
          <div className="trust-row">
            <div className="trust-avatars"><span>AM</span><span>CR</span><span>LP</span></div>
            <div><strong>Feito para equipes de saúde</strong><small>Seguro, simples e integrado</small></div>
          </div>
        </div>
        <div className="breast-art" aria-hidden="true"><span /><i /><b /></div>
        <div className="privacy-note"><Icon name="check" size={15} /> Ambiente protegido e confidencial</div>
      </section>

      <section className="login-panel">
        <form className="login-card" onSubmit={submit}>
          <div className="mobile-logo"><Logo /></div>
          <div className="login-heading">
            <span className="welcome-icon"><Icon name="grid" size={21} /></span>
            <h2>Bem-vindo(a)</h2>
            <p>Acesse sua conta para continuar</p>
          </div>
          <div className="field">
            <label htmlFor="email">E-mail</label>
            <input id="email" type="email" defaultValue="ana.silva@mia.com.br" required />
          </div>
          <div className="field">
            <div className="label-row"><label htmlFor="password">Senha</label><button type="button" className="text-button">Esqueceu a senha?</button></div>
            <div className="input-with-icon">
              <input id="password" type={showPassword ? "text" : "password"} defaultValue="mia12345" required />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Mostrar senha"><Icon name="eye" size={18} /></button>
            </div>
          </div>
          <fieldset>
            <legend>Entrar como</legend>
            <div className="role-selector">
              {(["doctor", "reception", "admin"] as Role[]).map((item) => (
                <button key={item} type="button" className={role === item ? "role-option active" : "role-option"} onClick={() => setRole(item)}>
                  <Icon name={item === "doctor" ? "file" : item === "reception" ? "calendar" : "settings"} size={20} />
                  <span>{item === "reception" ? "Recepção" : roleLabels[item]}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <button className="primary-button login-button" type="submit">Entrar na plataforma <Icon name="arrow" size={18} /></button>
          <p className="support-copy">Precisa de ajuda? <button type="button" className="text-button">Fale com o suporte</button></p>
        </form>
      </section>
    </main>
  );
}

const menus: Record<Role, { id: string; label: string; icon: string }[]> = {
  doctor: [
    { id: "dashboard", label: "Dashboard", icon: "grid" },
    { id: "patients", label: "Pacientes", icon: "users" },
    { id: "exams", label: "Exames", icon: "file" },
    { id: "pending", label: "Pendências", icon: "clock" },
  ],
  reception: [
    { id: "dashboard", label: "Visão geral", icon: "grid" },
    { id: "patients", label: "Pacientes", icon: "users" },
    { id: "appointments", label: "Agendamentos", icon: "calendar" },
  ],
  admin: [
    { id: "dashboard", label: "Visão geral", icon: "grid" },
    { id: "users", label: "Usuários", icon: "users" },
    { id: "reports", label: "Relatórios", icon: "chart" },
    { id: "settings", label: "Configurações", icon: "settings" },
  ],
};

function Sidebar({ role, screen, onNavigate, onLogout }: { role: Role; screen: Screen; onNavigate: (screen: Screen) => void; onLogout: () => void }) {
  const name = role === "doctor" ? "Dra. Ana Silva" : role === "reception" ? "Camila Rocha" : "Ricardo Alves";
  const initials = role === "doctor" ? "AS" : role === "reception" ? "CR" : "RA";
  const active = screen === "patient-profile" || screen === "upload" || screen === "analysis" || screen === "compare" ? "patients" : screen;
  return (
    <aside className="sidebar">
      <Logo />
      {role === "doctor" && (
        <div className="doctor-identity">
          <span className="avatar">AS</span>
          <span><strong>Dra. Ana Silva</strong><small>Médica responsável</small></span>
        </div>
      )}
      <nav aria-label="Menu principal">
        <span className="nav-title">MENU PRINCIPAL</span>
        {menus[role].map((item) => (
          <button className={active === item.id ? "nav-item active" : "nav-item"} key={item.id} onClick={() => onNavigate(item.id)}>
            <Icon name={item.icon} size={19} /> <span>{item.label}</span>
            {item.id === "pending" && <b>13</b>}
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="user-card">
          <div className="avatar">{initials}</div>
          <div><strong>{name}</strong><small>{roleLabels[role]}</small></div>
          <button aria-label="Sair" onClick={onLogout}><Icon name="logout" size={17} /></button>
        </div>
      </div>
    </aside>
  );
}

function AppHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="app-header">
      <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
      <div className="header-actions">
        <button className="icon-button" aria-label="Notificações"><Icon name="bell" size={20} /><span /></button>
        <div className="header-date"><Icon name="calendar" size={18} /><span>Segunda, 26 de maio</span></div>
      </div>
    </header>
  );
}

function StatCard({ icon, value, label, tone = "blue", note }: { icon: string; value: string; label: string; tone?: string; note?: string }) {
  return (
    <article className={`stat-card ${tone}`}>
      <div className="stat-icon"><Icon name={icon} size={21} /></div>
      <div><strong>{value}</strong><span>{label}</span>{note && <small>{note}</small>}</div>
    </article>
  );
}

const patients = [
  { name: "Mariana Costa", initials: "MC", age: 48, last: "18 mai 2026", status: "Requer atenção", tone: "yellow" },
  { name: "Luciana Ferreira", initials: "LF", age: 55, last: "14 mai 2026", status: "Acompanhamento normal", tone: "green" },
  { name: "Beatriz Almeida", initials: "BA", age: 42, last: "10 mai 2026", status: "Pendente", tone: "red" },
  { name: "Cláudia Nunes", initials: "CN", age: 61, last: "02 mai 2026", status: "Acompanhamento normal", tone: "green" },
];

function Status({ tone, children }: { tone: string; children: ReactNode }) {
  return <span className={`status ${tone}`}><i />{children}</span>;
}

function DoctorDashboard({ navigate }: { navigate: (screen: Screen) => void }) {
  return (
    <>
      <AppHeader title="Olá, Dra. Ana" subtitle="Aqui está o resumo dos seus acompanhamentos." />
      <div className="page-body">
        <div className="stats-grid five">
          <StatCard icon="users" value="248" label="Total de pacientes" />
          <StatCard icon="file" value="532" label="Total de exames" tone="purple" />
          <StatCard icon="check" value="214" label="Acompanhamentos normais" tone="green" />
          <StatCard icon="alert" value="21" label="Requerem atenção" tone="yellow" />
          <StatCard icon="clock" value="13" label="Pendências" tone="red" />
        </div>
        <div className="content-grid">
          <section className="panel recent-panel">
            <div className="panel-heading"><div><h2>Pendências recentes</h2><p>Acompanhamentos que aguardam revisão</p></div><button className="text-button" onClick={() => navigate("pending")}>Ver todas <Icon name="arrow" size={15} /></button></div>
            <div className="patient-list">
              {patients.slice(0, 3).map((patient) => (
                <button className="patient-row" key={patient.name} onClick={() => navigate("patient-profile")}>
                  <span className="avatar soft">{patient.initials}</span>
                  <span className="patient-info"><strong>{patient.name}</strong><small>{patient.age} anos • Último exame: {patient.last}</small></span>
                  <Status tone={patient.tone}>{patient.status}</Status><Icon name="arrow" size={18} />
                </button>
              ))}
            </div>
          </section>
          <section className="panel">
            <div className="panel-heading"><div><h2>Atenção necessária</h2><p>Itens que precisam da sua revisão</p></div></div>
            <button className="attention-card" onClick={() => navigate("patient-profile")}><span className="alert-icon"><Icon name="alert" size={19} /></span><span><strong>Mariana Costa</strong><small>Análise disponível para revisão</small></span><b>Hoje</b></button>
            <button className="attention-card" onClick={() => navigate("pending")}><span className="alert-icon pale"><Icon name="clock" size={19} /></span><span><strong>13 exames pendentes</strong><small>Aguardando avaliação médica</small></span><Icon name="arrow" size={17} /></button>
          </section>
        </div>
      </div>
    </>
  );
}

function PatientsPage({ role, navigate }: { role: Role; navigate: (screen: Screen) => void }) {
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const visible = patients.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <AppHeader title="Pacientes" subtitle={role === "doctor" ? "Consulte e acompanhe suas pacientes." : "Gerencie os cadastros da clínica."} />
      <div className="page-body">
        <div className="toolbar">
          <div className="search-box"><Icon name="search" size={19} /><input aria-label="Buscar paciente" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nome..." /></div>
          {role === "reception" && <button className="primary-button" onClick={() => setShowForm(true)}><Icon name="plus" size={18} /> Nova paciente</button>}
        </div>
        <section className="panel table-panel">
          <div className="table-header"><span>Paciente</span><span>Idade</span><span>Telefone</span>{role === "doctor" && <><span>Último exame</span><span>Status</span></>}<span /></div>
          {visible.map((patient, index) => (
            <button className="table-row" key={patient.name} onClick={() => role === "doctor" && navigate("patient-profile")}>
              <span className="table-person"><span className="avatar soft">{patient.initials}</span><span><strong>{patient.name}</strong><small>maria{index + 1}@email.com</small></span></span>
              <span>{patient.age} anos</span><span>(11) 9{876 - index}4-32{10 + index}</span>
              {role === "doctor" && <><span>{patient.last}</span><Status tone={patient.tone}>{patient.status}</Status></>}
              <span className="row-action"><Icon name={role === "doctor" ? "arrow" : "edit"} size={18} /></span>
            </button>
          ))}
        </section>
      </div>
      {showForm && <Modal title="Cadastrar paciente" onClose={() => setShowForm(false)}>
        <div className="form-grid">
          <Field label="Nome completo" placeholder="Digite o nome" wide />
          <Field label="Data de nascimento" type="date" />
          <SelectField label="Sexo" options={["Feminino", "Masculino", "Outro", "Prefiro não informar"]} />
          <Field label="Telefone" placeholder="(00) 00000-0000" />
          <Field label="E-mail" type="email" placeholder="nome@email.com" />
        </div>
        <div className="modal-actions"><button className="secondary-button" onClick={() => setShowForm(false)}>Cancelar</button><button className="primary-button" onClick={() => setShowForm(false)}>Salvar paciente</button></div>
      </Modal>}
    </>
  );
}

function Field({ label, placeholder, type = "text", wide = false }: { label: string; placeholder?: string; type?: string; wide?: boolean }) {
  return <div className={`field ${wide ? "wide" : ""}`}><label>{label}</label><input type={type} placeholder={placeholder} /></div>;
}

function SelectField({ label, options }: { label: string; options: string[] }) {
  return <div className="field"><label>{label}</label><select>{options.map((option) => <option key={option}>{option}</option>)}</select></div>;
}

function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return <div className="modal-backdrop" role="dialog" aria-modal="true"><div className="modal"><div className="modal-heading"><h2>{title}</h2><button aria-label="Fechar" onClick={onClose}>×</button></div>{children}</div></div>;
}

function PatientProfile({ navigate }: { navigate: (screen: Screen) => void }) {
  const timeline = [
    { date: "12 MAI 2024", title: "Mamografia bilateral", desc: "Exame de referência para acompanhamento", status: "Concluído", tone: "green", icon: "file" },
    { date: "20 MAI 2025", title: "Ultrassom de mamas", desc: "Exame realizado na unidade Jardins", status: "Concluído", tone: "green", icon: "grid" },
    { date: "18 MAI 2026", title: "Mamografia bilateral", desc: "Análise computacional concluída", status: "Requer atenção", tone: "yellow", icon: "file" },
    { date: "22 MAI 2026", title: "Avaliação médica", desc: "Consulta com Dra. Ana Silva", status: "Concluído", tone: "green", icon: "users" },
    { date: "26 MAI 2026", title: "Investigação solicitada", desc: "Acompanhamento complementar indicado", status: "Pendente", tone: "red", icon: "clock" },
  ];
  return (
    <>
      <AppHeader title="Perfil da paciente" />
      <div className="page-body">
        <button className="back-button" onClick={() => navigate("patients")}><Icon name="back" size={17} /> Voltar para pacientes</button>
        <section className="profile-hero">
          <div className="profile-main"><span className="avatar large">MC</span><div><h2>Mariana Costa</h2><p>48 anos • Nascimento: 15/03/1978</p><Status tone="yellow">Acompanhamento requer atenção</Status></div></div>
          <div className="profile-contact"><span><small>Telefone</small><strong>(11) 98764-3210</strong></span><span><small>E-mail</small><strong>mariana.costa@email.com</strong></span></div>
          <button className="primary-button" onClick={() => navigate("upload")}><Icon name="upload" size={18} /> Novo exame</button>
        </section>
        <div className="profile-grid">
          <section className="panel timeline-panel">
            <div className="panel-heading"><div><h2>Linha do tempo</h2><p>Histórico de exames e acompanhamentos</p></div></div>
            <div className="timeline">
              {timeline.map((item, index) => (
                <div className="timeline-item" key={item.date + item.title}>
                  <span className={`timeline-icon ${item.tone}`}><Icon name={item.icon} size={18} /></span>
                  <div className="timeline-content"><small>{item.date}</small><strong>{item.title}</strong><p>{item.desc}</p><Status tone={item.tone}>{item.status}</Status>
                    {index === 2 && <div className="inline-actions"><button onClick={() => navigate("analysis")}>Ver análise</button><button onClick={() => navigate("compare")}>Comparar exames</button></div>}
                  </div>
                </div>
              ))}
            </div>
          </section>
          <aside className="side-stack">
            <section className="panel info-panel"><h2>Resumo clínico</h2><div><span>Último exame</span><strong>18 mai 2026</strong></div><div><span>Total de exames</span><strong>6</strong></div><div><span>Próximo retorno</span><strong>02 jun 2026</strong></div></section>
            <section className="note-card"><Icon name="file" size={20} /><div><strong>Observação mais recente</strong><p>Paciente relata histórico familiar. Manter acompanhamento semestral.</p></div></section>
          </aside>
        </div>
      </div>
    </>
  );
}

function UploadPage({ navigate }: { navigate: (screen: Screen) => void }) {
  const [uploaded, setUploaded] = useState(false);
  return (
    <>
      <AppHeader title="Novo exame" subtitle="Adicione um exame ao histórico de Mariana Costa." />
      <div className="page-body narrow">
        <button className="back-button" onClick={() => navigate("patient-profile")}><Icon name="back" size={17} /> Voltar ao perfil</button>
        <section className="panel form-panel">
          <div className="panel-heading"><div><h2>Informações do exame</h2><p>Preencha os dados e envie os arquivos.</p></div></div>
          <div className="form-grid">
            <SelectField label="Tipo de exame" options={["Mamografia bilateral", "Ultrassom de mamas", "Ressonância magnética"]} />
            <Field label="Data do exame" type="date" />
            <div className="field wide"><label>Arquivo do exame</label><button className={uploaded ? "dropzone uploaded" : "dropzone"} onClick={() => setUploaded(true)}><span><Icon name={uploaded ? "check" : "upload"} size={23} /></span><strong>{uploaded ? "mamografia_mariana_2026.dcm" : "Clique para selecionar ou arraste o arquivo"}</strong><small>{uploaded ? "12,4 MB • Arquivo pronto para envio" : "DICOM, JPG ou PNG • Máximo 50 MB"}</small></button></div>
            <div className="field wide"><label>Observações</label><textarea placeholder="Adicione informações relevantes sobre o exame..." rows={4} /></div>
          </div>
          <div className="modal-actions"><button className="secondary-button" onClick={() => navigate("patient-profile")}>Cancelar</button><button className="primary-button" onClick={() => navigate("analysis")}><Icon name="upload" size={18} /> Enviar para análise</button></div>
        </section>
      </div>
    </>
  );
}

function ScanVisual({ highlighted = false }: { highlighted?: boolean }) {
  return <div className="scan"><div className="scan-shape" /><div className="scan-texture" />{highlighted && <div className="scan-highlight"><span /></div>}<small>CC • MAMA DIREITA</small></div>;
}

function AnalysisPage({ navigate }: { navigate: (screen: Screen) => void }) {
  return (
    <>
      <AppHeader title="Análise computacional" subtitle="Mamografia bilateral • 18 de maio de 2026" />
      <div className="page-body">
        <button className="back-button" onClick={() => navigate("patient-profile")}><Icon name="back" size={17} /> Voltar ao perfil</button>
        <div className="analysis-warning"><Icon name="alert" size={20} /><p><strong>Resultado experimental</strong> destinado exclusivamente ao auxílio profissional. Não é um diagnóstico.</p></div>
        <div className="analysis-layout">
          <section className="panel image-panel"><div className="panel-heading"><div><h2>Imagem original</h2><p>Mamografia • Incidência CC</p></div></div><ScanVisual /></section>
          <section className="panel image-panel"><div className="panel-heading"><div><h2>Área destacada pelo modelo</h2><p>Região de interesse identificada</p></div><Status tone="yellow">Atenção</Status></div><ScanVisual highlighted /></section>
          <aside className="panel score-panel"><span className="score-label">SCORE DO MODELO</span><div className="score-ring"><strong>78</strong><span>/100</span></div><Status tone="yellow">Probabilidade moderada</Status><p>O modelo identificou uma região que merece avaliação profissional complementar.</p><hr /><div className="score-detail"><span>Confiança da análise</span><strong>92%</strong></div><div className="score-detail"><span>Regiões sinalizadas</span><strong>1</strong></div><button className="primary-button" onClick={() => navigate("compare")}>Comparar com exame anterior</button></aside>
        </div>
      </div>
    </>
  );
}

function ComparePage({ navigate }: { navigate: (screen: Screen) => void }) {
  return (
    <>
      <AppHeader title="Comparação de exames" subtitle="Mariana Costa • Evolução temporal" />
      <div className="page-body">
        <button className="back-button" onClick={() => navigate("analysis")}><Icon name="back" size={17} /> Voltar à análise</button>
        <div className="comparison-grid">
          <section className="panel compare-card"><div className="exam-year"><div><small>EXAME ANTERIOR</small><h2>12 de maio de 2024</h2></div><Status tone="green">Sem alterações</Status></div><ScanVisual /><div className="exam-meta"><span><small>Tipo</small><strong>Mamografia bilateral</strong></span><span><small>Score</small><strong>24 / 100</strong></span></div></section>
          <div className="compare-divider"><span><Icon name="arrow" size={20} /></span></div>
          <section className="panel compare-card current"><div className="exam-year"><div><small>EXAME ATUAL</small><h2>18 de maio de 2026</h2></div><Status tone="yellow">Requer atenção</Status></div><ScanVisual highlighted /><div className="exam-meta"><span><small>Tipo</small><strong>Mamografia bilateral</strong></span><span><small>Score</small><strong>78 / 100</strong></span></div></section>
        </div>
        <section className="comparison-note"><span><Icon name="alert" size={20} /></span><div><strong>Mudança identificada</strong><p>Houve aumento do score e surgimento de uma nova região de interesse em relação ao exame de 2024. Avaliação médica recomendada.</p></div></section>
      </div>
    </>
  );
}

function GenericDoctorPage({ screen, navigate }: { screen: string; navigate: (s: string) => void }) {
  const isExams = screen === "exams";
  return <>
    <AppHeader title={isExams ? "Exames" : "Pendências"} subtitle={isExams ? "Acompanhe todos os exames enviados." : "Itens aguardando sua avaliação."} />
    <div className="page-body"><section className="panel table-panel">
      <div className="panel-heading padded"><div><h2>{isExams ? "Exames recentes" : "Avaliações pendentes"}</h2><p>{isExams ? "Últimas atualizações da clínica" : "3 itens precisam da sua atenção"}</p></div></div>
      {patients.slice(0, 3).map((p, i) => <button className="simple-list-row" key={p.name} onClick={() => navigate(i === 0 ? "analysis" : "patient-profile")}><span className="file-icon"><Icon name="file" size={19} /></span><span><strong>{p.name}</strong><small>Mamografia bilateral • {p.last}</small></span><Status tone={i === 0 ? "yellow" : isExams ? "green" : "red"}>{i === 0 ? "Revisar análise" : isExams ? "Concluído" : "Pendente"}</Status><Icon name="arrow" size={18} /></button>)}
    </section></div>
  </>;
}

function ReceptionDashboard({ navigate }: { navigate: (screen: Screen) => void }) {
  const appointments = [
    ["08:30", "Luciana Ferreira", "Mamografia", "Confirmada"],
    ["10:00", "Mariana Costa", "Retorno", "Aguardando"],
    ["11:30", "Beatriz Almeida", "Ultrassom", "Confirmada"],
    ["14:00", "Cláudia Nunes", "Mamografia", "Confirmada"],
  ];
  return <>
    <AppHeader title="Bom dia, Camila" subtitle="Confira os atendimentos programados para hoje." />
    <div className="page-body">
      <div className="stats-grid three"><StatCard icon="calendar" value="12" label="Consultas hoje" /><StatCard icon="check" value="8" label="Confirmadas" tone="green" /><StatCard icon="clock" value="4" label="Aguardando confirmação" tone="yellow" /></div>
      <section className="panel schedule-panel"><div className="panel-heading"><div><h2>Agenda de hoje</h2><p>Segunda-feira, 26 de maio</p></div><button className="primary-button" onClick={() => navigate("appointments")}><Icon name="calendar" size={17} /> Ver agenda completa</button></div>
        {appointments.map((item) => <div className="appointment-row" key={item[0]}><strong className="time">{item[0]}</strong><span className="avatar soft">{item[1].split(" ").map(n => n[0]).join("").slice(0,2)}</span><span><strong>{item[1]}</strong><small>{item[2]}</small></span><Status tone={item[3] === "Confirmada" ? "green" : "yellow"}>{item[3]}</Status><button className="icon-button"><Icon name="arrow" size={18} /></button></div>)}
      </section>
    </div>
  </>;
}

function AppointmentsPage() {
  const days = ["SEG 26", "TER 27", "QUA 28", "QUI 29", "SEX 30"];
  return <>
    <AppHeader title="Agendamentos" subtitle="Organize a agenda de consultas da clínica." />
    <div className="page-body"><div className="toolbar"><div className="date-nav"><button><Icon name="back" size={17} /></button><strong>26 – 30 de maio, 2026</strong><button><Icon name="arrow" size={17} /></button></div><button className="primary-button"><Icon name="plus" size={18} /> Novo agendamento</button></div>
      <section className="panel calendar-board"><div className="calendar-days">{days.map((d, i) => <div className={i === 0 ? "today" : ""} key={d}><strong>{d.split(" ")[0]}</strong><span>{d.split(" ")[1]}</span></div>)}</div>
        <div className="calendar-content"><div className="hours">{["08:00","10:00","12:00","14:00","16:00"].map(h => <span key={h}>{h}</span>)}</div><div className="day-columns">{days.map((_, day) => <div className="day-column" key={day}>{day === 0 && <><div className="calendar-event pink" style={{top: "6%"}}><strong>Luciana Ferreira</strong><small>08:30 • Mamografia</small></div><div className="calendar-event blue" style={{top: "35%"}}><strong>Beatriz Almeida</strong><small>11:30 • Ultrassom</small></div><div className="calendar-event pink" style={{top: "66%"}}><strong>Cláudia Nunes</strong><small>14:00 • Mamografia</small></div></>}{day === 1 && <div className="calendar-event blue" style={{top: "20%"}}><strong>Helena Martins</strong><small>10:00 • Consulta</small></div>}</div>)}</div></div>
      </section>
      <p className="privacy-banner"><Icon name="check" size={18} /> A área da recepção exibe somente dados administrativos. Informações clínicas permanecem protegidas.</p>
    </div>
  </>;
}

function AdminDashboard({ navigate }: { navigate: (screen: Screen) => void }) {
  return <>
    <AppHeader title="Visão geral" subtitle="Acompanhe os principais indicadores da clínica." />
    <div className="page-body"><div className="stats-grid four"><StatCard icon="users" value="1.248" label="Pacientes cadastrados" /><StatCard icon="file" value="2.486" label="Exames realizados" tone="purple" /><StatCard icon="users" value="24" label="Funcionários ativos" tone="green" /><StatCard icon="chart" value="+12%" label="Crescimento mensal" tone="yellow" /></div>
      <div className="content-grid admin-grid"><section className="panel chart-panel"><div className="panel-heading"><div><h2>Exames realizados</h2><p>Últimos 6 meses</p></div><Status tone="green">+8,4%</Status></div><div className="bar-chart">{[46,61,55,73,69,88].map((h,i) => <div key={i}><span style={{height: `${h}%`}} /><small>{["Dez","Jan","Fev","Mar","Abr","Mai"][i]}</small></div>)}</div></section>
      <section className="panel"><div className="panel-heading"><div><h2>Equipe por perfil</h2><p>24 usuários ativos</p></div></div><div className="donut-wrap"><div className="donut"><strong>24</strong><small>total</small></div><div className="legend"><span><i className="pink-dot" />Médicos <b>12</b></span><span><i className="blue-dot" />Recepcionistas <b>8</b></span><span><i className="dark-dot" />Administradores <b>4</b></span></div></div><button className="secondary-button full" onClick={() => navigate("users")}>Gerenciar equipe</button></section></div>
    </div>
  </>;
}

const employees = [
  ["Dra. Ana Silva", "AS", "ana.silva@mia.com.br", "Médico", "Ativo"],
  ["Dr. Paulo Mendes", "PM", "paulo.mendes@mia.com.br", "Médico", "Ativo"],
  ["Camila Rocha", "CR", "camila.rocha@mia.com.br", "Recepcionista", "Ativo"],
  ["Ricardo Alves", "RA", "ricardo.alves@mia.com.br", "Administrador", "Ativo"],
];

function UsersPage() {
  const [showForm, setShowForm] = useState(false);
  return <>
    <AppHeader title="Usuários" subtitle="Gerencie os acessos da sua equipe." />
    <div className="page-body"><div className="toolbar"><div className="search-box"><Icon name="search" size={19} /><input placeholder="Buscar funcionário..." /></div><button className="primary-button" onClick={() => setShowForm(true)}><Icon name="plus" size={18} /> Novo funcionário</button></div>
      <section className="panel table-panel"><div className="employee-header"><span>Funcionário</span><span>Perfil</span><span>Status</span><span>Último acesso</span><span>Ações</span></div>{employees.map((e,i) => <div className="employee-row" key={e[0]}><span className="table-person"><span className="avatar soft">{e[1]}</span><span><strong>{e[0]}</strong><small>{e[2]}</small></span></span><span className="role-badge">{e[3]}</span><Status tone="green">{e[4]}</Status><span>{i === 2 ? "Hoje, 09:42" : "Ontem, 16:20"}</span><span className="action-buttons"><button aria-label="Editar"><Icon name="edit" size={17} /></button><button className="danger" aria-label="Remover"><Icon name="trash" size={17} /></button></span></div>)}</section>
    </div>
    {showForm && <Modal title="Cadastrar funcionário" onClose={() => setShowForm(false)}><div className="form-grid"><Field label="Nome completo" placeholder="Digite o nome" wide /><Field label="E-mail profissional" type="email" placeholder="nome@clinica.com" /><SelectField label="Perfil de acesso" options={["Médico", "Recepcionista", "Administrador"]} /><Field label="Senha provisória" type="password" placeholder="Mínimo 8 caracteres" /><Field label="Confirmar senha" type="password" placeholder="Repita a senha" /></div><div className="permission-note"><Icon name="check" size={18} /><span>As permissões serão aplicadas automaticamente de acordo com o perfil escolhido.</span></div><div className="modal-actions"><button className="secondary-button" onClick={() => setShowForm(false)}>Cancelar</button><button className="primary-button" onClick={() => setShowForm(false)}>Cadastrar funcionário</button></div></Modal>}
  </>;
}

function ReportsPage() {
  return <><AppHeader title="Relatórios" subtitle="Indicadores operacionais da clínica." /><div className="page-body"><div className="stats-grid three"><StatCard icon="file" value="486" label="Exames neste mês" /><StatCard icon="calendar" value="92%" label="Taxa de comparecimento" tone="green" /><StatCard icon="clock" value="1,8 dias" label="Tempo médio de análise" tone="yellow" /></div><section className="panel chart-panel tall"><div className="panel-heading"><div><h2>Volume mensal de exames</h2><p>Comparativo dos últimos 12 meses</p></div><button className="secondary-button">Exportar relatório</button></div><div className="bar-chart">{[38,51,47,64,59,72,67,76,82,79,87,95].map((h,i)=><div key={i}><span style={{height:`${h}%`}}/><small>{["Jun","Jul","Ago","Set","Out","Nov","Dez","Jan","Fev","Mar","Abr","Mai"][i]}</small></div>)}</div></section></div></>;
}

function SettingsPage() {
  const [saved, setSaved] = useState(false);
  return <><AppHeader title="Configurações" subtitle="Personalize os dados e preferências da clínica." /><div className="page-body settings-body"><section className="panel form-panel"><div className="panel-heading"><div><h2>Dados da clínica</h2><p>Informações exibidas nos documentos e comunicações.</p></div></div><div className="form-grid"><Field label="Nome da clínica" placeholder="Clínica MIA Jardins" wide /><Field label="CNPJ" placeholder="12.345.678/0001-90" /><Field label="Telefone" placeholder="(11) 3456-7890" /><Field label="E-mail de contato" placeholder="contato@mia.com.br" /><Field label="Responsável técnico" placeholder="Dra. Ana Silva" /></div></section><section className="panel config-section"><h2>Notificações</h2><label className="toggle-row"><span><strong>Alertas de exames pendentes</strong><small>Notificar médicos responsáveis por e-mail</small></span><input type="checkbox" defaultChecked /><i /></label><label className="toggle-row"><span><strong>Lembretes de agendamento</strong><small>Enviar confirmação automática às pacientes</small></span><input type="checkbox" defaultChecked /><i /></label></section><button className="primary-button save-button" onClick={() => setSaved(true)}>{saved ? <><Icon name="check" size={18} /> Alterações salvas</> : "Salvar alterações"}</button></div></>;
}

function Shell({ role, onLogout }: { role: Role; onLogout: () => void }) {
  const [screen, setScreen] = useState<Screen>("dashboard");
  let content: ReactNode;
  if (role === "doctor") {
    if (screen === "dashboard") content = <DoctorDashboard navigate={setScreen} />;
    else if (screen === "patients") content = <PatientsPage role={role} navigate={setScreen} />;
    else if (screen === "patient-profile") content = <PatientProfile navigate={setScreen} />;
    else if (screen === "upload") content = <UploadPage navigate={setScreen} />;
    else if (screen === "analysis") content = <AnalysisPage navigate={setScreen} />;
    else if (screen === "compare") content = <ComparePage navigate={setScreen} />;
    else content = <GenericDoctorPage screen={screen} navigate={setScreen} />;
  } else if (role === "reception") {
    if (screen === "dashboard") content = <ReceptionDashboard navigate={setScreen} />;
    else if (screen === "patients") content = <PatientsPage role={role} navigate={setScreen} />;
    else content = <AppointmentsPage />;
  } else {
    if (screen === "dashboard") content = <AdminDashboard navigate={setScreen} />;
    else if (screen === "users") content = <UsersPage />;
    else if (screen === "reports") content = <ReportsPage />;
    else content = <SettingsPage />;
  }
  return <div className="app-shell"><Sidebar role={role} screen={screen} onNavigate={setScreen} onLogout={onLogout} /><main className="app-main">{content}</main></div>;
}

export default function App() {
  const [role, setRole] = useState<Role | null>(null);
  return role ? <Shell role={role} onLogout={() => setRole(null)} /> : <Login onLogin={setRole} />;
}
