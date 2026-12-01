import { useState, type FormEvent } from "react";
import { ClipboardList, Eye, EyeOff, HeartPulse, LockKeyhole, Mail, ShieldCheck, Stethoscope } from "lucide-react";
import { Alerta } from "../components/ui";
import { login, mensagemErro, type Sessao } from "../services/api";
import type { Perfil } from "../types";
import { normalizarPerfil } from "../types";

interface LoginProps {
  aoEntrar: (sessao: Sessao) => void;
  aviso?: string;
}

const perfis: { id: Perfil; titulo: string; descricao: string; Icone: typeof Stethoscope; demo: string }[] = [
  { id: "medico", titulo: "Médico", descricao: "Área clínica", Icone: Stethoscope, demo: "medico@mia.com" },
  { id: "recepcao", titulo: "Recepção", descricao: "Atendimento", Icone: ClipboardList, demo: "recepcao@mia.com" },
  { id: "administrador", titulo: "Administrador", descricao: "Gestão", Icone: ShieldCheck, demo: "admin@mia.com" },
];

// Contas de demonstração (criadas automaticamente pelo backend). Defina VITE_MOSTRAR_CONTAS_DEMO=false para ocultar.
const MOSTRAR_DEMO = import.meta.env.VITE_MOSTRAR_CONTAS_DEMO !== "false";
const SENHA_DEMO = "123456";

export default function Login({ aoEntrar, aviso }: LoginProps) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [perfilEscolhido, setPerfilEscolhido] = useState<Perfil>("medico");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");
    setCarregando(true);
    try {
      const sessao = await login(email.trim(), senha);
      const perfilReal = normalizarPerfil(sessao.usuario.perfil);

      if (!perfilReal) {
        setErro(`O perfil "${sessao.usuario.perfil}" não é reconhecido pela plataforma.`);
        return;
      }
      if (perfilReal !== perfilEscolhido) {
        const nome = perfis.find((p) => p.id === perfilReal)?.titulo ?? perfilReal;
        setErro(`Esta conta pertence ao perfil "${nome}". Selecione esse perfil para continuar.`);
        return;
      }
      aoEntrar(sessao);
    } catch (error) {
      setErro(mensagemErro(error, "Ocorreu um erro ao realizar o login."));
    } finally {
      setCarregando(false);
    }
  }

  const preencherDemo = (perfil: (typeof perfis)[number]) => {
    setPerfilEscolhido(perfil.id);
    setEmail(perfil.demo);
    setSenha(SENHA_DEMO);
    setErro("");
  };

  return (
    <main className="login-page">
      <section className="login-brand">
        <div className="brand-top"><div className="brand-mark"><HeartPulse size={24} /></div><span>MIA</span></div>
        <div className="brand-content">
          <p className="eyebrow light">TECNOLOGIA A SERVIÇO DO CUIDADO</p>
          <h1>Da imagem<br />ao cuidado.</h1>
          <p className="brand-description">Plataforma de apoio à análise de mamografias com inteligência artificial, organizando pacientes, exames e resultados em um só lugar.</p>
          <div className="brand-points">
            <div><span className="point-icon"><ShieldCheck size={18} /></span><span><strong>Acesso por perfil</strong><small>Cada função vê apenas o que precisa</small></span></div>
            <div><span className="point-icon"><HeartPulse size={18} /></span><span><strong>Apoio à decisão</strong><small>Classificação experimental por IA, revisada pelo médico</small></span></div>
          </div>
        </div>
        <p className="brand-footer">MIA · Informação · Tecnologia · Cuidado</p>
        <div className="brand-orb orb-one" /><div className="brand-orb orb-two" />
      </section>

      <section className="login-side">
        <div className="login-box">
          <div className="mobile-brand"><div className="brand-mark"><HeartPulse size={22} /></div><span>MIA</span></div>
          <p className="eyebrow">ACESSO À PLATAFORMA</p>
          <h2>Bem-vindo(a)</h2>
          <p className="login-intro">Entre com suas credenciais para continuar.</p>

          {aviso && <Alerta tipo="aviso">{aviso}</Alerta>}

          <form onSubmit={handleLogin} className="login-form">
            <fieldset className="profile-fieldset">
              <legend>Como você deseja acessar?</legend>
              <div className="profile-options">
                {perfis.map(({ id, titulo, descricao, Icone }) => (
                  <button type="button" key={id} className={`profile-option ${perfilEscolhido === id ? "selected" : ""}`} onClick={() => setPerfilEscolhido(id)} aria-pressed={perfilEscolhido === id}>
                    <Icone size={20} /><strong>{titulo}</strong><small>{descricao}</small>
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="field-label" htmlFor="email">E-mail</label>
            <div className="input-wrapper"><Mail size={18} /><input id="email" type="email" placeholder="seu.email@clinica.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required /></div>

            <label className="field-label" htmlFor="senha">Senha</label>
            <div className="input-wrapper"><LockKeyhole size={18} /><input id="senha" type={mostrarSenha ? "text" : "password"} placeholder="Digite sua senha" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" required /><button type="button" className="password-button" onClick={() => setMostrarSenha(!mostrarSenha)} aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}>{mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>

            {erro && <Alerta>{erro}</Alerta>}
            <button className="button button-primary login-button" type="submit" disabled={carregando}>{carregando ? "Entrando..." : "Entrar na plataforma"} <span aria-hidden="true">→</span></button>
          </form>

          {MOSTRAR_DEMO && (
            <div className="demo-box">
              <strong>Ambiente de demonstração</strong>
              <p>Preencha automaticamente com uma conta de teste:</p>
              <div className="demo-buttons">
                {perfis.map((p) => (
                  <button key={p.id} type="button" className="button button-secondary" onClick={() => preencherDemo(p)}>
                    <p.Icone size={15} /> {p.titulo}
                  </button>
                ))}
              </div>
            </div>
          )}
          <p className="login-security"><ShieldCheck size={13} /> Acesso exclusivo para profissionais autorizados.</p>
        </div>
      </section>
    </main>
  );
}
