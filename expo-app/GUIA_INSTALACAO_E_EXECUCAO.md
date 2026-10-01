# Guia de Instalação e Execução: BuildFlow Mobile (com Backend no Render)

Este guia orienta o processo completo para clonar o repositório do GitHub, preparar o ambiente e rodar o aplicativo **BuildFlow Mobile** no celular ou emulador, integrado ao backend hospedado no **Render**.

---

## 📋 1. Pré-requisitos

Antes de iniciar, certifique-se de ter os seguintes programas instalados:

1. **[Node.js](https://nodejs.org/)** (versão LTS recomendada: 18, 20 ou 22) e gerenciador de pacotes **npm**.
   - Para verificar as versões instaladas no seu terminal:
     ```bash
     node -v
     npm -v
     ```
2. **[Git](https://git-scm.com/)** instalado na máquina.
3. No smartphone (**Android** ou **iPhone**):
   - Instale o aplicativo **Expo Go**:
     - [Expo Go na Google Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)
     - [Expo Go na Apple App Store](https://apps.apple.com/app/expo-go/id982107779)

---

## 📥 2. Clonar o Repositório do GitHub

Abra o terminal (Prompt de Comando, PowerShell ou Git Bash) e clone o repositório:

```bash
git clone https://github.com/RafaelHSchneider/BuildFlow-Mobile.git
```

> **Alternativa sem Git CLI:** Acesse a página do repositório no GitHub, clique no botão **Code** > **Download ZIP** e descompacte a pasta no seu computador.

---

## 📂 3. Acessar a Pasta do Aplicativo Mobile

O código do aplicativo React Native/Expo está localizado dentro do diretório `expo-app`:

```bash
cd BuildFlow-Mobile/expo-app
```

---

## 📦 4. Instalar as Dependências

Dentro da pasta `expo-app`, execute o comando:

```bash
npm install
```

Esse comando instalará todas as dependências do projeto (Expo SDK 57, React Native, SQLite local, Secure Store, NetInfo, etc.).

---

## 🌐 5. Configuração do Backend (Render)

A URL da API no Render já vem pré-configurada por padrão no arquivo `src/services/api/base.js`:

```javascript
const API_BASE_URL = 'https://backend-buildflow.onrender.com';
```

> [!IMPORTANT]
> **Atenção ao Cold Start do Render (Plano Free):**
> No plano gratuito do Render, a instância do servidor entra em modo de suspensão (*sleep*) após 15 minutos de inatividade.
> A primeira requisição para "acordar" o servidor pode levar entre **30 e 60 segundos**.
> 
> **Recomendação:** Antes de abrir o app e tentar fazer login, acesse `https://backend-buildflow.onrender.com` no navegador do celular ou do computador para garantir que a API já esteja acordada.

---

## 🚀 6. Iniciar o Servidor Expo

No terminal, dentro de `expo-app`, execute:

```bash
npx expo start
```

O Metro Bundler será iniciado e exibirá um **QR Code** no terminal.

---

## 📱 7. Como Rodar no Celular ou Emulador

### Opção A: Celular Físico com Expo Go (Recomendado)

1. Certifique-se de que o computador e o smartphone estão conectados na **mesma rede Wi-Fi**.
2. **No Android:**
   - Abra o aplicativo **Expo Go**.
   - Toque em **"Scan QR Code"** e aponte para o QR Code no terminal.
3. **No iPhone (iOS):**
   - Abra o aplicativo padrão da **Câmera**.
   - Aponte para o QR Code e toque na notificação para abrir o projeto no **Expo Go**.

> [!TIP]
> Se o celular e o computador estiverem em redes Wi-Fi diferentes ou se o roteador bloquear conexões entre dispositivos locais, use o modo túnel:
> ```bash
> npx expo start --tunnel
> ```

### Opção B: Emulador Android / Simulador iOS

- **Android Studio (Emulador):** Com o emulador aberto, pressione a tecla `a` no terminal do Expo.
- **iOS Simulator (macOS):** Com o simulador aberto, pressione a tecla `i` no terminal do Expo.

---

## 🔑 8. Login e Uso

1. Assim que o aplicativo carregar, utilize seu **e-mail e senha** cadastrados no sistema BuildFlow.
2. Ao autenticar com sucesso:
   - Os dados (projetos, etapas, clientes, despesas) serão baixados para o banco **SQLite local**.
   - A persistência segura do token permitirá reabrir o app sem necessidade de digitar credenciais novamente.
   - O aplicativo continuará funcionando mesmo se você perder a conexão com a internet (**Offline-First**).

---

## 🛠️ 9. Solução de Problemas Comuns (Troubleshooting)

| Problema | Causa Provável | Solução |
| :--- | :--- | :--- |
| **"Network Error" / Demora no login** | O backend no Render estava em suspensão (*cold start*). | Aguarde até 60 segundos na primeira requisição ou abra a URL no navegador para acordar a API. |
| **Expo Go não conecta ao PC** | Bloqueio de rede local/firewall no Wi-Fi. | Execute `npx expo start --tunnel`. Se for a primeira vez, o Expo solicitará a instalação do `@expo/ngrok`. |
| **Cache do Metro travado** | Arquivos antigos em cache após atualizações. | Interrompa o processo (`Ctrl + C`) e rode: `npx expo start -c`. |
| **Erro de versão incompatível no Expo Go** | Versão desatualizada do app Expo Go na loja. | Atualize o **Expo Go** pela Play Store ou App Store para garantir suporte ao SDK do projeto. |
