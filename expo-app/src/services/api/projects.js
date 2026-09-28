import { api } from './base';

export const projects = {
  getAll: (status) =>
    api.get(status ? `/projects?status=${status}` : '/projects'),

  getById: (id) =>
    api.get(`/projects/${id}`),

  create: (data) =>
    api.post('/projects', data),

  update: (id, data) =>
    api.patch(`/projects/${id}`, data),

  delete: (id) =>
    api.delete(`/projects/${id}`),
};
