import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Search, UserCog } from "lucide-react";
import { Alerta, Avatar, Card, EmptyState, Loading, Modal } from "../components/ui";
import { atualizarUsuario, criarUsuario, listarUsuarios, mensagemErro, type UsuarioAdmin } from "../services/api";
import type { Usuario } from "../types";
import { ROTULO_PERFIL } from "../utils/perfis";

const PERFIS: UsuarioAdmin["perfil"][] = ["medico", "recepcionista", "admin"];
const NOME_PERFIL = { medico: "Médico(a)", recepcionista: "Recepcionista", admin: "Administrador(a)" } as const;
const COR_PERFIL = { medico: "rose", recepcionista: "blue", admin: "purple" } as const;

export default function Usuarios({ usuarioAtual }: { usuarioAtual: Usuario }) {
  const [usuarios, setUsuarios] = useState<UsuarioAdmin[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<UsuarioAdmin["perfil"] | "todos">("todos");
  const [editando, setEditando] = useState<UsuarioAdmin | "novo" | null>(null);

  const carregar = async () => {
    try {
      setUsuarios(await listarUsuarios());
    } catch (e) {
      setErro(mensagemErro(e, "Não foi possível carregar os usuários."));
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    void carregar();
  }, []);

  const alternarAtivo = async (u: UsuarioAdmin) => {
    setErro("");
    try {
      await atualizarUsuario(u.id, { ativo: !u.ativo });
      setSucesso(`${u.nome} foi ${u.ativo ? "desativado(a)" : "reativado(a)"}.`);
      await carregar();
    } catch (e) {
      setErro(mensagemErro(e, "Não foi possível alterar o usuário."));
    }
  };

  const termo = busca.trim().toLowerCase();
  const filtrados = usuarios.filter((u) =>
    (filtro === "todos" || u.perfil === filtro) &&
    (!termo || u.nome.toLowerCase().includes(termo) || u.email.toLowerCase().includes(termo))
  );

  if (carregando) return <Loading texto="Carregando usuários..." />;

  return (
    <div className="page-stack">
      <div className="toolbar">
        <div className="search-input">
          <Search size={16} />
          <input placeholder="Buscar por nome ou e-mail" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar usuários" />
        </div>
        <div className="segmented" role="tablist" aria-label="Filtrar por perfil">
          {(["todos", ...PERFIS] as const).map((p) => (
            <button key={p} role="tab" aria-selected={filtro === p} className={filtro === p ? "active" : ""} onClick={() => setFiltro(p)}>
              {p === "todos" ? "Todos" : ROTULO_PERFIL[p]}
            </button>
          ))}
        </div>
        <button className="button button-primary" onClick={() => setEditando("novo")}><Plus size={16} /> Novo usuário</button>
      </div>

      {erro && <Alerta aoFechar={() => setErro("")}>{erro}</Alerta>}
      {sucesso && <Alerta tipo="sucesso" aoFechar={() => setSucesso("")}>{sucesso}</Alerta>}

      <Card semPadding>
        {filtrados.length === 0 ? (
          <EmptyState icone={UserCog} titulo="Nenhum usuário encontrado" />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Usuário</th><th>Perfil</th><th>Situação</th><th className="col-actions">Ações</th></tr>
              </thead>
              <tbody>
                {filtrados.map((u) => {
                  const eu = u.id === usuarioAtual.id;
                  return (
                    <tr key={u.id} className={u.ativo ? "" : "inactive"}>
                      <td>
                        <span className="person-cell">
                          <Avatar nome={u.nome} pequeno />
                          <span><strong className="cell-title">{u.nome}{eu && <span className="you-tag">você</span>}</strong><small className="cell-sub">{u.email}</small></span>
                        </span>
                      </td>
                      <td><span className={`badge badge-${COR_PERFIL[u.perfil] ?? "neutral"}`}>{NOME_PERFIL[u.perfil] ?? u.perfil}</span></td>
                      <td><span className={`badge ${u.ativo ? "badge-green" : "badge-neutral"}`}><span className="badge-dot" />{u.ativo ? "Ativo" : "Inativo"}</span></td>
                      <td className="col-actions">
                        <button className="button button-ghost" onClick={() => setEditando(u)}><Pencil size={14} /> Editar</button>
                        {!eu && (
                          <button className={`button button-ghost ${u.ativo ? "danger" : ""}`} onClick={() => void alternarAtivo(u)}>
                            {u.ativo ? "Desativar" : "Reativar"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {editando && (
        <FormularioUsuario
          usuario={editando === "novo" ? null : editando}
          proprio={editando !== "novo" && editando.id === usuarioAtual.id}
          aoFechar={() => setEditando(null)}
          aoSalvar={async (msg) => {
            setEditando(null);
            setSucesso(msg);
            await carregar();
          }}
        />
      )}
    </div>
  );
}

function FormularioUsuario({ usuario, proprio, aoFechar, aoSalvar }: {
  usuario: UsuarioAdmin | null; proprio: boolean; aoFechar: () => void; aoSalvar: (msg: string) => Promise<void>;
}) {
  const [nome, setNome] = useState(usuario?.nome ?? "");
  const [email, setEmail] = useState(usuario?.email ?? "");
  const [perfil, setPerfil] = useState<UsuarioAdmin["perfil"]>(usuario?.perfil ?? "medico");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setErro("");
    if (nome.trim().length < 3) return setErro("Informe o nome completo.");
    if (!usuario && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return setErro("Informe um e-mail válido.");
    if ((!usuario || senha) && senha.length < 6) return setErro("A senha deve ter pelo menos 6 caracteres.");

    setSalvando(true);
    try {
      if (usuario) {
        await atualizarUsuario(usuario.id, { nome: nome.trim(), perfil, ...(senha ? { senha } : {}) });
        await aoSalvar(`Dados de ${nome.trim()} atualizados.`);
      } else {
        await criarUsuario({ nome: nome.trim(), email: email.trim(), perfil, senha });
        await aoSalvar(`Usuário ${nome.trim()} criado com sucesso.`);
      }
    } catch (err) {
      setErro(mensagemErro(err, "Não foi possível salvar o usuário."));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Modal titulo={usuario ? "Editar usuário" : "Novo usuário"} descricao={usuario ? usuario.email : "A pessoa poderá entrar com o e-mail e a senha definidos."} aoFechar={aoFechar}>
      <form className="form" onSubmit={enviar} noValidate>
        <label className="field">
          <span className="field-label">Nome completo *</span>
          <input value={nome} onChange={(e) => setNome(e.target.value)} autoFocus />
        </label>
        {!usuario && (
          <label className="field">
            <span className="field-label">E-mail *</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@clinica.com" />
          </label>
        )}
        <label className="field">
          <span className="field-label">Perfil de acesso *</span>
          <select value={perfil} onChange={(e) => setPerfil(e.target.value as UsuarioAdmin["perfil"])} disabled={proprio}>
            {PERFIS.map((p) => <option key={p} value={p}>{NOME_PERFIL[p]}</option>)}
          </select>
          {proprio && <small className="field-hint">Você não pode alterar o perfil da sua própria conta.</small>}
        </label>
        <label className="field">
          <span className="field-label">{usuario ? "Nova senha" : "Senha *"}</span>
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder={usuario ? "Deixe em branco para manter" : "Mínimo de 6 caracteres"} autoComplete="new-password" />
        </label>
        {erro && <Alerta>{erro}</Alerta>}
        <div className="form-actions">
          <button type="button" className="button button-secondary" onClick={aoFechar}>Cancelar</button>
          <button type="submit" className="button button-primary" disabled={salvando}>{salvando ? "Salvando..." : usuario ? "Salvar alterações" : "Criar usuário"}</button>
        </div>
      </form>
    </Modal>
  );
}
