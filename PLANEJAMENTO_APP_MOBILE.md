# Planejamento App Mobile BuildFlow
## React Native + Expo + SQLite

**Data:** Agosto 2026  
**Objetivo:** Desenvolvimento de aplicação mobile para gerenciamento de projetos, orçamentos e despesas do BuildFlow

---

## 1. VISÃO GERAL DO PROJETO

### 1.1 Objetivo Principal
Criar uma aplicação mobile nativa que sincronize com o backend BuildFlow existente, permitindo:
- Visualizar projetos e tarefas offline
- Registrar despesas em tempo real
- Gerenciar orçamentos no campo
- Sincronização automática quando conectado à internet

### 1.2 Stack Tecnológico
- **Framework:** React Native com Expo
- **Banco Local:** SQLite (expo-sqlite)
- **Estado Global:** Redux Toolkit ou Context API
- **Requisições HTTP:** Axios com interceptadores
- **Sincronização:** Fila de operações offline-first
- **Autenticação:** JWT (tokens persistidos localmente)
- **Navegação:** React Navigation

### 1.3 Escopo MVP (Mínimo Viável)
- Autenticação (login/logout)
- Listagem de projetos
- Visualização de tarefas por projeto
- Registro de despesas
- Visualização de orçamentos
- Sincronização com backend
- Funcionalidade offline básica

---

## 2. ARQUITETURA DA APLICAÇÃO

### 2.1 Estrutura de Pastas
```
mobile-app/
├── app/
│   ├── screens/              # Telas principais
│   ├── components/           # Componentes reutilizáveis
│   ├── navigation/           # Navegação (stacks, tabs)
│   ├── services/             # Camada de serviços
│   │   ├── api/             # Requisições HTTP
│   │   ├── database/        # SQLite queries
│   │   └── sync/            # Sincronização
│   ├── redux/               # State management
│   │   ├── slices/
│   │   └── store.ts
│   ├── types/               # TypeScript interfaces
│   ├── utils/               # Utilidades gerais
│   ├── constants/           # Constantes da app
│   └── hooks/               # Custom hooks
├── assets/                  # Imagens, fonts
├── app.json                 # Config Expo
├── package.json
└── tsconfig.json
```

### 2.2 Padrão de Camadas
```
UI (Screens/Components)
         ↓
   Custom Hooks
         ↓
Redux Store (State Management)
         ↓
Services Layer
    ├── API Service (Backend)
    ├── Database Service (SQLite)
    └── Sync Service (Fila offline)
         ↓
Native APIs (Expo)
```

---

## 3. BANCO DE DADOS LOCAL (SQLite)

### 3.1 Schema Recomendado
As tabelas devem espelhar o modelo Prisma do backend:

