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
  
  changePassword: (id, current_password, new_password) =>
    api.patch(`/users/${id}/password`, { current_password, new_password }),

  delete: (id) => 
    api.delete(`/users/${id}`),
};
