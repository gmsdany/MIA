import axios from "axios";
import type { Usuario } from "../types";

export const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

export const api = axios.create({ baseURL: API_URL });

// ------------------------------------------------------------------ sessão
const CHAVE_SESSAO = "mia_sessao";
export const EVENTO_SESSAO_EXPIRADA = "mia:sessao-expirada";

export interface Sessao {
  token: string;
  usuario: Usuario;
}

export function lerSessao(): Sessao | null {
  try {
    const salvo = sessionStorage.getItem(CHAVE_SESSAO);
    return salvo ? (JSON.parse(salvo) as Sessao) : null;
  } catch {
    return null;
  }
}

export function salvarSessao(sessao: Sessao | null) {
  try {
    if (sessao) sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
    else sessionStorage.removeItem(CHAVE_SESSAO);
  } catch {
    /* armazenamento indisponível: a sessão vale só para esta aba */
  }
}

api.interceptors.request.use((config) => {
  const sessao = lerSessao();
  if (sessao?.token) config.headers.Authorization = `Bearer ${sessao.token}`;
  return config;
});

api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    if (axios.isAxiosError(erro) && erro.response?.status === 401 && !erro.config?.url?.includes("/auth/login")) {
      window.dispatchEvent(new Event(EVENTO_SESSAO_EXPIRADA));
    }
    return Promise.reject(erro);
  }
);

/** Extrai uma mensagem legível de um erro da API. */
export function mensagemErro(erro: unknown, padrao: string): string {
  if (axios.isAxiosError(erro)) {
    if (!erro.response) return "Não foi possível conectar ao servidor. Confira se a API está em execução.";
    const detalhe = erro.response.data?.detail;
    if (typeof detalhe === "string") return detalhe;
    if (Array.isArray(detalhe) && detalhe.length) {
      const primeiro = detalhe[0];
      const msg = String(primeiro?.msg ?? "").replace(/^Value error, /, "");
      return msg || padrao;
    }
  }
  return padrao;
}

// ------------------------------------------------------------------ tipos
export type Classe = "normal" | "suspeito";
export type StatusExame = "Pendente" | "Confirmado" | "Concluído";
export const STATUS_EXAME: StatusExame[] = ["Pendente", "Confirmado", "Concluído"];

export interface ResultadoIA {
  classe: Classe;
  confianca: number;
  probabilidades: { normal: number; suspeito: number };
}

export interface Paciente {
  id: number;
  nome: string;
  idade: number;
  telefone: string;
  email?: string | null;
  data_cadastro: string;
}

/** Campos clínicos (classificação, confiança, imagem) só chegam para o perfil médico. */
export interface Exame {
  id: number;
  data_criacao: string;
  status: StatusExame;
  paciente_id?: number | null;
  paciente?: Paciente | null;
  nome_arquivo?: string;
  resultado_classe?: Classe;
  confianca?: number;
  prob_normal?: number;
  prob_suspeito?: number;
  possui_imagem?: boolean;
}

export interface RespostaPredicao {
  sucesso: boolean;
  exame_id: number;
  filename: string;
  resultado: ResultadoIA;
  exame: Exame;
}

export interface UsuarioAdmin {
  id: number;
  nome: string;
  email: string;
  perfil: "medico" | "recepcionista" | "admin";
  ativo: boolean;
}

export interface ResumoAdmin {
  usuarios: { total: number; ativos: number; por_perfil: Record<"medico" | "recepcionista" | "admin", number> };
  pacientes: { total: number; novos_no_mes: number; com_exames: number };
  exames: { total: number; no_mes: number; sem_paciente: number; por_status: Record<StatusExame, number> };
  por_mes: { mes: string; exames: number; pacientes: number }[];
  modelo_ia: { carregado: boolean; arquitetura: string };
}

// ------------------------------------------------------------------ autenticação
export const login = async (email: string, senha: string): Promise<Sessao> => {
  const { data } = await api.post<{ token: string; usuario: Usuario }>("/auth/login", { email, senha });
  return { token: data.token, usuario: data.usuario };
};

// ------------------------------------------------------------------ IA
export const enviarMamografia = async (
  file: File,
  pacienteId: number | null,
  aoProgredir?: (percentual: number) => void
): Promise<RespostaPredicao> => {
  const formData = new FormData();
  formData.append("file", file);
  if (pacienteId) formData.append("paciente_id", String(pacienteId));
  const { data } = await api.post<RespostaPredicao>("/ia/predicao", formData, {
    onUploadProgress: (e) => {
      if (aoProgredir && e.total) aoProgredir(Math.round((e.loaded / e.total) * 100));
    },
  });
  return data;
};

// ------------------------------------------------------------------ pacientes
export const listarPacientes = async (): Promise<Paciente[]> => (await api.get<Paciente[]>("/pacientes/")).data;

export const cadastrarPaciente = async (
  paciente: Omit<Paciente, "id" | "data_cadastro">
): Promise<Paciente> => (await api.post<Paciente>("/pacientes/", paciente)).data;

// ------------------------------------------------------------------ exames
export const listarExames = async (): Promise<Exame[]> => (await api.get<Exame[]>("/exames/")).data;

export const buscarExame = async (id: number): Promise<Exame> => (await api.get<Exame>(`/exames/${id}`)).data;

export const atualizarStatusExame = async (id: number, status: StatusExame): Promise<Exame> =>
  (await api.patch<Exame>(`/exames/${id}/status`, { status })).data;

export const vincularPaciente = async (id: number, pacienteId: number | null): Promise<Exame> =>
  (await api.patch<Exame>(`/exames/${id}/paciente`, { paciente_id: pacienteId })).data;

export const baixarImagemExame = async (id: number, tamanho: "original" | "miniatura"): Promise<Blob> =>
  (await api.get<Blob>(`/exames/${id}/imagem`, { params: { tamanho }, responseType: "blob" })).data;

// ------------------------------------------------------------------ administração
export const listarUsuarios = async (): Promise<UsuarioAdmin[]> => (await api.get<UsuarioAdmin[]>("/usuarios/")).data;

export const criarUsuario = async (
  dados: Omit<UsuarioAdmin, "id" | "ativo"> & { senha: string }
): Promise<UsuarioAdmin> => (await api.post<UsuarioAdmin>("/usuarios/", dados)).data;

export const atualizarUsuario = async (
  id: number,
  dados: Partial<Pick<UsuarioAdmin, "nome" | "perfil" | "ativo">> & { senha?: string }
): Promise<UsuarioAdmin> => (await api.patch<UsuarioAdmin>(`/usuarios/${id}`, dados)).data;

export const obterResumoAdmin = async (): Promise<ResumoAdmin> =>
  (await api.get<ResumoAdmin>("/relatorios/resumo")).data;