```sql
-- Usuário (autenticação local)
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT,
  isActive BOOLEAN,
  createdAt DATETIME,
  updatedAt DATETIME
);

-- Projetos
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT,
  budget REAL,
  userId TEXT,
  createdAt DATETIME,
  updatedAt DATETIME,
  syncedAt DATETIME,
  _synced BOOLEAN DEFAULT 0,
  FOREIGN KEY(userId) REFERENCES users(id)
);

-- Fases do Projeto
CREATE TABLE phases (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT,
  projectId TEXT NOT NULL,
  createdAt DATETIME,
  updatedAt DATETIME,
  _synced BOOLEAN DEFAULT 0,
  FOREIGN KEY(projectId) REFERENCES projects(id) ON DELETE CASCADE
);

-- Tarefas
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT,
  priority TEXT,
  phaseId TEXT NOT NULL,
  userId TEXT,
  createdAt DATETIME,
  updatedAt DATETIME,
  _synced BOOLEAN DEFAULT 0,
  FOREIGN KEY(phaseId) REFERENCES phases(id) ON DELETE CASCADE,
  FOREIGN KEY(userId) REFERENCES users(id)
);

-- Despesas
CREATE TABLE expenses (
  id TEXT PRIMARY KEY,
  description TEXT NOT NULL,
  amount REAL NOT NULL,
  category TEXT,
  date DATETIME,
  projectId TEXT NOT NULL,
  createdAt DATETIME,
  updatedAt DATETIME,
  _synced BOOLEAN DEFAULT 0,
  _pending BOOLEAN DEFAULT 1,
  FOREIGN KEY(projectId) REFERENCES projects(id) ON DELETE CASCADE
);

-- Itens de Despesa
CREATE TABLE expense_items (
  id TEXT PRIMARY KEY,
  expenseId TEXT NOT NULL,
  materialId TEXT,
  quantity REAL,
  unitPrice REAL,
  total REAL,
  createdAt DATETIME,
  _synced BOOLEAN DEFAULT 0,
  FOREIGN KEY(expenseId) REFERENCES expenses(id) ON DELETE CASCADE
);

-- Orçamentos
CREATE TABLE budgets (
  id TEXT PRIMARY KEY,
  projectId TEXT NOT NULL,
  totalAmount REAL NOT NULL,
  status TEXT,
  createdAt DATETIME,
  updatedAt DATETIME,
  _synced BOOLEAN DEFAULT 0,
  FOREIGN KEY(projectId) REFERENCES projects(id) ON DELETE CASCADE
);

-- Materiais (catálogo)
CREATE TABLE materials (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  unitPrice REAL,
  unit TEXT,
  category TEXT,
  createdAt DATETIME,
  _synced BOOLEAN DEFAULT 0
);

-- Fila de Sincronização
CREATE TABLE sync_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entityType TEXT NOT NULL,
  operation TEXT NOT NULL,
  entityId TEXT NOT NULL,
  data JSON,
  createdAt DATETIME,
  retries INTEGER DEFAULT 0,
  lastError TEXT
);
```

### 3.2 Índices para Performance
```sql
CREATE INDEX idx_projects_userId ON projects(userId);
CREATE INDEX idx_phases_projectId ON phases(projectId);
CREATE INDEX idx_tasks_phaseId ON tasks(phaseId);
CREATE INDEX idx_tasks_userId ON tasks(userId);
CREATE INDEX idx_expenses_projectId ON expenses(projectId);
CREATE INDEX idx_expenses_pending ON expenses(_pending);
CREATE INDEX idx_sync_queue_entityType ON sync_queue(entityType);
```

---

## 4. FLUXO DE SINCRONIZAÇÃO (OFFLINE-FIRST)

### 4.1 Estratégia de Sincronização
```
[APP OFFLINE]
  ↓
Salva dados localmente (SQLite)
Marca como _pending = 1
Adiciona à sync_queue
  ↓
[APP ONLINE]
  ↓
Processa sync_queue
Envia dados para API
  ↓
[SUCESSO]
  ├─ Atualiza _synced = 1
  ├─ Remove de sync_queue
  └─ Atualiza timestamps
  ↓
[ERRO]
  ├─ Incrementa retries
  ├─ Salva erro em lastError
  └─ Tenta novamente (exponential backoff)
```

### 4.2 Detecção de Conectividade
```typescript
// Usar expo-network ou @react-native-community/hooks
import { useNetInfo } from "@react-native-community/hooks";

useEffect(() => {
  if (netInfo.isConnected && netInfo.isInternetReachable) {
    // Dispara sincronização
    dispatch(syncPendingData());
  }
}, [netInfo.isConnected]);
```

### 4.3 Conflitos e Merging
- **Timestamp:** Versão mais recente vence
- **Pull antes de Push:** Sincronize dados do servidor antes de enviar
- **Last-Write-Wins:** Estratégia simples para MVP
- **Logging:** Registre todos os conflitos para auditoria

---

## 5. AUTENTICAÇÃO E SEGURANÇA

### 5.1 Fluxo de Autenticação
```
1. Usuário faz login
2. Recebe JWT access_token + refresh_token
3. Tokens salvos em SecureStore (expo-secure-store)
4. JWT armazenado com expiration time
5. Refresh token usado para renovar sesão
6. Logout remove todos os dados sensíveis
```

