# BuildFlow Mobile — Visão Geral do Projeto e Próximos Passos

> **Status:** Em desenvolvimento (Fase MVP / Integração com Backend)  
> **Versão Expo:** SDK 57 (`react-native` 0.86.3, `react` 19.2.3)  
> **Backend:** Executado em diretório externo / repositório separado  
> **Data:** Setembro 2026  

---

## 1. Visão Geral do Projeto

O **BuildFlow Mobile** é o aplicativo móvel do ecossistema BuildFlow, projetado para construtoras, engenheiros e gestores de obras acompanharem projetos em campo. O objetivo principal do aplicativo é gerenciar:

- **Obras e Projetos:** Progresso de etapas, cronogramas e atribuição de tarefas.
- **Clientes e Usuários:** Gestão de contatos, permissões de acesso e equipes de campo.
- **Despesas e Orçamentos:** Acompanhamento de custos de obra em tempo real.
- **Operação Híbrida (Futuro):** Operação *offline-first* com SQLite local e fila de sincronização em segundo plano para locais sem cobertura de internet.

O backend da aplicação roda de forma desacoplada em outro repositório/diretório, expondo uma API RESTful com autenticação JWT.

---

## 2. Estrutura Atual da Aplicação (`expo-app/`)

A aplicação mobile está concentrada na pasta `expo-app/`. Recentemente passou por um processo de reestruturação para centralizar módulos reutilizáveis dentro de `src/`:

```text
BuildFlow-Mobile/
├── PLANEJAMENTO_APP_MOBILE.md   # Documento detalhado de arquitetura e offline-first
├── PROJECT_OVERVIEW.md          # Este documento de visão geral e próximos passos
└── expo-app/                    # Projeto Expo React Native
    ├── App.js                   # Entrypoint principal (AuthProvider + RootNavigator)
    ├── app.json                 # Manifesto de configuração Expo
    ├── package.json             # Dependências do projeto
    │
    ├── src/                     # Núcleo modular da aplicação (reestruturado)
    │   ├── context/             # AuthContext (estado de autenticação e sessão)
    │   ├── hooks/               # useAuth, useFetch, useForm
    │   ├── navigation/          # RootNavigator (controle de telas e fluxo de navegação)
    │   └── services/            # Serviços de integração
    │       ├── api/             # API client (base.js, auth.js, customers.js, users.js)
    │       └── cep.js           # Consulta de endereço via ViaCEP
    │
    ├── screens/                 # Telas da aplicação
    │   ├── Login.js             # Tela de login
    │   ├── Dashboard.js         # Métricas gerais e obras em destaque
    │   ├── Projetos.js          # Listagem e filtros de projetos
    │   ├── ProjetoDetalhe.js    # Fases, etapas e tarefas do projeto selecionado
    │   ├── Clientes.js          # Listagem, busca, criação e edição de clientes
    │   └── Usuarios.js          # Gestão de usuários do sistema e status ativo/inativo
    │
    ├── components/              # Componentes de interface modulares
    │   ├── Sidebar.js           # Menu lateral deslizante (Drawer customizado)
    │   ├── auth/                # LoginForm, LoginHeader
    │   ├── dashboard/           # StatsGrid, StatusDistribution, ObrasSection, ObraCard
    │   ├── projetos/            # FilterTabs, ProjetoCard, SearchBar, ProjetosHeader
    │   ├── projeto-detalhe/     # AbaTabs, EtapaCard, TarefaCard, ProgressoGlobal
    │   ├── clientes/            # CadastroClienteModal, EditarClienteModal, ClienteCard
    │   └── usuarios/            # CadastroUsuarioModal, EditarUsuarioModal, UsuarioCard
    │
    ├── constants/
    │   └── mockData.js          # Dados simulados para telas ainda não conectadas à API
    │
    └── services/                # [LEGADO] Arquivos pré-reestruturação (duplicados de src/services)
```

---

