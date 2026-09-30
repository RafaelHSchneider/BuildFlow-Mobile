# Plano de Implementação: Persistência de Sessão e Expansão do Token JWT

**Projeto:** BuildFlow Mobile  
**Objetivo:** Aumentar a validade do Token JWT para 15 dias no Backend e implementar a persistência segura de sessão no Mobile com `expo-secure-store` (Expo SDK 57).  
**Status:** Pronto para Execução  

---

## 1. Visão Geral e Justificativa

No cenário atual:
1. O backend emite tokens com expiração de **1 hora** (`expiresIn: '1h'`).
2. O aplicativo mobile armazena o token **apenas em memória RAM**, perdendo a sessão ao fechar o app.
3. Isso força os usuários de campo (engenheiros e mestres de obra) a digitarem credenciais frequentemente e impede o uso do app quando iniciam o expediente em locais sem sinal de internet.

Com esta implementação:
- O token passará a ser válido por **15 dias** (configurável via variável de ambiente no backend).
- O aplicativo salvará o token criptografado via hardware (**Android Keystore** e **iOS Keychain**) usando a biblioteca oficial `expo-secure-store`.
- Ao abrir o app, se houver um token válido em disco, o aplicativo entrará diretamente na interface, carregando instantaneamente os dados do SQLite local mesmo sem conexão de rede.
- O backend continuará protegido: caso o usuário seja desativado (`is_active = false`), a estratégia JWT do NestJS rejeitará as requisições com status `401 Unauthorized`, e o mobile efetuará o logout automático limpando o token.

---

## 2. Escopo das Alterações

### 2.1. Backend (NestJS + Prisma)
- **Arquivo `.env`**: Adicionar a chave `JWT_EXPIRES_IN="15d"`.
- **Arquivo `src/auth/auth.module.ts`**: Alterar o `JwtModule.register` para ler dinamicamente `process.env.JWT_EXPIRES_IN` com fallback seguro para `'15d'`.

### 2.2. Frontend Mobile (Expo SDK 57)
- **Dependência**: Instalar `expo-secure-store` compatível com Expo SDK 57 via `npx expo install expo-secure-store`.
- **Configuração (`app.json`)**: Declarar o plugin `"expo-secure-store"` com suporte ao backup do Android.
- **Serviço de Armazenamento Seguro (`src/services/storage.js`)**: Criar módulo utilitário isolado para operações com `SecureStore` (salvar token, obter token, salvar usuário, remover dados da sessão) com tratamento robusto de erros.
- **Contexto de Autenticação (`src/context/AuthContext.js`)**:
  - Adicionar estado `isInitializing` para controlar o carregamento inicial da sessão.
  - Implementar leitura do token no ciclo de inicialização (`useEffect`). Se existir token salvo, reidratar `api.setAuthToken()` e marcar `isLoggedIn = true`.
  - Atualizar o método `login()` para persistir o token e dados básicos no `SecureStore`.
  - Atualizar o método `logout()` para expurgar a sessão do `SecureStore`.
- **Interpretação de Token Inválido/Expirado (`src/services/api/base.js`)**:
  - Interceptar erros HTTP 401 e disparar limpeza de sessão caso o backend invalide o token (ex: usuário desativado ou token expirado após 15 dias).
- **Navegação (`src/navigation/RootNavigator.js`)**:
  - Exibir um indicador de carregamento discreto enquanto `isInitializing` estiver ativo, evitando que a tela de login pisque antes de entrar na tela inicial.

---

## 3. Arquitetura do Fluxo de Autenticação Persistente

```
                          [Inicialização do App]
                                    │
                                    ▼
                     Existe token no SecureStore?
                                ╱       ╲
                              Sim       Não
                              ╱           ╲
                             ▼             ▼
                 Reidrata API Client     Renderiza tela
                 e vai para Dashboard      de Login
                         │
                         ▼
        ┌────────────────────────────────────────────────┐
        │  Usuário opera offline ou online normalmente   │
        └────────────────────────────────────────────────┘
                         │
                         ▼ (Ao conectar com o backend)
                 Requisição HTTP à API
                         │
        ┌────────────────┴───────────────┐
        ▼                                ▼
   Status 200 OK                  Status 401 Unauthorized
 (Token válido e ativo)       (Token expirou ou is_active=false)
                                         │
                                         ▼
                               Expurga SecureStore
                              e redireciona para Login
```

