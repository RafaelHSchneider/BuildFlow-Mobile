import { api } from './base';

export const users = {
  getAll: () => 
    api.get('/users'),
  
  getById: (id) => 
    api.get(`/users/${id}`),
  
  create: (data) => 
    api.post('/users', data),
  
  update: (id, data) => 
    api.patch(`/users/${id}`, data),
  
  toggleActive: (id) => 
    api.patch(`/users/${id}/toggle-active`, {}),
  
  delete: (id) => 
    api.delete(`/users/${id}`),
};