## 3. Estado Atual dos Módulos

| Módulo / Tela | Integração Atual | Fonte de Dados | Observações |
| :--- | :---: | :---: | :--- |
| **Autenticação (Login)** | 🟢 Conectado | API (`POST /auth/login`) | Token JWT armazenado em memória (não persistente ao reiniciar). |
| **Clientes** | 🟢 Conectado | API (`/customers`) | CRUD integrado com modais e consulta automática de CEP (ViaCEP). |
| **Usuários** | 🟢 Conectado | API (`/users`) | CRUD integrado com alternância de status ativo/inativo e papéis. |
| **Dashboard** | 🟡 Mock | `constants/mockData.js` | Layout e estatísticas prontos, aguardando endpoint no backend. |
| **Projetos** | 🟡 Mock | `constants/mockData.js` | Busca e filtros prontos, aguardando endpoint `/projects`. |
| **Detalhe de Projeto** | 🟡 Mock | `constants/mockData.js` | Abas de etapas e tarefas prontas, aguardando endpoints. |
| **Materiais** | 🔴 Pendente | Nenhuma | Presente no menu da Sidebar, mas sem tela construída. |
| **Despesas e Orçamentos** | 🔴 Pendente | Nenhuma | Previsto na documentação de planejamento (`PLANEJAMENTO_APP_MOBILE.md`). |
| **Banco Local (SQLite)** | 🔴 Não iniciado | Nenhuma | Arquitetura desenhada no planejamento, aguardando implementação. |

---

## 4. Comunicação com o Backend Externo

Como o backend está executando em outro diretório/máquina, a comunicação de rede requer atenção aos seguintes pontos:

### 4.1 Configuração Atual do Endpoint
Atualmente, a URL base da API está **fixa** em `expo-app/src/services/api/base.js`:
```javascript
const API_BASE_URL = 'http://192.168.3.10:3000';
```

### 4.2 Recomendações de Conectividade com o Backend

1. **Dispositivo Físico (Expo Go):**
   - O computador que roda o backend e o smartphone com o Expo Go devem estar na **mesma rede Wi-Fi**.
   - O IP deve ser o IP local da máquina onde o backend está rodando (ex: `192.168.x.x` e porta `3000`).
   - O firewall do sistema operacional (Windows Defender) precisa permitir conexões de entrada na porta `3000`.

2. **Emulador Android:**
   - O Android Emulator não acessa o `localhost` do host diretamente como `localhost`. O alias correto é `http://10.0.2.2:3000`.

3. **Simulador iOS:**
   - O iOS Simulator compartilha a rede do Mac host, acessando via `http://localhost:3000`.

4. **Ambientes Remotos ou Redes Restritas (Alternativa Recomendada):**
   - Caso haja dificuldade de rota entre celular e PC, pode-se usar um túnel HTTP no backend (ex: `ngrok http 3000` ou `localtunnel`).

---

## 5. Pontos Técnicos Imediatos a Corrigir (Débito Técnico)

Antes de expandir novas telas, há ajustes pontuais identificados no código atual:

1. **Erro de import em `expo-app/screens/Login.js`:**
   - As linhas 3 e 4 importam `./components/auth/...` em vez de `../components/auth/...`. Isso gera erro de módulo não encontrado ao abrir a tela de Login.
2. **Remoção da pasta legada `expo-app/services/`:**
   - Após a migração para `expo-app/src/services/`, a pasta `expo-app/services/` original ainda existe com arquivos duplicados (`api.js`, `cep.js`). Deve-se padronizar todos os imports para `../src/services/...` e remover a pasta legada.
3. **Variáveis de Ambiente:**
   - Migrar a URL da API para `.env` utilizando a convenção nativa do Expo: `EXPO_PUBLIC_API_URL=http://<SEU_IP>:3000`.

---

## 6. Roteiro de Próximos Passos Sugeridos

Abaixo está a ordem prioritária recomendada para o desenvolvimento das próximas etapas:

