import { api } from './base';

export const materials = {
  getAll: () =>
    api.get('/materials'),

  getById: (id) =>
    api.get(`/materials/${id}`),

  create: (data) =>
    api.post('/materials', data),

  update: (id, data) =>
    api.patch(`/materials/${id}`, data),

  delete: (id) =>
    api.delete(`/materials/${id}`),
};