### 5.2 Proteção de Dados Sensíveis
```typescript
// Usar SecureStore ao invés de AsyncStorage
import * as SecureStore from 'expo-secure-store';

// Salvar token
await SecureStore.setItemAsync('authToken', token);

// Recuperar token
const token = await SecureStore.getItemAsync('authToken');

// Limpar ao logout
await SecureStore.deleteItemAsync('authToken');
```

### 5.3 Validação de Certificados
- Implementar SSL pinning em produção
- Validar domínios de API
- Usar HTTPS obrigatório

---

## 6. API INTEGRATION

### 6.1 Configuração do Axios
```typescript
// api/client.ts
const apiClient = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  timeout: 10000,
});

// Interceptador de requisição
apiClient.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptador de resposta
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expirado, tenta refresh
      await refreshToken();
    }
    return Promise.reject(error);
  }
);
```

### 6.2 Endpoints Necessários (alinhados com backend)
```
GET    /auth/me                    # Perfil atual
POST   /auth/refresh               # Renovar token
GET    /projects                   # Listar projetos
GET    /projects/:id               # Detalhe projeto
POST   /expenses                   # Criar despesa
GET    /expenses?projectId=:id     # Listar despesas
GET    /budgets/:projectId         # Orçamento projeto
POST   /sync/pull                  # Puxar dados (batch)
POST   /sync/push                  # Enviar dados (batch)
```

---

## 7. FUNCIONALIDADES PRINCIPAIS

### 7.1 Autenticação
- [ ] Tela de Login
- [ ] Tela de Registro (opcional)
- [ ] Recuperação de senha (link)
- [ ] Logout com limpeza de dados
- [ ] Token refresh automático
- [ ] Persistência de sessão (welcome back)

### 7.2 Dashboard
- [ ] Resumo de projetos (cards com status)
- [ ] Últimas despesas registradas
- [ ] Alerta de orçamentos próximos do limite
- [ ] Indicador de sincronização (online/offline)

### 7.3 Projetos
- [ ] Lista de projetos (com filtros)
- [ ] Detalhes do projeto
- [ ] Fases do projeto com status
- [ ] Visualização de tarefas por fase
- [ ] Marcar tarefas como concluídas

### 7.4 Despesas
- [ ] Formulário de nova despesa (offline-first)
- [ ] Câmera para recibos/fotos
- [ ] Lista de despesas por projeto
- [ ] Filtro por data/categoria
- [ ] Indicador de sincronização (✓ sincronizado)
- [ ] Edição de despesas pendentes

### 7.5 Orçamentos
- [ ] Visualização do orçamento total
- [ ] Progresso (gasto vs orçado)
- [ ] Gráfico de categorias
- [ ] Alertas de limite

### 7.6 Sincronização
- [ ] Status de sincronização em tempo real
- [ ] Fila de operações pendentes
- [ ] Retry manual para erros
- [ ] Histórico de sincronização (log)

---

## 8. PRINCIPAIS PONTOS DE ATENÇÃO

### 🚨 CRÍTICO - Deve estar pronto antes de produção

#### 8.1 Sincronização de Dados
- **Problema:** Conflitos quando múltiplos dispositivos editam mesmo projeto
- **Solução:** Implementar versionamento (timestamp), estratégia last-write-wins, ou operational transforms
- **Teste:** Simular offline/online múltiplas vezes, validar data consistency
- **Checklist:**
  - [ ] Sync_queue sempre cresce (nunca perde dados)
  - [ ] Retry exponential backoff implementado
  - [ ] Conflitos registrados e auditáveis
  - [ ] Teste com 100+ itens pendentes

#### 8.2 Segurança de Tokens
- **Problema:** Token JWT no app pode ser roubado se armazenado incorretamente
- **Solução:** Usar expo-secure-store (usa Keychain no iOS, Keystore no Android)
- **Teste:** Verificar que token não está em AsyncStorage
- **Checklist:**
  - [ ] Access token em SecureStore
  - [ ] Refresh token em SecureStore
  - [ ] Token não serializado em Redux state
  - [ ] Logout limpa SecureStore
  - [ ] Não exponha tokens em logs

