import { api } from './base';

export const expenses = {
  getAll: (params = {}) => {
    let query = '';
    if (params.taskId) query = `?task_id=${params.taskId}`;
    else if (params.projectId) query = `?project_id=${params.projectId}`;
    return api.get(`/expenses${query}`);
  },

  getById: (id) =>
    api.get(`/expenses/${id}`),

  create: (data) =>
    api.post('/expenses', data),

  update: (id, data) =>
    api.patch(`/expenses/${id}`, data),

  delete: (id) =>
    api.delete(`/expenses/${id}`),
};
