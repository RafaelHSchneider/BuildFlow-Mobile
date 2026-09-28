import {
  syncQueueRepository,
  customerRepository,
  userRepository,
  projectRepository,
  phaseRepository,
  taskRepository,
  expenseRepository,
} from '../database/repositories';
import * as api from '../services/api';

/**
 * Sanitizadores de payload para garantir estrita conformidade com os DTOs do NestJS.
 * Isso evita rejeição 400 por campos não autorizados (ValidationPipe forbidNonWhitelisted: true).
 */
const sanitizeUser = (payload, isUpdate = false) => {
  const clean = {};
  if (payload.name !== undefined) clean.name = String(payload.name).trim();
  if (payload.crea !== undefined) clean.crea = String(payload.crea).trim();
  if (payload.phone !== undefined) clean.phone = payload.phone ? String(payload.phone).trim() : undefined;
  if (payload.email !== undefined) clean.email = String(payload.email).trim();
  if (payload.role !== undefined) clean.role = payload.role;
  if (payload.is_active !== undefined) clean.is_active = Boolean(payload.is_active);
  if (!isUpdate && payload.password) clean.password = String(payload.password);
  return clean;
};

const sanitizeCustomer = (payload) => {
  const clean = {};
  if (payload.name !== undefined) clean.name = String(payload.name).trim();
  if (payload.cpf !== undefined) clean.cpf = String(payload.cpf).trim();
  if (payload.phone !== undefined) clean.phone = String(payload.phone).trim();
  if (payload.email !== undefined) clean.email = String(payload.email).trim();
  if (payload.address !== undefined) {
    clean.address = typeof payload.address === 'object'
      ? JSON.stringify(payload.address)
      : String(payload.address).trim();
  }
  return clean;
};

const sanitizeProject = (payload) => {
  const clean = {};
  if (payload.name !== undefined) clean.name = String(payload.name).trim();
  if (payload.description !== undefined && payload.description !== null) {
    clean.description = String(payload.description).trim();
  }
  if (payload.status !== undefined) clean.status = payload.status;
  if (payload.start_date !== undefined) clean.start_date = new Date(payload.start_date).toISOString();
  if (payload.estimated_date) clean.estimated_date = new Date(payload.estimated_date).toISOString();
  if (payload.completion_date) clean.completion_date = new Date(payload.completion_date).toISOString();
  if (payload.address) clean.address = String(payload.address).trim();
  if (payload.city) clean.city = String(payload.city).trim();
  if (payload.zip_code) clean.zip_code = String(payload.zip_code).trim();
  if (payload.total_value !== undefined) clean.total_value = Number(payload.total_value) || 0;
  if (payload.customer_id) clean.customer_id = Number(payload.customer_id);
  if (payload.user_id) clean.user_id = Number(payload.user_id);
  return clean;
};

const sanitizePhase = (payload) => {
  const clean = {};
  if (payload.name !== undefined) clean.name = String(payload.name).trim();
  if (payload.description !== undefined && payload.description !== null) {
    clean.description = String(payload.description).trim();
  }
  if (payload.status !== undefined) clean.status = payload.status;
  if (payload.start_date) clean.start_date = new Date(payload.start_date).toISOString();
  if (payload.completion_date) clean.completion_date = new Date(payload.completion_date).toISOString();
  if (payload.project_id) clean.project_id = Number(payload.project_id);
  return clean;
};

const sanitizeTask = (payload) => {
  const clean = {};
  if (payload.name !== undefined) clean.name = String(payload.name).trim();
  if (payload.description !== undefined && payload.description !== null) {
    clean.description = String(payload.description).trim();
  }
  if (payload.estimated_date) clean.estimated_date = new Date(payload.estimated_date).toISOString();
  if (payload.completion_date) clean.completion_date = new Date(payload.completion_date).toISOString();
  if (payload.phase_id) clean.phase_id = Number(payload.phase_id);
  return clean;
};

const sanitizeExpense = (payload) => {
  const clean = {};
  if (payload.description !== undefined && payload.description !== null) {
    clean.description = String(payload.description).trim();
  }
  if (payload.value !== undefined) clean.value = Number(payload.value) || 0;
  if (payload.expense_date !== undefined) clean.expense_date = new Date(payload.expense_date).toISOString();
  if (payload.type !== undefined) clean.type = payload.type;
  if (payload.task_id) clean.task_id = Number(payload.task_id);
  return clean;
};

/**
 * Processador da fila de sincronização (Push Engine)
 * Executa as operações offline pendentes contra a API do backend
 */