### 📍 Fase 1: Estabilização e Configuração de Ambiente
- [ ] **Configurar Variáveis de Ambiente:** Criar arquivo `.env` na raiz de `expo-app/` com `EXPO_PUBLIC_API_URL` e atualizar `src/services/api/base.js` para ler de `process.env.EXPO_PUBLIC_API_URL`.
- [ ] **Correção de Imports:** Ajustar os imports relativos em `Login.js` e em componentes que ainda apontam para a pasta legada `services/`.
- [ ] **Persistência de Sessão (Login):** Instalar `expo-secure-store` para salvar o token JWT de forma segura e não deslogar o usuário ao recarregar o aplicativo.

### 📍 Fase 2: Navegação e Telas Pendentes
- [ ] **Adoção de React Navigation:**
  - Atualmente, a navegação é controlada por estado local (`currentRoute` em `RootNavigator.js`).
  - Instalar `@react-navigation/native` com `@react-navigation/native-stack` e `@react-navigation/drawer` para histórico de navegação, botão voltar nativo do Android e transições fluidas.
- [ ] **Criação da Tela de Materiais:**
  - Desenvolver `screens/Materiais.js` para atender ao item já listado no menu lateral.
- [ ] **Conexão dos Botões de Ação:**
  - Ligar "Novo Projeto" e "Nova Tarefa" a modais ou telas de cadastro dedicadas.

### 📍 Fase 3: Integração das Telas de Projetos com o Backend
- [ ] **API de Projetos (`src/services/api/projects.js`):**
  - Implementar métodos `getAll()`, `getById(id)`, `create(data)`, `update(id, data)` e `delete(id)`.
- [ ] **API de Fases e Tarefas:**
  - Endpoints para atualizar status de etapas, marcar tarefas como concluídas e adicionar novas tarefas à obra.
- [ ] **Substituição de Mocks no Dashboard:**
  - Substituir `MOCK_DATA` por dados calculados a partir das entidades reais retornadas da API (obras em andamento, concluídas, etc.).

### 📍 Fase 4: Módulos Financeiros (Despesas e Orçamentos)
- [ ] **Tela e Modal de Despesas:**
  - Lançamento de despesas por obra, vinculando categorias e fornecedores.
- [ ] **Anexo de Recibos/Fotos:**
  - Instalar `expo-image-picker` para permitir fotos de notas fiscais ou comprovantes de compra direto do canteiro de obras.
- [ ] **Visualização de Orçamento vs. Realizado:**
  - Gráficos comparativos de custos previstos vs. despesas acumuladas da obra.

### 📍 Fase 5: Modo Offline com SQLite (Offline-First)
*(Conforme detalhado no `PLANEJAMENTO_APP_MOBILE.md`)*
- [ ] Instalar `expo-sqlite` e `expo-network`.
- [ ] Criar migrações locais para espelhar as entidades do backend (`projects`, `tasks`, `expenses`, `sync_queue`).
- [ ] Implementar fila de operações locais (`sync_queue`) com disparos automáticos de sincronização quando a conexão de internet for restabelecida.

---

## 7. Como Executar a Aplicação Mobile

1. **Acessar a pasta da aplicação:**
   ```bash
   cd expo-app
   ```

2. **Instalar dependências (caso necessário):**
   ```bash
   npm install
   ```

3. **Verificar a URL do Backend:**
   - Confirme se o backend está ativo no outro diretório (ex: porta `3000`).
   - Ajuste o IP no arquivo de configuração da API para o IP da sua máquina na rede local.

4. **Iniciar o servidor de desenvolvimento Expo:**
   ```bash
   npx expo start
   ```

5. **Abrir no dispositivo:**
   - Escaneie o QR Code exibido no terminal utilizando o app **Expo Go** (Android) ou o app de Câmera (iOS).
   - Ou pressione `a` para emulador Android / `i` para simulador iOS.
