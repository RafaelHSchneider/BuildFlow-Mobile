import { getDatabase, withTransaction } from '../index';
import { syncQueueRepository } from './syncQueueRepository';
import { generateUUID } from '../utils';

export const taskRepository = {
  async getByPhase(phaseId) {
    const db = await getDatabase();
    return await db.getAllAsync(
      `SELECT * FROM tasks WHERE phase_id = ? AND _sync_status != 'pending_delete' ORDER BY id ASC`,
      [phaseId]
    );
  },

  async getByProject(projectId) {
    const db = await getDatabase();
    return await db.getAllAsync(`
      SELECT t.*, p.name as phase_name 
      FROM tasks t
      JOIN phases p ON t.phase_id = p.id AND p._sync_status != 'pending_delete'
      WHERE p.project_id = ? AND t._sync_status != 'pending_delete'
      ORDER BY t.id ASC
    `, [projectId]);
  },

  async getTasksForUser(userId) {
    const db = await getDatabase();
    return await db.getAllAsync(`
      SELECT t.*, p.name as phase_name, pr.name as project_name, pr.id as project_id
      FROM tasks t
      JOIN phases p ON t.phase_id = p.id AND p._sync_status != 'pending_delete'
      JOIN projects pr ON p.project_id = pr.id AND pr._sync_status != 'pending_delete'
      WHERE pr.user_id = ? AND t._sync_status != 'pending_delete'
      ORDER BY t.estimated_date ASC, t.id ASC
    `, [userId]);
  },

  async getById(id) {
    const db = await getDatabase();
    return await db.getFirstAsync(
      `SELECT * FROM tasks WHERE id = ? AND _sync_status != 'pending_delete'`,
      [id]
    );
  },

  async create(data) {
    const localId = generateUUID();
    const tempId = -Math.floor(Date.now() % 2147483647);

    return await withTransaction(async (db) => {
      await db.runAsync(
        `INSERT INTO tasks 
         (id, _local_id, name, description, estimated_date, completion_date, phase_id, _sync_status, _synced_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'pending_create', ?)`,
        [
          tempId,
          localId,
          data.name || '',
          data.description || '',
          data.estimated_date || null,
          data.completion_date || null,
          data.phase_id,
          Date.now(),
        ]
      );

      await syncQueueRepository.enqueue('tasks', 'CREATE', localId, null, data);

      return {
        id: tempId,
        _local_id: localId,
        ...data,
        _sync_status: 'pending_create',
      };
    });
  },

  async update(id, data) {
    return await withTransaction(async (db) => {
      const current = await db.getFirstAsync(`SELECT * FROM tasks WHERE id = ?`, [id]);
      if (!current) throw new Error(`Tarefa ${id} não encontrada`);

      const newSyncStatus =
        current._sync_status === 'pending_create'
          ? 'pending_create'
          : 'pending_update';

      const name = data.name !== undefined ? data.name : current.name;
      const description = data.description !== undefined ? data.description : current.description;
      const estimated_date = data.estimated_date !== undefined ? data.estimated_date : current.estimated_date;
      const completion_date = data.completion_date !== undefined ? data.completion_date : current.completion_date;
      const phase_id = data.phase_id !== undefined ? Number(data.phase_id) : current.phase_id;

      await db.runAsync(
        `UPDATE tasks 
         SET name = ?, description = ?, estimated_date = ?, completion_date = ?, phase_id = ?, _sync_status = ?, _synced_at = ?
         WHERE id = ?`,
        [
          name,
          description,
          estimated_date,
          completion_date,
          phase_id,
          newSyncStatus,
          Date.now(),
          id,
        ]
      );

      if (current._sync_status !== 'pending_create') {
        await syncQueueRepository.enqueue('tasks', 'UPDATE', current._local_id, id, data);
      }

      return {
        ...current,
        name,
        description,
        estimated_date,
        completion_date,
        phase_id,
        _sync_status: newSyncStatus,
      };
    });
  },

  async delete(id) {
    return await withTransaction(async (db) => {
      const current = await db.getFirstAsync(`SELECT * FROM tasks WHERE id = ?`, [id]);
      if (!current) return;

      if (current._sync_status === 'pending_create') {
        await db.runAsync(`DELETE FROM tasks WHERE id = ?`, [id]);
        await db.runAsync(`DELETE FROM sync_queue WHERE local_id = ?`, [current._local_id]);
      } else {
        await db.runAsync(`UPDATE tasks SET _sync_status = 'pending_delete' WHERE id = ?`, [id]);
        await syncQueueRepository.enqueue('tasks', 'DELETE', current._local_id, id, null);
      }
    });
  },

  async upsertFromServer(serverTask) {
    const db = await getDatabase();
    const existing = await db.getFirstAsync(`SELECT * FROM tasks WHERE id = ?`, [serverTask.id]);

    if (existing && existing._sync_status !== 'synced') return;

    const localId = existing?._local_id || generateUUID();
    await db.runAsync(
      `INSERT OR REPLACE INTO tasks 
       (id, _local_id, name, description, estimated_date, completion_date, phase_id, _sync_status, _synced_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'synced', ?)`,
      [
        serverTask.id,
        localId,
        serverTask.name || '',
        serverTask.description || '',
        serverTask.estimated_date || null,
        serverTask.completion_date || null,
        serverTask.phase_id,
        Date.now(),
      ]
    );
  },

  async resolveServerId(localId, serverId, oldTempId) {
    const db = await getDatabase();
    await withTransaction(async () => {
      await db.runAsync(
        `UPDATE tasks SET id = ?, _sync_status = 'synced', _synced_at = ? WHERE _local_id = ?`,
        [serverId, Date.now(), localId]
      );
      if (oldTempId) {
        await db.runAsync(`UPDATE expenses SET task_id = ? WHERE task_id = ?`, [serverId, oldTempId]);
        await syncQueueRepository.updateReferencedId('task_id', oldTempId, serverId);
      }
    });
  },

  /**
   * Remove do SQLite tarefas excluídas no servidor, limpando despesas dependentes
   */
  async pruneDeleted(serverIds) {
    const db = await getDatabase();
    const serverIdSet = new Set(serverIds.map(Number));

    const localRows = await db.getAllAsync(
      `SELECT id FROM tasks WHERE _sync_status = 'synced' AND id > 0`
    );

    const idsToDelete = localRows
      .map((r) => r.id)
      .filter((id) => !serverIdSet.has(Number(id)));

    if (idsToDelete.length > 0) {
      await withTransaction(async () => {
        for (const id of idsToDelete) {
          await db.runAsync(`DELETE FROM expenses WHERE task_id = ?`, [id]);
          await db.runAsync(`DELETE FROM tasks WHERE id = ?`, [id]);
        }
      });
      console.log(`[taskRepository] ${idsToDelete.length} tarefa(s) obsoleta(s) e despesas removidas do SQLite.`);
    }

    // Limpa registros pendentes de exclusão que já saíram da fila de sincronização
    await db.runAsync(`
      DELETE FROM tasks 
      WHERE _sync_status = 'pending_delete'
        AND _local_id NOT IN (SELECT local_id FROM sync_queue)
    `);
  },

  /**
   * Remove fisicamente a tarefa e despesas do SQLite após confirmação de exclusão
   */
  async hardDelete(id, localId) {
    const db = await getDatabase();
    await withTransaction(async () => {
      const task = await db.getFirstAsync(
        `SELECT id FROM tasks WHERE id = ? OR _local_id = ?`,
        [id, localId]
      );
      if (task?.id) {
        await db.runAsync(`DELETE FROM expenses WHERE task_id = ?`, [task.id]);
      }
      await db.runAsync(`DELETE FROM tasks WHERE id = ? OR _local_id = ?`, [id, localId]);
    });
  },
};
