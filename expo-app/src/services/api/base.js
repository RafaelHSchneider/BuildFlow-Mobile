// Configuração da API
const API_BASE_URL = 'https://backend-buildflow.onrender.com';

let authToken = null;
let unauthorizedHandler = null;

export const setAuthToken = (token) => {
  authToken = token;
};

export const clearAuthToken = () => {
  authToken = null;
};

export const getAuthToken = () => {
  return authToken;
};

export const setOnUnauthorized = (handler) => {
  unauthorizedHandler = handler;
};

export const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Adicionar header de autorização se houver token
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    const body = options.body ? JSON.stringify(options.body) : undefined;

    console.log(`[API] ${options.method || 'GET'} ${url}`, body ? JSON.parse(body) : '');

    const response = await fetch(url, {
      method: options.method || 'GET',
      headers,
      body,
    });

    const responseData = await response.json();

    if (!response.ok) {
      if (response.status === 403) {
        console.warn(`[API 403 Forbidden] Acesso não autorizado pelo backend em ${options.method || 'GET'} ${endpoint}:`, responseData?.message || responseData);
      } else {
        console.error(`[API Error] ${response.status}:`, responseData);
      }

      if (response.status === 401 && typeof unauthorizedHandler === 'function') {
        unauthorizedHandler(responseData);
      }

      const serverMessage = Array.isArray(responseData?.message)
        ? responseData.message.join('; ')
        : responseData?.message || `HTTP error! status: ${response.status}`;
      const error = new Error(serverMessage);
      error.status = response.status;
      error.data = responseData;
      throw error;
    }

    return responseData;
  } catch (error) {
    if (error.status !== 403) {
      console.error('Erro na requisição:', error.message);
    }
    throw error;
  }
};

// Helpers para métodos HTTP
export const api = {
  get: (endpoint) => apiCall(endpoint, { method: 'GET' }),
  post: (endpoint, body) => apiCall(endpoint, { method: 'POST', body }),
  put: (endpoint, body) => apiCall(endpoint, { method: 'PUT', body }),
  patch: (endpoint, body) => apiCall(endpoint, { method: 'PATCH', body }),
  delete: (endpoint) => apiCall(endpoint, { method: 'DELETE' }),
};
