import {
  syncQueueRepository,
  customerRepository,
  userRepository,
  projectRepository,
  phaseRepository,
  taskRepository,
  expenseRepository,
  materialRepository,
} from '../database/repositories';
import * as api from '../services/api';
import { storage } from '../services';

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

const toSafeISOString = (dateVal) => {
  if (!dateVal) return undefined;
  const str = String(dateVal).trim();
  const matchBR = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (matchBR) {
    const [, d, m, y] = matchBR;
    const dt = new Date(parseInt(y, 10), parseInt(m, 10) - 1, parseInt(d, 10));
    return isNaN(dt.getTime()) ? undefined : dt.toISOString();
  }
  const dt = new Date(str);
  return isNaN(dt.getTime()) ? undefined : dt.toISOString();
};

const sanitizeProject = (payload) => {
  const clean = {};
  if (payload.name !== undefined) clean.name = String(payload.name).trim();
  if (payload.description !== undefined && payload.description !== null) {
    clean.description = String(payload.description).trim();
  }
  if (payload.status !== undefined) clean.status = payload.status;
  if (payload.start_date !== undefined) clean.start_date = toSafeISOString(payload.start_date);
  if (payload.estimated_date) clean.estimated_date = toSafeISOString(payload.estimated_date);
  if (payload.completion_date) clean.completion_date = toSafeISOString(payload.completion_date);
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
  if (payload.start_date) clean.start_date = toSafeISOString(payload.start_date);
  if (payload.completion_date) {
    clean.completion_date = toSafeISOString(payload.completion_date);
  } else if (payload.completion_date === null) {
    clean.completion_date = null;
  }
  if (payload.project_id) clean.project_id = Number(payload.project_id);
  return clean;
};

const sanitizeTask = (payload) => {
  const clean = {};
  if (payload.name !== undefined) clean.name = String(payload.name).trim();
  if (payload.description !== undefined && payload.description !== null) {
    clean.description = String(payload.description).trim();
  }
  if (payload.estimated_date) clean.estimated_date = toSafeISOString(payload.estimated_date);
  if (payload.completion_date) {
    clean.completion_date = toSafeISOString(payload.completion_date);
  } else if (payload.completion_date === null) {
    clean.completion_date = null;
  }
  if (payload.phase_id) clean.phase_id = Number(payload.phase_id);
  return clean;
};

const sanitizeExpense = (payload) => {
  const clean = {};
  if (payload.description !== undefined && payload.description !== null) {
    clean.description = String(payload.description).trim();
  }
  if (payload.expense_date !== undefined) {
    clean.expense_date = toSafeISOString(payload.expense_date);
  }
  if (payload.type !== undefined) {
    clean.type = payload.type;
  }
  if (payload.task_id) {
    clean.task_id = Number(payload.task_id);
  }

  if (payload.type === 'MATERIAL') {
    if (Array.isArray(payload.items) && payload.items.length > 0) {
      clean.items = payload.items.map((it) => ({
        material_id: Number(it.material_id),
        quantity: Number(it.quantity),
        unit_cost: Number(it.unit_cost),
      }));
    }
  } else {
    if (payload.value !== undefined && payload.value !== null) {
      clean.value = Number(payload.value) || 0;
    }
  }

  return clean;
};

