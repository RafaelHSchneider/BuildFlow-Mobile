import * as SecureStore from 'expo-secure-store';

const STORAGE_KEYS = {
  TOKEN: 'buildflow_auth_token',
  USER: 'buildflow_auth_user',
};

/**
 * Salva a sessão de autenticação (token e dados do usuário) no SecureStore de forma criptografada.
 * @param {string} token - Token JWT retornado pelo backend
 * @param {object} user - Dados do usuário (email, role, name, id)
 */
export async function setAuthSession(token, user) {
  try {
    if (token) {
      await SecureStore.setItemAsync(STORAGE_KEYS.TOKEN, token);
    }
    if (user) {
      await SecureStore.setItemAsync(STORAGE_KEYS.USER, JSON.stringify(user));
    }
  } catch (error) {
    console.error('[Storage] Erro ao salvar sessão no SecureStore:', error);
    throw error;
  }
}

function parseJwt(token) {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length < 2) return null;
    let base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    const raw = typeof atob === 'function' ? atob(base64) : '';
    let result = '';
    for (let i = 0; i < raw.length; i++) {
      result += '%' + ('00' + raw.charCodeAt(i).toString(16)).slice(-2);
    }
    return JSON.parse(decodeURIComponent(result));
  } catch (e) {
    try {
      const raw = typeof atob === 'function' ? atob(token.split('.')[1]) : '';
      return JSON.parse(raw);
    } catch (e2) {
      return null;
    }
  }
}

/**
 * Recupera a sessão gravada no SecureStore.
 * @returns {Promise<{token: string, user: object|null}|null>}
 */
export async function getAuthSession() {
  try {
    const token = await SecureStore.getItemAsync(STORAGE_KEYS.TOKEN);
    if (!token) {
      return null;
    }

    const userJson = await SecureStore.getItemAsync(STORAGE_KEYS.USER);
    let user = null;
    if (userJson) {
      try {
        user = JSON.parse(userJson);
      } catch (parseError) {
        console.warn('[Storage] Erro ao deserializar usuário:', parseError);
      }
    }

    // Se o user gravado não tiver id ou role, extrai do payload do JWT
    const jwtPayload = parseJwt(token);
    if (jwtPayload) {
      user = {
        id: jwtPayload.sub,
        email: jwtPayload.email,
        role: jwtPayload.role ? String(jwtPayload.role).toUpperCase() : undefined,
        ...(user || {}),
      };
    }

    return { token, user };
  } catch (error) {
    console.error('[Storage] Erro ao ler sessão do SecureStore:', error);
    return null;
  }
}

/**
 * Remove o token e os dados do usuário do SecureStore (Logout).
 */
export async function clearAuthSession() {
  try {
    await SecureStore.deleteItemAsync(STORAGE_KEYS.TOKEN);
    await SecureStore.deleteItemAsync(STORAGE_KEYS.USER);
  } catch (error) {
    console.error('[Storage] Erro ao remover sessão do SecureStore:', error);
  }
}
