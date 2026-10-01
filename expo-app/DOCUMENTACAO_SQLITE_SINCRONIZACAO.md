# Documentação de Arquitetura: Banco SQLite Local & Sistema de Sincronização Offline-First

Este documento detalha as mudanças recentes implementadas no aplicativo **BuildFlow Mobile**, transformando-o em uma aplicação **Offline-First** resiliente, com persistência local em SQLite e sincronização bidirecional em segundo plano.

---

## 1. Visão Geral e Motivação

Anteriormente, o aplicativo dependia exclusivamente de chamadas HTTP diretas à API REST (NestJS) para consultar e gravar dados, o que causava:
- Falhas de uso em locais de obra com sinal fraco ou sem internet.
- Telas de carregamento frequentes (loaders) aguardando respostas da rede.
- Perda potencial de cadastros e apontamentos caso a requisição falhasse.

Com a nova arquitetura:
1. **O SQLite local é a fonte primária de verdade para a interface (UI)**: Leituras e escritas ocorrem instantaneamente no banco local do dispositivo.
2. **Fila de Sincronização (Outbox Pattern)**: Todas as criações, atualizações e exclusões feitas localmente são registradas em uma fila de envio (`sync_queue`).
3. **Sincronização em Segundo Plano (Background Sync)**: O aplicativo gerencia automaticamente o envio de dados locais pendentes (Push) e a busca de dados novos do servidor (Pull) assim que há conexão com a internet.

---

## 2. Estrutura de Arquivos Implementada

```
expo-app/
├── components/
│   └── SyncStatusBar.js                 # Barra visual de status de conectividade e sincronização
├── screens/
│   ├── Clientes.js                      # Atualizado: lê do SQLite + pull-to-refresh
│   ├── Projetos.js                      # Atualizado: lê do SQLite + pull-to-refresh
│   └── Usuarios.js                      # Atualizado: lê do SQLite + pull-to-refresh
└── src/
    ├── context/
    │   ├── SyncContext.js               # Contexto React com estado global de rede e sync
    │   └── index.js
    ├── database/
    │   ├── index.js                     # Inicialização do expo-sqlite, transações e utilitários
    │   ├── schema.js                    # Esquema DDL de tabelas, índices e pragmas (WAL)
    │   ├── utils.js                     # Gerador de IDs locais provisórios (ex: local_1726958...)
    │   └── repositories/                # Camada de acesso a dados local (CRUD desacoplado)
    │       ├── index.js
    │       ├── customerRepository.js
    │       ├── userRepository.js
    │       ├── projectRepository.js
    │       ├── phaseRepository.js
    │       ├── taskRepository.js
    │       ├── expenseRepository.js
    │       └── syncQueueRepository.js
    ├── hooks/
    │   ├── useSync.js                   # Hook para consumir o SyncContext facilmente
    │   └── index.js
    ├── services/
    │   └── api/                         # Módulos HTTP para comunicação com o backend NestJS
    │       ├── projects.js              # [Novo] Endpoints de projetos
    │       ├── phases.js                # [Novo] Endpoints de etapas
    │       ├── tasks.js                 # [Novo] Endpoints de tarefas
    │       └── expenses.js              # [Novo] Endpoints de despesas
    └── sync/
        ├── index.js                     # Exportações do módulo de sync
        ├── networkStatus.js             # Monitor de conectividade (@react-native-community/netinfo)
        ├── syncWorker.js                # Push Engine: sanitização e envio da fila ao backend
        └── syncEngine.js                # Orquestrador geral: Push + Pull coordenados
```

---

## 3. Banco de Dados SQLite (`src/database/`)

O banco utiliza o módulo assíncrono moderno do `expo-sqlite` (`openDatabaseAsync`, `execAsync`, `runAsync`, `getAllAsync`, `getFirstAsync`).

### 3.1. Configurações de Concorrência e Integridade
No arquivo `schema.js`:
- `PRAGMA journal_mode = WAL;`: O modo *Write-Ahead Logging* permite leituras e escritas simultâneas com alto desempenho sem travar a interface.
- `PRAGMA foreign_keys = ON;`: Garante a integridade referencial entre as entidades relacionais (projetos, etapas, tarefas, clientes, despesas).

