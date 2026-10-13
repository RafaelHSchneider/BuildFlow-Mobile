import { networkStatus } from './networkStatus';
import { syncWorker } from './syncWorker';
import {
  customerRepository,
  userRepository,
  projectRepository,
  phaseRepository,
  taskRepository,
  expenseRepository,
  materialRepository,
  syncQueueRepository,
} from '../database/repositories';
import * as api from '../services/api';

import { storage } from '../services';

let isSyncing = false;
const syncListeners = new Set();

export const syncEngine = {
  /**
   * Executa um ciclo completo de sincronização (Push seguido de Pull)
   */
  async syncAll() {
    if (isSyncing) {
      console.log('[SyncEngine] Sincronização já em andamento, ignorando.');
      return { success: false, reason: 'already_syncing' };
    }

    const online = await networkStatus.checkConnection();
    if (!online) {
      console.log('[SyncEngine] Dispositivo offline. Sincronização ignorada.');
      return { success: false, reason: 'offline' };
    }

    const token = api.getAuthToken();
    if (!token) {
      console.log('[SyncEngine] Usuário não autenticado. Sincronização ignorada.');
      return { success: false, reason: 'unauthenticated' };
    }

    isSyncing = true;
    this.notifyListeners({ status: 'syncing' });

    try {
      console.log('[SyncEngine] Iniciando sincronização: 1. Push...');
      const pushResult = await syncWorker.processQueue();
      console.log('[SyncEngine] Push concluído:', pushResult);

      console.log('[SyncEngine] Iniciando sincronização: 2. Pull...');
      const pullResult = await this.pull();
      console.log('[SyncEngine] Pull concluído:', pullResult);

      const pendingCount = await syncQueueRepository.getPendingCount();

      this.notifyListeners({
        status: 'idle',
        lastSync: new Date(),
        pendingCount,
      });

      return { success: true, pushResult, pullResult };
    } catch (err) {
      console.error('[SyncEngine Error] Falha durante sincronização:', err);
      const pendingCount = await syncQueueRepository.getPendingCount();
      this.notifyListeners({
        status: 'error',
        error: err.message,
        pendingCount,
      });
      return { success: false, error: err.message };
    } finally {
      isSyncing = false;
    }
  },

  /**
   * Baixa dados atualizados do backend e consolida no SQLite local
   */
  async pull() {
    let stats = { customers: 0, users: 0, projects: 0 };

    // 1. Clientes
    try {
      const customersData = await api.customers.getAll();
      if (Array.isArray(customersData)) {
        for (const c of customersData) {
          await customerRepository.upsertFromServer(c);
        }
        const serverIds = customersData.map((c) => c.id).filter(Boolean);
        await customerRepository.pruneDeleted(serverIds);
        stats.customers = customersData.length;
      }
    } catch (err) {
      console.warn('[SyncEngine Pull] Erro ao sincronizar clientes:', err.message);
    }

    // 2. Usuários: ADMIN lista todos; ENGINEER sincroniza apenas seu próprio perfil
    try {
      const session = await storage.getAuthSession();
      const currentUser = session?.user;
      const isAdmin = currentUser?.role === 'ADMIN';

      if (isAdmin) {
        const usersData = await api.users.getAll();
        if (Array.isArray(usersData)) {
          for (const u of usersData) {
            await userRepository.upsertFromServer(u);
          }
          const serverIds = usersData.map((u) => u.id).filter(Boolean);
          await userRepository.pruneDeleted(serverIds);
          stats.users = usersData.length;
        }
      } else if (currentUser?.id) {
        // Engenheiro sincroniza apenas o próprio perfil para respeitar regras do backend
        try {
          const profile = await api.users.getById(currentUser.id);
          if (profile && profile.id) {
            await userRepository.upsertFromServer(profile);
            stats.users = 1;
          }
        } catch (profileErr) {
          console.log('[SyncEngine Pull] Perfil local mantido:', profileErr.message);
        }
      }
    } catch (err) {
      console.log('[SyncEngine Pull] Usuários não sincronizados:', err.message);
    }

    // 3. Projetos
    try {
      const projectsData = await api.projects.getAll();
      if (Array.isArray(projectsData)) {
        for (const p of projectsData) {
          await projectRepository.upsertFromServer(p);
        }
        const serverIds = projectsData.map((p) => p.id).filter(Boolean);
        await projectRepository.pruneDeleted(serverIds);
        stats.projects = projectsData.length;
      }
    } catch (err) {
      console.warn('[SyncEngine Pull] Erro ao sincronizar projetos:', err.message);
    }

    // 4. Etapas e Tarefas
    try {
      const phasesData = await api.phases.getAll();
      if (Array.isArray(phasesData)) {
        for (const ph of phasesData) {
          await phaseRepository.upsertFromServer(ph);
        }
        const serverIds = phasesData.map((ph) => ph.id).filter(Boolean);
        await phaseRepository.pruneDeleted(serverIds);
      }

      const tasksData = await api.tasks.getAll();
      if (Array.isArray(tasksData)) {
        for (const t of tasksData) {
          await taskRepository.upsertFromServer(t);
        }
        const serverIds = tasksData.map((t) => t.id).filter(Boolean);
        await taskRepository.pruneDeleted(serverIds);
      }
    } catch (err) {
      console.warn('[SyncEngine Pull] Erro ao sincronizar etapas/tarefas:', err.message);
    }

    // 5. Despesas
    try {
      const expensesData = await api.expenses.getAll();
      if (Array.isArray(expensesData)) {
        for (const e of expensesData) {
          await expenseRepository.upsertFromServer(e);
        }
        const serverIds = expensesData.map((e) => e.id).filter(Boolean);
        await expenseRepository.pruneDeleted(serverIds);
      }
    } catch (err) {
      console.warn('[SyncEngine Pull] Erro ao sincronizar despesas:', err.message);
    }

    // 6. Materiais
    try {
      const materialsData = await api.materials.getAll();
      if (Array.isArray(materialsData)) {
        for (const m of materialsData) {
          await materialRepository.upsertFromServer(m);
        }
        const serverIds = materialsData.map((m) => m.id).filter(Boolean);
        await materialRepository.pruneDeleted(serverIds);
        stats.materials = materialsData.length;
      }
    } catch (err) {
      console.warn('[SyncEngine Pull] Erro ao sincronizar materiais:', err.message);
    }

    return stats;
  },

  /**
   * Adiciona ouvinte para status do sync
   */
  subscribe(listener) {
    syncListeners.add(listener);
    return () => syncListeners.delete(listener);
  },

  notifyListeners(data) {
    syncListeners.forEach((fn) => {
      try {
        fn(data);
      } catch (e) {
        console.warn('[SyncEngine] Erro no listener:', e);
      }
    });
  },

  getIsSyncing: () => isSyncing,
};

// Quando reconectar à internet, dispara o sync automaticamente
networkStatus.subscribe((online) => {
  if (online) {
    console.log('[SyncEngine] Rede restabelecida. Disparando sync...');
    syncEngine.syncAll();
  }
});
