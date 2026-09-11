// Configuração da API
const API_BASE_URL = 'http://192.168.3.10:3000';

export const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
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
