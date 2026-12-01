# MIA — Da imagem ao cuidado

Plataforma web de **apoio à análise de mamografias com inteligência artificial**. O MIA organiza pacientes, exames e resultados em um só lugar e usa uma rede neural **MobileNetV2** (PyTorch) para classificar imagens de mamografia como *normal* ou *suspeito*, sempre como apoio à decisão do profissional de saúde.

> ⚠️ **Projeto acadêmico.** O modelo é experimental e **não realiza diagnóstico**. Os resultados devem ser interpretados por um profissional habilitado. Todos os dados de demonstração são fictícios.

![Análise de mamografia com IA](docs/screenshots/03-analise.png)

---

## Telas

| Login | Dashboard do médico |
|---|---|
| ![Login](docs/screenshots/01-login.png) | ![Dashboard do médico](docs/screenshots/02-dashboard-medico.png) |

| Detalhe do exame | Visualizador de imagem |
|---|---|
| ![Detalhe do exame](docs/screenshots/05-detalhe-exame.png) | ![Visualizador](docs/screenshots/06-visualizador.png) |

| Histórico de exames (médico) | Exames na recepção (sem dados clínicos) |
|---|---|
| ![Exames](docs/screenshots/04-exames.png) | ![Recepção](docs/screenshots/07-recepcao-exames.png) |

| Relatórios (administrador) | Usuários (administrador) |
|---|---|
| ![Relatórios](docs/screenshots/08-relatorios-admin.png) | ![Usuários](docs/screenshots/09-usuarios-admin.png) |

<p align="center"><img src="docs/screenshots/10-mobile.png" alt="Versão para celular" width="280"></p>

> As mamografias exibidas são do dataset público Mini-MIAS e os nomes de pacientes são fictícios.

---

## Funcionalidades

### Perfis de acesso

| Perfil | O que pode fazer |
|---|---|
| **Médico(a)** | Dashboard com indicadores e pendências · cadastro e consulta de pacientes · envio de mamografias para análise por IA · visualização das imagens · resultado da classificação com confiança · revisão do status do exame · vínculo exame ↔ paciente · histórico completo |
| **Recepção** | Dashboard operacional · cadastro e consulta de pacientes · listagem e histórico de exames **sem acesso a resultados clínicos ou imagens** |
| **Administrador(a)** | Dashboard com indicadores da plataforma · gerenciamento de usuários (criar, editar, desativar) · visualização de pacientes · relatórios agregados com exportação CSV |

As permissões são verificadas **no backend** (cada rota declara os perfis autorizados) e refletidas no frontend. Campos clínicos (classificação, confiança, probabilidades, imagem) só são enviados pela API para o perfil médico.

### Análise de mamografias

- Seleção por clique ou **arrastar e soltar**, com escolha da paciente.
- **Prévia antes do envio**, inclusive de arquivos `.pgm` (formato do dataset Mini-MIAS, decodificado no navegador).
- Validação de formato (PNG, JPG, JPEG, PGM, BMP), tamanho (até 20 MB) e integridade, no frontend e no backend.
- Progresso de envio e estado de processamento.
- Resultado organizado: classificação, nível de confiança (alta / moderada / baixa), probabilidade por classe e aviso de uso experimental.
- **Visualizador** em tela cheia com zoom, deslocamento, brilho, contraste e inversão.
- Miniaturas dos exames nas listagens (geradas no envio).

---

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Frontend | React 19, TypeScript, Vite, Axios, Lucide Icons, CSS próprio (Tailwind para reset) |
| Backend | Python 3.11+, FastAPI, SQLAlchemy, SQLite, Pillow |
| IA | PyTorch, Torchvision, MobileNetV2 (transfer learning) |
| Testes | Pytest (API), TypeScript + Oxlint (frontend) |

---

## Arquitetura

```
┌──────────────────────┐   HTTP + token   ┌──────────────────────────┐
│  Frontend (Vite)     │ ───────────────▶ │  Backend (FastAPI)       │
│  React + TypeScript  │ ◀─────────────── │  /auth /pacientes        │
│  localhost:5173      │       JSON       │  /exames /ia /usuarios   │
└──────────────────────┘                  │  /relatorios             │
                                          └────────┬─────────┬───────┘
                                                   │         │
                                     SQLite (SQLAlchemy)   services/ia.py
                                     backend/mammaia.db    MobileNetV2 ◀── ia/modelo.pth
                                     backend/uploads/ (PNG + miniaturas)
```

### Estrutura de pastas