#### 8.3 Performance do SQLite
- **Problema:** Queries lentas com muitos registros
- **Solução:** Índices bem planejados, lazy loading, paginação
- **Teste:** Inserir 10.000 registros, medir query time
- **Checklist:**
  - [ ] Índices criados em FKs
  - [ ] Índices criados em campos filtrados (_synced, _pending)
  - [ ] Paginação implementada (limit/offset)
  - [ ] Lazy loading em listas grandes
  - [ ] Queries usam LIMIT

#### 8.4 Espaço em Disco
- **Problema:** SQLite cresce rapidamente, pode encher dispositivo
- **Solução:** Limpeza de dados antigos, compressão, sincronização incremental
- **Teste:** Verificar tamanho do banco após 1000 operações
- **Checklist:**
  - [ ] Estratégia de cleanup definida
  - [ ] Limite de registros históricos
  - [ ] Compactação do banco periodicamente
  - [ ] Espaço em disco monitorado

#### 8.5 Experiência Offline
- **Problema:** Usuário não sabe se operação foi salva localmente
- **Solução:** UI feedback claro (badges, toasts, sync status)
- **Teste:** Desconectar rede, fazer operação, verificar UI
- **Checklist:**
  - [ ] Indicador visual de modo offline
  - [ ] Toast ao salvar localmente
  - [ ] Badge de itens "pendentes"
  - [ ] Fila de sincronização visível (opcional)

### ⚠️ IMPORTANTE - Deve estar bem implementado

#### 8.6 Versionamento de Schema
- **Problema:** Migrar dados ao atualizar estrutura do SQLite
- **Solução:** Sistema de migrations com versionamento
- **Teste:** Testar upgrade de schema
- **Checklist:**
  - [ ] Versão do schema no banco (user_version pragma)
  - [ ] Scripts de migration para cada versão
  - [ ] Backup automático antes de migration
  - [ ] Rollback strategy definida

#### 8.7 Tratamento de Erros
- **Problema:** Erros não capturados deixam app em estado inconsistente
- **Solução:** Try-catch em operações críticas, error boundaries
- **Teste:** Simular erros (sem internet, sem storage, timeout API)
- **Checklist:**
  - [ ] Error boundaries em screens principais
  - [ ] Tratamento de timeout de API
  - [ ] Tratamento de erro de storage cheio
  - [ ] User-friendly error messages
  - [ ] Erros registrados em logs

#### 8.8 Autenticação Expirada
- **Problema:** Token expira durante operação, deixa usuário preso
- **Solução:** Refresh token automático, forçar relogin se necessário
- **Teste:** Deixar token expirar, tentar fazer operação
- **Checklist:**
  - [ ] Refresh token antes que expire (check a cada operação)
  - [ ] Detectar 401 response e fazer refresh
  - [ ] Se refresh falhar, ir para login
  - [ ] Não perder dados salvos localmente

#### 8.9 Concorrência
- **Problema:** Multiple calls simultâneos ao SQLite
- **Solução:** Fila de operações, ou usar transações
- **Teste:** Disparar múltiplas operações de escrita ao mesmo tempo
- **Checklist:**
  - [ ] SQLite permite apenas uma escrita por vez
  - [ ] Operações enfileiradas ou com transações
  - [ ] Sem race conditions

#### 8.10 Imagens/Mídia
- **Problema:** Câmera para fotos de recibos pode consumir muita memória
- **Solução:** Compressão, armazenamento local, upload em background
- **Teste:** Tirar foto grande, verificar uso de memória
- **Checklist:**
  - [ ] Fotos comprimidas (max 2MB por foto)
  - [ ] Stored no cache ou Documents, não em memory
  - [ ] Upload em background (usando TaskManager)
  - [ ] Pode deletar fotos após sync

### 💡 BOM TER - Nice to have

