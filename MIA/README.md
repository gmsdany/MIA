# Plataforma MIA - Da imagem ao cuidado

Este projeto foi gerado utilizando a inteligência artificial do **Figma Make** e estruturado utilizando **React**, **Vite**, **TypeScript** e **Tailwind CSS**. O sistema simula uma plataforma inteligente voltada para clínicas especializadas no acompanhamento da saúde mamária.

## 🛠️ Ajustes Realizados
* O arquivo de manifesto de exportação padrão do Figma (`./.figma/make/site.json`) foi desativado no arquivo `vite.config.ts` para evitar falhas de importação na inicialização do servidor de desenvolvimento local.

## 🚀 Como Rodar o Projeto

Para executar a aplicação localmente, certifique-se de ter o [Node.js](https://nodejs.org) instalado e siga os passos abaixo no terminal:

1. Instale as dependências do projeto:
   ```bash
   npm install
   ```

2. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

3. Acesse o endereço local gerado no terminal (geralmente `http://localhost:5173/`).

---

## 🔑 Credenciais para Teste (Usuários e Senhas)

A plataforma possui três fluxos distintos com dashboards e permissões exclusivas. Use as credenciais abaixo na tela de login para alternar entre as funções:

### 1. Perfil: Médico(a)
* **E-mail:** `ana.silva@mia.com.br`
* **Senha:** `mia12345`
* **O que avaliar:** Painel clínico com resumo de exames, gerenciamento de pacientes, linha do tempo histórica, tela de upload de imagens médicas (DICOM/PNG) e módulo de análise computacional comparativa.

### 2. Perfil: Recepcionista
* **E-mail:** `camila.rocha@mia.com.br`
* **Senha:** `mia12345`
* **O que avaliar:** Agenda de consultas diárias, fluxo simplificado para triagem e cadastro administrativo de novas pacientes.

### 3. Perfil: Administrador
* **E-mail:** `ricardo.alves@mia.com.br`
* **Senha:** `mia12345`
* **O que avaliar:** Gráficos com métricas operacionais da clínica, controle de equipe (usuários ativos) e configurações globais de notificações do sistema.
