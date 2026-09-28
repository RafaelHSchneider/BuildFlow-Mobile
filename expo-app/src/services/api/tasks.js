import { api } from './base';

export const tasks = {
  getAll: (phaseId) =>
    api.get(phaseId ? `/tasks?phase_id=${phaseId}` : '/tasks'),

  getById: (id) =>
    api.get(`/tasks/${id}`),

  create: (data) =>
    api.post('/tasks', data),

  update: (id, data) =>
    api.patch(`/tasks/${id}`, data),

  delete: (id) =>
    api.delete(`/tasks/${id}`),
};