#### 8.11 Analytics
- [ ] Rastrear eventos principais (login, new expense, sync)
- [ ] Rastrear crashes
- [ ] Usar Firebase Analytics ou Amplitude

#### 8.12 Notificações Push
- [ ] Notificar quando orçamento atingir limite
- [ ] Notificar quando dados sincronizarem
- [ ] Usar Expo Notifications

#### 8.13 Modo Dark
- [ ] Suportar tema escuro
- [ ] Usar Context para tema global

#### 8.14 Internacionalização
- [ ] Suportar PT-BR e EN
- [ ] Usar react-i18next

#### 8.15 Performance Monitoring
- [ ] Medir tempo de operações críticas
- [ ] Alertar se operação tomar > X segundos
- [ ] Usar console.time/timeEnd ou biblioteca especializada

---

## 9. TECNOLOGIAS E DEPENDÊNCIAS

### 9.1 Core
```json
{
  "react-native": "^0.73.0",
  "expo": "^50.0.0",
  "typescript": "^5.0.0"
}
```

### 9.2 Banco de Dados
```json
{
  "expo-sqlite": "^13.0.0",
  "sql.js": "^1.8.0" // Optional: para queries mais complexas
}
```

### 9.3 State Management
```json
{
  "@reduxjs/toolkit": "^1.9.0",
  "react-redux": "^8.1.0"
}
```

### 9.4 Navegação
```json
{
  "@react-navigation/native": "^6.0.0",
  "@react-navigation/bottom-tabs": "^6.0.0",
  "@react-navigation/stack": "^6.0.0",
  "react-native-screens": "^3.0.0",
  "react-native-safe-area-context": "^4.0.0"
}
```

### 9.5 HTTP & Async
```json
{
  "axios": "^1.6.0",
  "expo-network": "^5.0.0",
  "@react-native-async-storage/async-storage": "^1.21.0"
}
```

### 9.6 Segurança
```json
{
  "expo-secure-store": "^12.0.0",
  "react-native-keychain": "^8.0.0"
}
```

### 9.7 UI & UX
```json
{
  "react-native-elements": "^3.4.0",
  "react-native-gesture-handler": "^2.0.0",
  "react-native-reanimated": "^3.0.0"
}
```

### 9.8 Câmera & Mídia
```json
{
  "expo-camera": "^13.0.0",
  "expo-image-picker": "^14.0.0",
  "expo-media-library": "^15.0.0"
}
```

### 9.9 Utility
```json
{
  "date-fns": "^2.30.0",
  "uuid": "^9.0.0",
  "lodash": "^4.17.0"
}
```

---

## 10. ROADMAP DE DESENVOLVIMENTO

### Fase 1: Setup e Estrutura (1-2 semanas)
- [ ] Inicializar projeto com Expo
- [ ] Configurar TypeScript
- [ ] Setup SQLite com schema básico
- [ ] Configurar Redux
- [ ] Estrutura de navegação
- [ ] Setup de API client

### Fase 2: Autenticação (1 semana)
- [ ] Tela de Login
- [ ] Integração com backend
- [ ] Persistência de tokens
- [ ] Logout
- [ ] Refresh token automático

### Fase 3: Funcionalidades Core (2-3 semanas)
- [ ] Dashboard
- [ ] Lista de projetos
- [ ] Detalhes de projeto
- [ ] Lista de despesas
- [ ] Formulário de nova despesa

### Fase 4: Sincronização (2 semanas)
- [ ] Sync_queue implementada
- [ ] Pull de dados do backend
- [ ] Push de dados pendentes
- [ ] Detecção de conectividade
- [ ] Retry logic

### Fase 5: Polimento (1-2 semanas)
- [ ] Tratamento de erros
- [ ] Loading states
- [ ] Validações
- [ ] UI/UX refinement
- [ ] Testes básicos

### Fase 6: Câmera & Mídia (1 semana)
- [ ] Integração com câmera
- [ ] Upload de imagens
- [ ] Galeria de fotos

### Fase 7: Deploy (1 semana)
- [ ] Build para iOS/Android
- [ ] Testes em dispositivos reais
- [ ] Deploy na App Store/Google Play
- [ ] Monitoramento e ajustes

