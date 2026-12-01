import io

from PIL import Image


def _imagem_png(tamanho=(256, 256)) -> bytes:
    buffer = io.BytesIO()
    Image.new("L", tamanho, color=120).save(buffer, format="PNG")
    return buffer.getvalue()


def _imagem_pgm() -> bytes:
    buffer = io.BytesIO()
    Image.new("L", (128, 128), color=80).save(buffer, format="PPM")  # PIL grava "L" como PGM (P5)
    return buffer.getvalue()


# ---------------------------------------------------------------- autenticação
def test_login_invalido(client):
    r = client.post("/auth/login", json={"email": "medico@mia.com", "senha": "errada"})
    assert r.status_code == 401


def test_rotas_exigem_token(client):
    assert client.get("/pacientes/").status_code == 401
    assert client.get("/exames/").status_code == 401
    r = client.get("/pacientes/", headers={"Authorization": "Bearer token-falso"})
    assert r.status_code == 401


def test_me(client, medico):
    r = client.get("/auth/me", headers=medico)
    assert r.json()["perfil"] == "medico"


# ---------------------------------------------------------------- pacientes
def test_cadastro_paciente_validacao(client, recepcao):
    r = client.post("/pacientes/", headers=recepcao, json={"nome": "Ana", "idade": 0, "telefone": "1"})
    assert r.status_code == 422


def test_cadastro_e_consulta_paciente(client, recepcao, admin):
    r = client.post("/pacientes/", headers=recepcao, json={
        "nome": "Paciente Fictícia", "idade": 50, "telefone": "(11) 91234-5678", "email": "",
    })
    assert r.status_code == 201, r.text
    paciente = r.json()
    assert paciente["email"] is None

    nomes = [p["nome"] for p in client.get("/pacientes/", headers=admin).json()]
    assert "Paciente Fictícia" in nomes


def test_admin_nao_cadastra_paciente(client, admin):
    r = client.post("/pacientes/", headers=admin, json={
        "nome": "Outra Paciente", "idade": 40, "telefone": "11912345678",
    })
    assert r.status_code == 403


# ---------------------------------------------------------------- IA e exames
def test_predicao_rejeita_formato(client, medico):
    r = client.post("/ia/predicao", headers=medico, files={"file": ("laudo.pdf", b"%PDF", "application/pdf")})
    assert r.status_code == 400
    assert "Formato" in r.json()["detail"]


def test_predicao_rejeita_arquivo_corrompido(client, medico):
    r = client.post("/ia/predicao", headers=medico, files={"file": ("x.png", b"nao-e-imagem", "image/png")})
    assert r.status_code == 400


def test_recepcao_nao_envia_mamografia(client, recepcao):
    r = client.post("/ia/predicao", headers=recepcao, files={"file": ("a.png", _imagem_png(), "image/png")})
    assert r.status_code == 403


def test_fluxo_completo_exame(client, medico, recepcao, admin):
    paciente_id = client.get("/pacientes/", headers=medico).json()[0]["id"]

    r = client.post(
        "/ia/predicao", headers=medico,
        files={"file": ("mamografia.pgm", _imagem_pgm(), "image/x-portable-graymap")},
        data={"paciente_id": str(paciente_id)},
    )
    assert r.status_code == 200, r.text
    corpo = r.json()
    assert corpo["resultado"]["classe"] in ("normal", "suspeito")
    assert 0 <= corpo["resultado"]["confianca"] <= 100
    exame_id = corpo["exame_id"]

    # Médico vê dados clínicos e imagem
    exame = client.get(f"/exames/{exame_id}", headers=medico).json()
    assert exame["paciente"]["id"] == paciente_id
    assert exame["resultado_classe"] in ("normal", "suspeito")
    assert exame["possui_imagem"] is True
    for tamanho in ("original", "miniatura"):
        img = client.get(f"/exames/{exame_id}/imagem", params={"tamanho": tamanho}, headers=medico)
        assert img.status_code == 200
        assert img.headers["content-type"] == "image/png"

    # Recepção e administração não recebem resultados clínicos nem imagens
    for headers in (recepcao, admin):
        lista = client.get("/exames/", headers=headers).json()
        item = next(e for e in lista if e["id"] == exame_id)
        for campo in ("resultado_classe", "confianca", "prob_normal", "prob_suspeito", "nome_arquivo"):
            assert campo not in item
        assert client.get(f"/exames/{exame_id}/imagem", headers=headers).status_code == 403

    # Status e vínculo: apenas médico
    assert client.patch(f"/exames/{exame_id}/status", headers=recepcao, json={"status": "Concluído"}).status_code == 403
    r = client.patch(f"/exames/{exame_id}/status", headers=medico, json={"status": "Concluído"})
    assert r.json()["status"] == "Concluído"
    assert client.patch(f"/exames/{exame_id}/status", headers=medico, json={"status": "X"}).status_code == 400

    r = client.patch(f"/exames/{exame_id}/paciente", headers=medico, json={"paciente_id": None})
    assert r.json()["paciente_id"] is None


# ---------------------------------------------------------------- administração
def test_usuarios_somente_admin(client, medico, admin):
    assert client.get("/usuarios/", headers=medico).status_code == 403
    assert len(client.get("/usuarios/", headers=admin).json()) >= 3


def test_criar_desativar_usuario(client, admin):
    r = client.post("/usuarios/", headers=admin, json={
        "nome": "Nova Médica", "email": "nova@mia.com", "senha": "segredo1", "perfil": "medico",
    })
    assert r.status_code == 201, r.text
    novo = r.json()
    assert client.post("/auth/login", json={"email": "nova@mia.com", "senha": "segredo1"}).status_code == 200

    client.patch(f"/usuarios/{novo['id']}", headers=admin, json={"ativo": False})
    assert client.post("/auth/login", json={"email": "nova@mia.com", "senha": "segredo1"}).status_code == 403

    duplicado = client.post("/usuarios/", headers=admin, json={
        "nome": "Outra", "email": "nova@mia.com", "senha": "segredo1", "perfil": "medico",
    })
    assert duplicado.status_code == 409


def test_admin_nao_se_desativa(client, admin):
    eu = client.get("/auth/me", headers=admin).json()
    r = client.patch(f"/usuarios/{eu['id']}", headers=admin, json={"ativo": False})
    assert r.status_code == 400


def test_relatorio(client, admin, recepcao):
    assert client.get("/relatorios/resumo", headers=recepcao).status_code == 403
    dados = client.get("/relatorios/resumo", headers=admin).json()
    assert dados["usuarios"]["total"] >= 3
    assert len(dados["por_mes"]) == 6
    assert set(dados["exames"]["por_status"]) == {"Pendente", "Confirmado", "Concluído"}
