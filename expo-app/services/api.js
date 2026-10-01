// Configuração da API
import axios from 'axios';

export const API_BASE_URL = axios.create({
  // Use a URL com HTTPS fornecida pelo Render (sem barra no final)
  baseURL: 'https://backend-buildflow.onrender.com',
  timeout: 60000, // 60 segundos (importante para o cold start do Render!)
});

let authToken = null;

export const setAuthToken = (token) => {
  authToken = token;
};

export const clearAuthToken = () => {
  authToken = null;
};

export const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Add authorization header if token exists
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
      console.error(`[API Error] ${response.status}:`, responseData);
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return responseData;
  } catch (error) {
    console.error('Erro na requisição:', error.message);
    throw error;
  }
};

// Exemplo de funções específicas
export const api = {
  // GET
  get: (endpoint) => apiCall(endpoint, { method: 'GET' }),

  // POST
  post: (endpoint, body) => apiCall(endpoint, { method: 'POST', body }),

  // PUT
  put: (endpoint, body) => apiCall(endpoint, { method: 'PUT', body }),

  // PATCH
  patch: (endpoint, body) => apiCall(endpoint, { method: 'PATCH', body }),

  // DELETE
  delete: (endpoint) => apiCall(endpoint, { method: 'DELETE' }),
};

// Funções de autenticação
export const auth = {
  login: (email, password) => api.post('/auth/login', { email, password }),
};

// Funções de clientes
export const customers = {
  getAll: () => api.get('/customers'),
  getById: (id) => api.get(`/customers/${id}`),
  create: (data) => api.post('/customers', data),
  update: (id, data) => api.put(`/customers/${id}`, data),
  delete: (id) => api.delete(`/customers/${id}`),
};

// Funções de usuários
export const users = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.patch(`/users/${id}`, data),
  toggleActive: (id) => api.patch(`/users/${id}/toggle-active`, {}),
  delete: (id) => api.delete(`/users/${id}`),
};