---

## 4. Plano Passo a Passo de Execução

### Fase 1: Atualização do Backend (NestJS)
1. **Editar `backend/.env`**:
   ```env
   JWT_EXPIRES_IN="15d"
   ```
2. **Editar `backend/src/auth/auth.module.ts`**:
   ```typescript
   JwtModule.register({
     secret: process.env.JWT_SECRET,
     signOptions: { expiresIn: (process.env.JWT_EXPIRES_IN as any) || '15d' },
   }),
   ```
3. O servidor em execução com `start:dev` recompilará automaticamente com a nova configuração.

---

### Fase 2: Instalação e Configuração no Mobile (Expo SDK 57)
1. **Instalar a biblioteca**:
   Executar no terminal do `expo-app`:
   ```bash
   npx expo install expo-secure-store
   ```
2. **Atualizar `app.json`**:
   Incluir nas configurações de plugins:
   ```json
   "plugins": [
     [
       "expo-secure-store",
       {
         "configureAndroidBackup": true
       }
     ]
   ]
   ```

---

### Fase 3: Criação do Utilitário de Storage (`src/services/storage.js`)
Criar o arquivo com funções encapsuladas e chaves padronizadas:
- `STORAGE_KEYS = { TOKEN: 'auth_token', USER: 'auth_user' }`
- `setAuthSession(token, user)`: Salva token e usuário serializado.
- `getAuthSession()`: Retorna `{ token, user }` ou `null`.
- `clearAuthSession()`: Remove as chaves com segurança.

---

### Fase 4: Integração no `AuthContext.js` e `RootNavigator.js`
1. **Em `AuthContext.js`**:
   - Adicionar `isInitializing: true` no estado inicial.
   - Criar `useEffect` assíncrono que chama `getAuthSession()`.
   - Se encontrar sessão:
     - `api.setAuthToken(session.token)`
     - `setUser(session.user)`
     - `setIsLoggedIn(true)`
   - No `finally`, setar `isInitializing(false)`.
   - No `login()`, chamar `setAuthSession(token, user)`.
   - No `logout()`, chamar `clearAuthSession()`.

2. **Em `RootNavigator.js`**:
   - Consumir `isInitializing`.
   - Se `isInitializing === true`, renderizar um `View` com `ActivityIndicator` em tema discreto correspondente ao design system.

3. **Em `src/services/api/base.js`**:
   - Se a resposta HTTP for `401 Unauthorized`, invocar callback de sessão expirada para que o app limpe os dados locais e retorne à tela de login.

---

## 5. Matriz de Testes e Validação

| Cenário de Teste | Ação Executada | Resultado Esperado |
| :--- | :--- | :--- |
| **1. Login Online** | Digitar credenciais válidas com internet ligada | Login efetuado com sucesso; token de 15 dias gravado no SecureStore. |
| **2. Reinicialização do App (Online)** | Fechar completamente o app e reabri-lo | App abre direto no Dashboard sem pedir senha e sem piscar tela de login. |
| **3. Reinicialização do App (Offline)** | Colocar o celular em Modo Avião e abrir o app | App abre direto no Dashboard, carrega clientes/obras do SQLite local e exibe barra laranja "Modo Offline". |
| **4. Logout Voluntário** | Abrir Sidebar e clicar em "Sair" | App limpa o SecureStore, limpa a memória RAM e redireciona para a tela de Login. Reabrir o app permanece no Login. |
| **5. Bloqueio por Usuário Desativado** | Mudar `is_active = false` no backend enquanto o app está logado | Próxima requisição recebe 401, o app detecta a revogação, limpa a sessão e força o retorno à tela de login com aviso amigável. |

---

## 6. Critérios de Conclusão (Definition of Done)

- [ ] Backend emitindo JWT com `exp` de 15 dias.
- [ ] `expo-secure-store` instalado e configurado no `package.json` e `app.json`.
- [ ] Módulo `src/services/storage.js` criado e testado.
- [ ] `AuthContext.js` reidratando a sessão automaticamente no arranque.
- [ ] Fechar e reabrir o app mantém o usuário logado (online e offline).
- [ ] Logout limpa os dados do dispositivo.
- [ ] Rejeição por 401 do backend desloga o usuário de forma graciosa.