export const syncWorker = {
  async processQueue() {
    const queueItems = await syncQueueRepository.peek(50);
    if (queueItems.length === 0) return { processed: 0, errors: 0 };

    let processedCount = 0;
    let errorCount = 0;

    for (const item of queueItems) {
      try {
        await this.processItem(item);
        await syncQueueRepository.remove(item.id);
        processedCount++;
      } catch (err) {
        errorCount++;
        console.warn(
          `[SyncWorker] Falha ao processar item #${item.id} (${item.entity} ${item.action}):`,
          err.message
        );
        await syncQueueRepository.markFailed(item.id, err.message);

        // Se for erro de rede (offline), interrompe a fila para não queimar tentativas
        if (err.message?.includes('Network') || err.message?.includes('Failed to fetch')) {
          break;
        }
      }
    }

    return { processed: processedCount, errors: errorCount };
  },

  async processItem(item) {
    const { entity, action, local_id, server_id, payload } = item;

    switch (entity) {
      case 'customers':
        await this.handleCustomer(action, local_id, server_id, payload);
        break;

      case 'users':
        await this.handleUser(action, local_id, server_id, payload);
        break;

      case 'projects':
        await this.handleProject(action, local_id, server_id, payload);
        break;

      case 'phases':
        await this.handlePhase(action, local_id, server_id, payload);
        break;

      case 'tasks':
        await this.handleTask(action, local_id, server_id, payload);
        break;

      case 'expenses':
        await this.handleExpense(action, local_id, server_id, payload);
        break;

      default:
        console.warn(`[SyncWorker] Entidade desconhecida: ${entity}`);
    }
  },

  async handleCustomer(action, localId, serverId, payload) {
    if (action === 'CREATE') {
      const cleanData = sanitizeCustomer(payload);
      const created = await api.customers.create(cleanData);
      if (created?.id) {
        await customerRepository.resolveServerId(localId, created.id);
      }
    } else if (action === 'UPDATE') {
      const cleanData = sanitizeCustomer(payload);
      await api.customers.update(serverId, cleanData);
    } else if (action === 'DELETE') {
      try {
        await api.customers.delete(serverId);
      } catch (e) {
        if (!e.message?.includes('404')) throw e;
      }
    }
  },

  async handleUser(action, localId, serverId, payload) {
    if (action === 'CREATE') {
      const cleanData = sanitizeUser(payload, false);
      const created = await api.users.create(cleanData);
      if (created?.id) {
        await userRepository.resolveServerId(localId, created.id);
      }
    } else if (action === 'UPDATE') {
      const cleanData = sanitizeUser(payload, true);
      await api.users.update(serverId, cleanData);
    } else if (action === 'TOGGLE_ACTIVE') {
      await api.users.toggleActive(serverId);
    } else if (action === 'DELETE') {
      try {
        await api.users.delete(serverId);
      } catch (e) {
        if (!e.message?.includes('404')) throw e;
      }
    }
  },

  async handleProject(action, localId, serverId, payload) {
    if (action === 'CREATE') {
      const cleanData = sanitizeProject(payload);
      const created = await api.projects.create(cleanData);
      if (created?.id) {
        await projectRepository.resolveServerId(localId, created.id, payload.id);
      }
    } else if (action === 'UPDATE') {
      const cleanData = sanitizeProject(payload);
      await api.projects.update(serverId, cleanData);
    } else if (action === 'DELETE') {
      try {
        await api.projects.delete(serverId);
      } catch (e) {
        if (!e.message?.includes('404')) throw e;
      }
    }
  },

  async handlePhase(action, localId, serverId, payload) {
    if (action === 'CREATE') {
      const cleanData = sanitizePhase(payload);
      const created = await api.phases.create(cleanData);
      if (created?.id) {
        await phaseRepository.resolveServerId(localId, created.id, payload.id);
      }
    } else if (action === 'UPDATE') {
      const cleanData = sanitizePhase(payload);
      await api.phases.update(serverId, cleanData);
    } else if (action === 'DELETE') {
      try {
        await api.phases.delete(serverId);
      } catch (e) {
        if (!e.message?.includes('404')) throw e;
      }
    }
  },

  async handleTask(action, localId, serverId, payload) {
    if (action === 'CREATE') {
      const cleanData = sanitizeTask(payload);
      const created = await api.tasks.create(cleanData);
      if (created?.id) {
        await taskRepository.resolveServerId(localId, created.id, payload.id);
      }
    } else if (action === 'UPDATE') {
      const cleanData = sanitizeTask(payload);
      await api.tasks.update(serverId, cleanData);
    } else if (action === 'DELETE') {
      try {
        await api.tasks.delete(serverId);
      } catch (e) {
        if (!e.message?.includes('404')) throw e;
      }
    }
  },

  async handleExpense(action, localId, serverId, payload) {
    if (action === 'CREATE') {
      const cleanData = sanitizeExpense(payload);
      const created = await api.expenses.create(cleanData);
      if (created?.id) {
        await expenseRepository.resolveServerId(localId, created.id);
      }
    } else if (action === 'UPDATE') {
      const cleanData = sanitizeExpense(payload);
      await api.expenses.update(serverId, cleanData);
    } else if (action === 'DELETE') {
      try {
        await api.expenses.delete(serverId);
      } catch (e) {
        if (!e.message?.includes('404')) throw e;
      }
    }
  },
};
