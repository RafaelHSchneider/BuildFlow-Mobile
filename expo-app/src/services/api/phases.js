import { api } from './base';

export const phases = {
  getAll: (projectId) =>
    api.get(projectId ? `/phases?project_id=${projectId}` : '/phases'),

  getById: (id) =>
    api.get(`/phases/${id}`),

  create: (data) =>
    api.post('/phases', data),

  update: (id, data) =>
    api.patch(`/phases/${id}`, data),

  delete: (id) =>
    api.delete(`/phases/${id}`),
};
