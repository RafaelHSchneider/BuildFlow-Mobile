import NetInfo from '@react-native-community/netinfo';

let isOnline = true;
const listeners = new Set();

// Inicia monitoramento de rede
NetInfo.addEventListener((state) => {
  const online = Boolean(state.isConnected && state.isInternetReachable !== false);
  if (online !== isOnline) {
    isOnline = online;
    listeners.forEach((listener) => {
      try {
        listener(isOnline);
      } catch (e) {
        console.warn('[NetworkStatus] Erro no listener:', e);
      }
    });
  }
});

export const networkStatus = {
  /**
   * Retorna o estado síncrono atual da conexão
   */
  getIsOnline: () => isOnline,

  /**
   * Consulta o estado fresco assincronamente
   */
  async checkConnection() {
    const state = await NetInfo.fetch();
    isOnline = Boolean(state.isConnected && state.isInternetReachable !== false);
    return isOnline;
  },

  /**
   * Registra um callback para ser notificado quando a conexão mudar
   */
  subscribe(callback) {
    listeners.add(callback);
    return () => listeners.delete(callback);
  },
};
