export interface Usuario {
  id: number;
  nome: string;
  email: string;
  perfil: string;
  ativo?: boolean;
}

export type Perfil = "medico" | "recepcao" | "administrador";

export function normalizarPerfil(perfil: string): Perfil | null {
  const valor = perfil.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  if (valor === "medico" || valor === "medica") return "medico";
  if (valor === "recepcao" || valor === "recepcionista") return "recepcao";
  if (valor === "administrador" || valor === "admin") return "administrador";
  return null;
}

export const NOME_PERFIL: Record<Perfil, string> = {
  medico: "Médico(a)",
  recepcao: "Recepção",
  administrador: "Administração",
};

export type Pagina = "inicio" | "pacientes" | "exames" | "analise" | "usuarios" | "relatorios";

/** Navegação simples entre telas, com um parâmetro opcional (ex.: abrir um exame). */
export interface Destino {
  pagina: Pagina;
  exameId?: number;
  pacienteId?: number;
  novoCadastro?: boolean;
}

export type Navegar = (destino: Pagina | Destino) => void;