**Timeline Total Estimado:** 9-11 semanas

---

## 11. TESTES E QUALIDADE

### 11.1 Testes Unitários
```typescript
// exemplo: services/database.test.ts
describe('Database Service', () => {
  it('should save expense locally', async () => {
    const expense = { id: '1', amount: 100 };
    await db.saveExpense(expense);
    const saved = await db.getExpense('1');
    expect(saved).toEqual(expense);
  });
});
```

### 11.2 Testes de Integração
- Testar fluxo completo: login → criar despesa → sincronizar
- Testar offline/online transitions
- Testar conflitos de sincronização

### 11.3 Testes de Performance
- Tempo de abertura da app
- Tempo de listar 1000 despesas
- Tamanho do SQLite após 10k operações
- Uso de memória

### 11.4 Testes Manuais
- Testar em dispositivos reais (iOS + Android)
- Testar com dados muito grandes
- Testar desconexões abruptas
- Testar com storage quase cheio

---

## 12. DEPLOYMENT E DISTRIBUIÇÃO

### 12.1 Build para Produção
```bash
# iOS
eas build --platform ios --auto-submit

# Android
eas build --platform android --auto-submit
```

### 12.2 Configuração do .env
```
REACT_APP_API_URL=https://api.buildflow.com
REACT_APP_ENV=production
REACT_APP_LOG_LEVEL=warn
```

### 12.3 Release Notes
- Documentar mudanças para cada versão
- Comunicar com usuários sobre breaking changes
- Planejar rollout gradual (staged rollout)

---

## 13. MONITORAMENTO E MANUTENÇÃO

### 13.1 Logs e Observabilidade
- Usar Sentry para crash reporting
- Implementar logging estruturado
- Monitorar taxa de sincronização bem-sucedida

### 13.2 Métricas Importantes
- Taxa de crash
- Taxa de erro de sincronização
- Tempo médio de operações críticas
- Tamanho médio do SQLite
- Retenção de usuários

### 13.3 Suporte
- Documentação para usuários
- FAQ com problemas comuns
- Canal de feedback/bug reports

---

## 14. CHECKLIST DE LANÇAMENTO

Antes de ir para produção:

- [ ] Todos os dados em SQLite são salvos com _synced/ID corretamente
- [ ] Sync_queue nunca perde dados
- [ ] Tokens não são armazenados em lugar inseguro
- [ ] App funciona offline (criar despesa, mudar status tarefa)
- [ ] App sincroniza corretamente ao voltar online
- [ ] Conflitos de dados são tratados
- [ ] Erros de API são tratados graciosamente
- [ ] UI indica status de sincronização
- [ ] Performance é aceitável (< 2s para operações críticas)
- [ ] Testar em Android e iOS reais
- [ ] Testar com rede lenta/instável
- [ ] Build otimizado (tamanho < 150MB)
- [ ] Todas as strings são traduzíveis
- [ ] Privacy policy pronta
- [ ] Terms of service prontos
- [ ] Analytics implementado
- [ ] Crash reporting implementado
- [ ] Documentação de API consumida pronta
- [ ] Plano de rollback definido

---

## 15. REFERÊNCIAS E RECURSOS

### Documentação
- [React Native Docs](https://reactnative.dev)
- [Expo Documentation](https://docs.expo.dev)
- [SQLite Documentation](https://www.sqlite.org/docs.html)
- [React Navigation](https://reactnavigation.org)

### Bibliotecas Recomendadas
- [Redux Toolkit](https://redux-toolkit.js.org)
- [Axios](https://axios-http.com)
- [Date-fns](https://date-fns.org)

### Best Practices
- [Offline-First Architecture](https://offlinefirst.org)
- [Mobile Security Checklist](https://owasp.org/www-project-mobile-security/)
- [React Native Performance](https://reactnative.dev/docs/performance)

---

**Próximo Passo:** Começar com o setup inicial do projeto Expo e estruturação do banco de dados.