### 3.2. Colunas Especiais para Controle Offline
Todas as tabelas de entidades de negócio contam com colunas de controle de sincronismo:
- `id INTEGER PRIMARY KEY`: ID definitivo vindo do PostgreSQL do backend.
- `_local_id TEXT UNIQUE`: Identificador provisório gerado pelo app no formato `local_<timestamp>_<random>` quando o registro é criado offline.
- `_sync_status TEXT DEFAULT 'synced'`: Status do registro local (`'synced'`, `'pending_create'`, `'pending_update'`, `'pending_delete'`).
- `_synced_at INTEGER`: Timestamp unix da última sincronização bem-sucedida.

### 3.3. Tabela de Fila (`sync_queue`)
Implementa o padrão arquitetural **Outbox**:
- `id INTEGER PRIMARY KEY AUTOINCREMENT`
- `entity TEXT NOT NULL`: Identificador da entidade (`customers`, `users`, `projects`, etc.).
- `action TEXT NOT NULL`: Operação realizada (`CREATE`, `UPDATE`, `DELETE`, `TOGGLE_ACTIVE`).
- `local_id TEXT NOT NULL`: Identificador provisório ou chave primária local.
- `server_id INTEGER`: ID no backend (caso o registro já exista no servidor).
- `payload TEXT`: Dados em JSON que devem ser enviados no corpo da requisição.
- `attempts INTEGER DEFAULT 0`: Quantidade de tentativas de envio.
- `last_error TEXT`: Última mensagem de erro retornada, caso falhe.

### 3.4. Camada de Repositórios
Cada entidade possui um repositório isolado em `src/database/repositories/`. Exemplo com `customerRepository`:
- `getAll(search)`: Busca clientes ordenados com suporte a busca textual por nome/CPF.
- `create(data)`: Insere no banco local com `_sync_status = 'pending_create'` e automaticamente enfileira a ação na `sync_queue`.
- `update(id, data)`: Atualiza localmente e adiciona a ação `UPDATE` na fila.
- `delete(id)`: Remove localmente e adiciona `DELETE` na fila.
- `resolveServerId(localId, serverId)`: Quando o backend responde ao cadastro com o ID real, atualiza o registro local com o novo ID e status `'synced'`.
- `upsertFromServer(serverData)`: Atualiza ou insere dados recebidos durante o processo de *Pull*.

---

## 4. Mecanismo de Sincronização (`src/sync/`)

O sistema de sincronização é dividido em três componentes desacoplados:

### 4.1. Monitor de Rede (`networkStatus.js`)
- Utiliza `@react-native-community/netinfo` para observar o estado da conexão.
- Dispara eventos sempre que a conexão muda (online/offline).
- O `syncEngine` assina esse evento para disparar a sincronização automaticamente assim que a internet voltar.

### 4.2. Push Engine (`syncWorker.js`)
- Processa os itens da `sync_queue` em lotes de até 50 itens em ordem cronológica (FIFO).
- **Sanitização de Payload**: Para evitar rejeições com status HTTP `400 Bad Request` pelo NestJS (`ValidationPipe { forbidNonWhitelisted: true }`), o worker filtra e formata os dados rigorosamente antes de enviar (ex: remove campos auxiliares `_local_id`, converte datas em ISO 8601, garante números em `customer_id` e valores monetários).
- **Resolução em Cascata de Chaves Estrangeiras**: Se um cliente foi criado offline e em seguida um projeto vinculado a esse cliente também foi criado offline, quando o cliente recebe o ID definitivo do servidor, a fila de sync atualiza dinamicamente as referências pendentes filhas (`updateReferencedId`).
- **Resiliência a Erros de Rede**: Se ocorrer erro de conexão durante o envio, o loop é interrompido imediatamente para não esgotar as tentativas sem necessidade.

