import { getDatabase, withTransaction } from '../index';
import { syncQueueRepository } from './syncQueueRepository';
import { generateUUID } from '../utils';

export const expenseRepository = {
  async getByTask(taskId) {
    const db = await getDatabase();
    return await db.getAllAsync(
      `SELECT * FROM expenses WHERE task_id = ? AND _sync_status != 'pending_delete' ORDER BY expense_date DESC`,
      [taskId]
    );
  },

  async getByProject(projectId) {
    const db = await getDatabase();
    return await db.getAllAsync(`
      SELECT e.*, t.name as task_name, p.name as phase_name
      FROM expenses e
      JOIN tasks t ON e.task_id = t.id AND t._sync_status != 'pending_delete'
      JOIN phases p ON t.phase_id = p.id AND p._sync_status != 'pending_delete'
      WHERE p.project_id = ? AND e._sync_status != 'pending_delete'
      ORDER BY e.expense_date DESC
    `, [projectId]);
  },

  async getById(id) {
    const db = await getDatabase();
    return await db.getFirstAsync(
      `SELECT * FROM expenses WHERE id = ? AND _sync_status != 'pending_delete'`,
      [id]
    );
  },

  async create(data) {
    const localId = generateUUID();
    const tempId = -Math.floor(Date.now() % 2147483647);

    return await withTransaction(async (db) => {
      await db.runAsync(
        `INSERT INTO expenses 
         (id, _local_id, description, value, expense_date, type, task_id, _sync_status, _synced_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'pending_create', ?)`,
        [
          tempId,
          localId,
          data.description || '',
          data.value || 0,
          data.expense_date || new Date().toISOString(),
          data.type || 'MATERIAL',
          data.task_id,
          Date.now(),
        ]
      );

      await syncQueueRepository.enqueue('expenses', 'CREATE', localId, null, data);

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
      const current = await db.getFirstAsync(`SELECT * FROM expenses WHERE id = ?`, [id]);
      if (!current) throw new Error(`Despesa ${id} não encontrada`);

      const newSyncStatus =
        current._sync_status === 'pending_create'
          ? 'pending_create'
          : 'pending_update';

      await db.runAsync(
        `UPDATE expenses 
         SET description = ?, value = ?, expense_date = ?, type = ?, _sync_status = ?, _synced_at = ?
         WHERE id = ?`,
        [
          data.description ?? current.description,
          data.value ?? current.value,
          data.expense_date ?? current.expense_date,
          data.type ?? current.type,
          newSyncStatus,
          Date.now(),
          id,
        ]
      );

      if (current._sync_status !== 'pending_create') {
        await syncQueueRepository.enqueue('expenses', 'UPDATE', current._local_id, id, data);
      }

      return { ...current, ...data, _sync_status: newSyncStatus };
    });
  },

  async delete(id) {
    return await withTransaction(async (db) => {
      const current = await db.getFirstAsync(`SELECT * FROM expenses WHERE id = ?`, [id]);
      if (!current) return;

      if (current._sync_status === 'pending_create') {
        await db.runAsync(`DELETE FROM expenses WHERE id = ?`, [id]);
        await db.runAsync(`DELETE FROM sync_queue WHERE local_id = ?`, [current._local_id]);
      } else {
        await db.runAsync(`UPDATE expenses SET _sync_status = 'pending_delete' WHERE id = ?`, [id]);
        await syncQueueRepository.enqueue('expenses', 'DELETE', current._local_id, id, null);
      }
    });
  },

  async upsertFromServer(serverExpense) {
    const db = await getDatabase();
    const existing = await db.getFirstAsync(`SELECT * FROM expenses WHERE id = ?`, [serverExpense.id]);

    if (existing && existing._sync_status !== 'synced') return;

    const localId = existing?._local_id || generateUUID();
    const val = serverExpense.value ? Number(serverExpense.value) : 0;

    await db.runAsync(
      `INSERT OR REPLACE INTO expenses 
       (id, _local_id, description, value, expense_date, type, task_id, _sync_status, _synced_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'synced', ?)`,
      [
        serverExpense.id,
        localId,
        serverExpense.description || '',
        val,
        serverExpense.expense_date || '',
        serverExpense.type || 'MATERIAL',
        serverExpense.task_id,
        Date.now(),
      ]
    );
  },

  async resolveServerId(localId, serverId) {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE expenses SET id = ?, _sync_status = 'synced', _synced_at = ? WHERE _local_id = ?`,
      [serverId, Date.now(), localId]
    );
  },

  /**
   * Remove do SQLite despesas que foram excluídas no servidor
   */
  async pruneDeleted(serverIds) {
    const db = await getDatabase();
    const serverIdSet = new Set(serverIds.map(Number));

    const localRows = await db.getAllAsync(
      `SELECT id FROM expenses WHERE _sync_status = 'synced' AND id > 0`
    );

    const idsToDelete = localRows
      .map((r) => r.id)
      .filter((id) => !serverIdSet.has(Number(id)));

    if (idsToDelete.length > 0) {
      await withTransaction(async () => {
        for (const id of idsToDelete) {
          await db.runAsync(`DELETE FROM expenses WHERE id = ?`, [id]);
        }
      });
      console.log(`[expenseRepository] ${idsToDelete.length} despesa(s) obsoleta(s) removida(s) do SQLite.`);
    }

    // Limpa registros pendentes de exclusão que já saíram da fila de sincronização
    await db.runAsync(`
      DELETE FROM expenses 
      WHERE _sync_status = 'pending_delete'
        AND _local_id NOT IN (SELECT local_id FROM sync_queue)
    `);
  },

  /**
   * Remove fisicamente a despesa do SQLite após confirmação de exclusão
   */
  async hardDelete(id, localId) {
    const db = await getDatabase();
    await db.runAsync(`DELETE FROM expenses WHERE id = ? OR _local_id = ?`, [id, localId]);
  },
};