```
├── backend/
│   ├── main.py              # aplicação FastAPI, CORS, migração e dados iniciais
│   ├── database.py          # conexão SQLite + migração leve de colunas
│   ├── models.py            # Paciente, Exame, Usuario
│   ├── schemas.py           # validação de entrada e formatos de saída
│   ├── security.py          # hash de senha, token e permissões por perfil
│   ├── seed.py              # contas e pacientes de demonstração
│   ├── criar_usuarios.py    # script para preparar o banco
│   ├── routers/             # auth, pacientes, exames, ia, usuarios, relatorios
│   ├── services/            # ia.py (inferência) e imagens.py (validação/armazenamento)
│   └── tests/               # testes automatizados da API
├── frontend/
│   └── src/
│       ├── pages/           # Login, dashboards, Pacientes, Exames, Analise, Usuarios, Relatorios
│       ├── components/      # layout, UI, visualizador, resultado da IA
│       ├── services/        # cliente da API
│       └── utils/           # formatação e prévia de imagens
├── ia/
│   ├── modelo.pth           # pesos do modelo treinado (necessário para a análise)
│   ├── preparar_dataset.py  # organiza o Mini-MIAS em normal/suspeito
│   ├── treinamento.py       # fine-tuning da MobileNetV2
│   └── modelo.py            # wrapper de inferência
├── MIA/                     # protótipo de interface gerado no Figma Make (referência visual)
└── imagens-prototipos/      # telas do protótipo
```

---

## Como executar

### Pré-requisitos

- **Python 3.11+**
- **Node.js 20+** e npm

### 1. Backend

```bash
cd backend
python -m venv .venv
# Windows (PowerShell):  .venv\Scripts\Activate.ps1
# Linux/macOS:           source .venv/bin/activate
pip install -r requirements.txt

python criar_usuarios.py --demo    # opcional: cria contas de teste e pacientes fictícios
uvicorn main:app --reload --port 8000
```

A API fica em `http://127.0.0.1:8000` e a documentação interativa em `http://127.0.0.1:8000/docs`.
Na primeira execução o banco `mammaia.db` é criado automaticamente com as contas de demonstração.

> O PyTorch é a dependência mais pesada. Para instalar apenas a versão CPU:
> `pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu`

### 2. Frontend

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

Acesse `http://localhost:5173`.

### Contas de demonstração

| Perfil | E-mail | Senha |
|---|---|---|
| Médico | `medico@mia.com` | `123456` |
| Recepção | `recepcao@mia.com` | `123456` |
| Administrador | `admin@mia.com` | `123456` |

A tela de login tem botões que preenchem essas contas automaticamente (desative com `VITE_MOSTRAR_CONTAS_DEMO=false`). **Troque as senhas antes de qualquer uso fora do ambiente de demonstração.**

### Variáveis de ambiente (opcionais)

| Variável | Onde | Padrão | Descrição |
|---|---|---|---|
| `MIA_SECRET_KEY` | backend | gerada em `backend/.secret_key` | Chave de assinatura dos tokens |
| `MIA_CORS_ORIGINS` | backend | `http://localhost:5173,http://127.0.0.1:5173` | Origens permitidas |
| `MIA_DATABASE_URL` | backend | `sqlite:///backend/mammaia.db` | Banco de dados |
| `VITE_API_URL` | frontend | `http://127.0.0.1:8000` | Endereço da API |

Veja `frontend/.env.example`.

---

## Testes e build

```bash
# Backend (usa banco e pasta de uploads temporários)
cd backend
pip install -r requirements-dev.txt
python -m pytest

# Frontend
cd frontend
npm run build    # checagem de tipos + build
npm run lint
```

Os testes da API cobrem autenticação, validação de cadastros, envio de imagens (formatos inválidos e arquivos corrompidos), o fluxo completo de análise com o modelo real e as **permissões de cada perfil**.

---

## Modelo de IA

- **Arquitetura:** MobileNetV2 pré-treinada no ImageNet, com as camadas convolucionais congeladas e apenas o classificador final treinado (2 classes).
- **Dataset:** [Mini-MIAS](http://peipa.essex.ac.uk/info/mias.html) — 322 mamografias, organizadas em `normal` e `suspeito` (qualquer anomalia).
- **Pré-processamento:** escala de cinza replicada em 3 canais, 224×224, normalização ImageNet.
- **Arquivo:** `ia/modelo.pth` (~9 MB) é versionado no repositório e carregado automaticamente pelo backend.

### Retreinar o modelo (opcional)

1. Baixe as imagens `.pgm` e o `Info.txt` do Mini-MIAS para `ia/mias_raw/`.
2. `python ia/preparar_dataset.py`
3. `python ia/treinamento.py` (gera um novo `ia/modelo.pth`)

### Limitações conhecidas

O dataset é pequeno e desbalanceado e o treino é feito apenas na camada final, por isso o modelo tende a classificar a maioria das imagens como *normal*. Avaliado sobre as 322 imagens do próprio Mini-MIAS, ele reconhece 203 de 207 imagens normais, mas sinaliza apenas 26 de 115 casos anômalos (~23%), com confiança média de 67% nesses casos. A interface destaca o nível de confiança e o caráter experimental do resultado justamente por isso. Melhorar o desempenho exigiria mais dados, *fine-tuning* de camadas adicionais e validação clínica.

---

## Segurança e privacidade

- Senhas armazenadas com PBKDF2-SHA256 (senhas antigas em texto puro são convertidas no primeiro login).
- Autenticação por token assinado com validade de 10 horas.
- Controle de acesso por perfil em todas as rotas.
- Imagens servidas apenas a usuários autorizados; nomes de arquivo aleatórios.
- Banco, uploads e chave local ficam fora do Git (`.gitignore`).

Este é um projeto acadêmico e **não** está preparado para dados reais de pacientes (não há, por exemplo, HTTPS, auditoria ou conformidade com a LGPD).