### 4.3. Motor Orquestrador (`syncEngine.js`)
- Evita execuções paralelas concorrentes através da trava booleana `isSyncing`.
- Coordena o fluxo em duas fases sequenciais:
  1. **Push**: Processa as alterações locais pendentes enviando-as ao servidor via `syncWorker.processQueue()`.
  2. **Pull**: Faz requisições GET para todos os recursos autorizados da API (`customers`, `users`, `projects`, `phases`, `tasks`, `expenses`) e persiste no SQLite usando `upsertFromServer()`.
  3. **Reconciliação de Exclusões (`pruneDeleted`)**: Compara os IDs oficiais retornados pelo servidor com os registros locais (`_sync_status = 'synced'`). Qualquer registro que não conste mais no servidor é removido do SQLite com limpeza em cascata (evitando o problema de dados deletados no backend continuarem aparecendo no app).
- Notifica os ouvintes da aplicação com o status do ciclo (`syncing`, `idle`, `error`), data/hora da última sincronização e quantidade de itens restantes na fila.

---

## 5. Integração com a Interface e Experiência do Usuário

### 5.1. Contexto Global (`SyncContext.js` & `useSync.js`)
- Injetado no topo da árvore de componentes em `App.js`.
- Inicializa o SQLite no carregamento inicial do aplicativo (`initDatabase()`).
- Expõe de forma reativa:
  - `isOnline`: Indica se o dispositivo possui acesso à internet.
  - `isSyncing`: Indica se há sincronização em andamento.
  - `pendingCount`: Quantidade de operações pendentes na fila local.
  - `lastSync`: Data/hora do último sync concluído com sucesso.
  - `syncNow()`: Função assíncrona para forçar a sincronização a qualquer momento.

### 5.2. Barra de Status Visual (`SyncStatusBar.js`)
Localizada acima do conteúdo no `RootNavigator.js`:
- **Comportamento Limpo**: Quando o dispositivo está online e sem pendências, a barra não ocupa espaço na tela.
- **Aviso Offline (Laranja)**: Exibe `📡 Modo Offline (X pendência(s))` caso o usuário esteja sem conexão.
- **Sincronizando (Azul)**: Exibe um indicador de rotação (`ActivityIndicator`) e mensagem de progresso.
- **Pendências Locais (Nuvem)**: Quando há itens na fila e o dispositivo está online, informa o número de alterações pendentes e permite tocar para sincronizar manualmente.

### 5.3. Telas Adaptadas (`Clientes.js`, `Projetos.js`, `Usuarios.js`)
- **Carregamento Instantâneo**: A consulta inicial é feita diretamente no SQLite, exibindo dados na tela sem qualquer lentidão ou dependência de rede.
- **Reatividade ao Sync**: As telas escutam a mudança de `isSyncing`; quando uma sincronização em background é concluída, os dados locais são recarregados automaticamente.
- **Operações Não Bloqueantes**: Ao cadastrar, editar ou desativar registros, a alteração é gravada no SQLite imediatamente, o modal se fecha, a lista é atualizada de pronto e o `syncNow()` é chamado em segundo plano.
- **Pull-to-Refresh Nativo**: As telas contam com `RefreshControl`; ao arrastar a lista para baixo, o app executa `syncNow()` e recarrega os dados locais.

---

## 6. Resumo dos Benefícios Alcançados

| Aspecto | Antes | Depois (Offline-First) |
| :--- | :--- | :--- |
| **Operação Sem Sinal de Celular** | O app travava com erros de conexão | Funciona normalmente: leitura, criação e edição completas |
| **Velocidade de Abertura de Telas** | Aguardava o retorno da API pela rede | Instantânea, alimentada pelo SQLite local com cache WAL |
| **Segurança dos Dados** | Alterações podiam ser perdidas em falha de conexão | Persistidas de forma atômica no SQLite e enfileiradas na `sync_queue` |
| **Feedback Visual ao Usuário** | Nenhuma informação clara sobre o estado da sincronia | Barra informativa com estados de offline, pendências e sincronização |
| **Resolução de Conflitos e IDs** | Dependente de IDs gerados pelo backend | IDs provisórios locais (`_local_id`) reconciliados com IDs do servidor |
