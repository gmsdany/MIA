import { useCallback, useEffect, useState } from "react";
import { HeartPulse } from "lucide-react";
import Login from "./pages/Login";
import Medico from "./pages/Medico";
import Recepcao from "./pages/Recepcao";
import Administrador from "./pages/Administrador";
import Pacientes from "./pages/Pacientes";
import Exames from "./pages/Exames";
import Analise from "./pages/Analise";
import Usuarios from "./pages/Usuarios";
import Relatorios from "./pages/Relatorios";
import DashboardLayout from "./components/DashboardLayout";
import { EVENTO_SESSAO_EXPIRADA, lerSessao, salvarSessao, type Sessao } from "./services/api";
import { normalizarPerfil, type Destino, type Navegar, type Pagina, type Perfil } from "./types";

// Páginas que cada perfil pode abrir (as permissões também são verificadas no backend).
const PAGINAS_PERMITIDAS: Record<Perfil, Pagina[]> = {
  medico: ["inicio", "pacientes", "exames", "analise"],
  recepcao: ["inicio", "pacientes", "exames"],
  administrador: ["inicio", "usuarios", "pacientes", "relatorios"],
};

export default function App() {
  const [sessao, setSessao] = useState<Sessao | null>(() => lerSessao());
  const [destino, setDestino] = useState<Destino>({ pagina: "inicio" });
  const [aviso, setAviso] = useState("");

  const entrar = (nova: Sessao) => {
    salvarSessao(nova);
    setSessao(nova);
    setDestino({ pagina: "inicio" });
    setAviso("");
  };

  const sair = useCallback(() => {
    salvarSessao(null);
    setSessao(null);
    setDestino({ pagina: "inicio" });
  }, []);

  useEffect(() => {
    const expirou = () => {
      sair();
      setAviso("Sua sessão expirou. Entre novamente para continuar.");
    };
    window.addEventListener(EVENTO_SESSAO_EXPIRADA, expirou);
    return () => window.removeEventListener(EVENTO_SESSAO_EXPIRADA, expirou);
  }, [sair]);

  const navegar: Navegar = useCallback((d) => {
    setDestino(typeof d === "string" ? { pagina: d } : d);
    window.scrollTo({ top: 0 });
  }, []);

  if (!sessao) return <Login aoEntrar={entrar} aviso={aviso} />;

  const { usuario } = sessao;
  const perfil = normalizarPerfil(usuario.perfil);

  if (!perfil) {
    return (
      <main className="unsupported-page">
        <section className="unsupported-card">
          <div className="brand-mark"><HeartPulse size={20} /></div>
          <h1>Perfil não reconhecido</h1>
          <p>O perfil cadastrado para esta conta ({usuario.perfil}) não está configurado no MIA.</p>
          <button className="button button-primary" onClick={sair}>Voltar ao login</button>
        </section>
      </main>
    );
  }

  const pagina = PAGINAS_PERMITIDAS[perfil].includes(destino.pagina) ? destino.pagina : "inicio";
  const chave = `${pagina}-${destino.exameId ?? ""}-${destino.pacienteId ?? ""}-${destino.novoCadastro ?? ""}`;

  let conteudo;
  if (pagina === "pacientes") {
    conteudo = <Pacientes key={chave} perfil={perfil} navegar={navegar} pacienteInicial={destino.pacienteId} abrirCadastro={destino.novoCadastro} />;
  } else if (pagina === "exames") {
    conteudo = <Exames key={chave} perfil={perfil} navegar={navegar} exameInicial={destino.exameId} />;
  } else if (pagina === "analise") {
    conteudo = <Analise key={chave} navegar={navegar} pacienteInicial={destino.pacienteId} />;
  } else if (pagina === "usuarios") {
    conteudo = <Usuarios usuarioAtual={usuario} />;
  } else if (pagina === "relatorios") {
    conteudo = <Relatorios />;
  } else if (perfil === "medico") {
    conteudo = <Medico usuario={usuario} navegar={navegar} />;
  } else if (perfil === "recepcao") {
    conteudo = <Recepcao usuario={usuario} navegar={navegar} />;
  } else {
    conteudo = <Administrador usuario={usuario} navegar={navegar} />;
  }

  return (
    <DashboardLayout usuario={usuario} perfil={perfil} pagina={pagina} navegar={navegar} aoSair={sair}>
      {conteudo}
    </DashboardLayout>
  );
}