const sanitizeMaterial = (payload) => {
  const clean = {};
  if (payload.name !== undefined) clean.name = String(payload.name).trim();
  if (payload.description !== undefined && payload.description !== null) {
    clean.description = String(payload.description).trim();
  }
  if (payload.unit !== undefined) clean.unit = payload.unit;
  if (payload.unit_price !== undefined) clean.unit_price = Number(payload.unit_price) || 0;
  if (payload.current_quantity !== undefined) clean.current_quantity = Number(payload.current_quantity) || 0;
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

        // Se for erro de permissão (403 Forbidden), remove da fila para destravar a sincronização
        if (err.status === 403 || err.message?.includes('Forbidden')) {
          console.warn(`[SyncWorker] Removendo item #${item.id} da fila por falta de permissão no backend (403 Forbidden).`);
          await syncQueueRepository.remove(item.id);
        }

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

    // Validação preventiva de permissões para evitar 403 Forbidden
    try {
      const session = await storage.getAuthSession();
      const role = (session?.user?.role || 'ENGINEER').toUpperCase();
      const isEngineer = role === 'ENGINEER';

      if (isEngineer) {
        // Engenheiro não pode cadastrar, editar ou excluir insumos no backend
        if (entity === 'materials') {
          console.warn(
            `[SyncWorker] Ação '${entity} ${action}' no item #${item.id} cancelada: perfil ENGINEER não possui permissão para modificar o catálogo de insumos no backend.`
          );
          return;
        }

        // Engenheiro não pode criar obras no backend (apenas ADMIN)
        if (entity === 'projects' && action === 'CREATE') {
          console.warn(
            `[SyncWorker] Criação de projeto no item #${item.id} cancelada: criação de obras é restrita a administradores.`
          );
          return;
        }

        // Engenheiro não pode criar, desativar ou excluir usuários no backend
        if (entity === 'users' && action !== 'UPDATE') {
          console.warn(
            `[SyncWorker] Operação de usuário '${action}' no item #${item.id} cancelada: restrita a administradores.`
          );
          return;
        }
      }
    } catch (permErr) {
      console.warn('[SyncWorker] Erro ao verificar permissão do perfil:', permErr.message);
    }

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

      case 'materials':
        await this.handleMaterial(action, local_id, server_id, payload);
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
      try {
        await api.customers.update(serverId, cleanData);
      } catch (e) {
        if (e.message?.includes('404') || e.status === 404) {
          console.warn(`[SyncWorker] Cliente #${serverId} não existe no servidor. Excluindo do SQLite.`);
          await customerRepository.hardDelete(serverId, localId);
          return;
        }
        throw e;
      }
    } else if (action === 'DELETE') {
      try {
        await api.customers.delete(serverId);
      } catch (e) {
        if (!e.message?.includes('404') && e.status !== 404) throw e;
      }
      await customerRepository.hardDelete(serverId, localId);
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
      try {
        await api.users.update(serverId, cleanData);
      } catch (e) {
        if (e.message?.includes('404') || e.status === 404) {
          console.warn(`[SyncWorker] Usuário #${serverId} não existe no servidor. Excluindo do SQLite.`);
          await userRepository.hardDelete(serverId, localId);
          return;
        }
        throw e;
      }
    } else if (action === 'TOGGLE_ACTIVE') {
      try {
        await api.users.toggleActive(serverId);
      } catch (e) {
        if (e.message?.includes('404') || e.status === 404) {
          await userRepository.hardDelete(serverId, localId);
          return;
        }
        throw e;
      }
    } else if (action === 'DELETE') {
      try {
        await api.users.delete(serverId);
      } catch (e) {
        if (!e.message?.includes('404') && e.status !== 404) throw e;
      }
      await userRepository.hardDelete(serverId, localId);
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
      try {
        await api.projects.update(serverId, cleanData);
      } catch (e) {
        if (e.message?.includes('404') || e.status === 404) {
          console.warn(`[SyncWorker] Projeto #${serverId} não existe no servidor. Excluindo do SQLite.`);
          await projectRepository.hardDelete(serverId, localId);
          return;
        }
        throw e;
      }
    } else if (action === 'DELETE') {
      try {
        await api.projects.delete(serverId);
      } catch (e) {
        if (!e.message?.includes('404') && e.status !== 404) throw e;
      }
      await projectRepository.hardDelete(serverId, localId);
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
      try {
        await api.phases.update(serverId, cleanData);
      } catch (e) {
        if (e.message?.includes('404') || e.status === 404) {
          console.warn(`[SyncWorker] Etapa #${serverId} não existe no servidor. Excluindo do SQLite.`);
          await phaseRepository.hardDelete(serverId, localId);
          return;
        }
        throw e;
      }
    } else if (action === 'DELETE') {
      try {
        await api.phases.delete(serverId);
      } catch (e) {
        if (!e.message?.includes('404') && e.status !== 404) throw e;
      }
      await phaseRepository.hardDelete(serverId, localId);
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
      try {
        await api.tasks.update(serverId, cleanData);
      } catch (e) {
        if (e.message?.includes('404') || e.status === 404) {
          console.warn(`[SyncWorker] Tarefa #${serverId} não existe no servidor. Excluindo do SQLite.`);
          await taskRepository.hardDelete(serverId, localId);
          return;
        }
        throw e;
      }
    } else if (action === 'DELETE') {
      try {
        await api.tasks.delete(serverId);
      } catch (e) {
        if (!e.message?.includes('404') && e.status !== 404) throw e;
      }
      await taskRepository.hardDelete(serverId, localId);
    }
  },

  async handleExpense(action, localId, serverId, payload) {
    if (action === 'CREATE') {
      const cleanData = sanitizeExpense(payload);
      const created = await api.expenses.create(cleanData);
      if (created?.id) {
        await expenseRepository.resolveServerId(localId, created.id, payload.id);
      }
    } else if (action === 'UPDATE') {
      const cleanData = sanitizeExpense(payload);
      try {
        await api.expenses.update(serverId, cleanData);
      } catch (e) {
        if (e.message?.includes('404') || e.status === 404) {
          console.warn(`[SyncWorker] Despesa #${serverId} não existe no servidor. Excluindo do SQLite.`);
          await expenseRepository.hardDelete(serverId, localId);
          return;
        }
        throw e;
      }
    } else if (action === 'DELETE') {
      try {
        await api.expenses.delete(serverId);
      } catch (e) {
        if (!e.message?.includes('404') && e.status !== 404) throw e;
      }
      await expenseRepository.hardDelete(serverId, localId);
    }
  },

  async handleMaterial(action, localId, serverId, payload) {
    if (action === 'CREATE') {
      const cleanData = sanitizeMaterial(payload);
      const created = await api.materials.create(cleanData);
      if (created?.id) {
        await materialRepository.resolveServerId(localId, created.id);
      }
    } else if (action === 'UPDATE') {
      const cleanData = sanitizeMaterial(payload);
      try {
        await api.materials.update(serverId, cleanData);
      } catch (e) {
        if (e.message?.includes('404') || e.status === 404) {
          console.warn(`[SyncWorker] Material #${serverId} não existe no servidor. Excluindo do SQLite.`);
          await materialRepository.hardDelete(serverId, localId);
          return;
        }
        throw e;
      }
    } else if (action === 'DELETE') {
      try {
        await api.materials.delete(serverId);
      } catch (e) {
        if (!e.message?.includes('404') && e.status !== 404) throw e;
      }
      await materialRepository.hardDelete(serverId, localId);
    }
  },
};
