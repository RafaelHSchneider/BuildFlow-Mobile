import { getDatabase, withTransaction } from '../index';
import { syncQueueRepository } from './syncQueueRepository';
import { generateUUID } from '../utils';

export const phaseRepository = {
  async getByProject(projectId) {
    const db = await getDatabase();
    return await db.getAllAsync(
      `SELECT * FROM phases WHERE project_id = ? AND _sync_status != 'pending_delete' ORDER BY id ASC`,
      [projectId]
    );
  },

  async getById(id) {
    const db = await getDatabase();
    return await db.getFirstAsync(
      `SELECT * FROM phases WHERE id = ? AND _sync_status != 'pending_delete'`,
      [id]
    );
  },

  async create(data) {
    const localId = generateUUID();
    const tempId = -Math.floor(Date.now() % 2147483647);

    return await withTransaction(async (db) => {
      await db.runAsync(
        `INSERT INTO phases 
         (id, _local_id, name, description, status, start_date, completion_date, project_id, _sync_status, _synced_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending_create', ?)`,
        [
          tempId,
          localId,
          data.name || '',
          data.description || '',
          data.status || 'PENDING',
          data.start_date || null,
          data.completion_date || null,
          data.project_id,
          Date.now(),
        ]
      );

      await syncQueueRepository.enqueue('phases', 'CREATE', localId, null, data);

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
      const current = await db.getFirstAsync(`SELECT * FROM phases WHERE id = ?`, [id]);
      if (!current) throw new Error(`Etapa ${id} não encontrada`);

      const newSyncStatus =
        current._sync_status === 'pending_create'
          ? 'pending_create'
          : 'pending_update';

      const name = data.name !== undefined ? data.name : current.name;
      const description = data.description !== undefined ? data.description : current.description;
      const status = data.status !== undefined ? data.status : current.status;
      const start_date = data.start_date !== undefined ? data.start_date : current.start_date;
      const completion_date = data.completion_date !== undefined ? data.completion_date : current.completion_date;

      await db.runAsync(
        `UPDATE phases 
         SET name = ?, description = ?, status = ?, start_date = ?, completion_date = ?, _sync_status = ?, _synced_at = ?
         WHERE id = ?`,
        [
          name,
          description,
          status,
          start_date,
          completion_date,
          newSyncStatus,
          Date.now(),
          id,
        ]
      );

      if (current._sync_status !== 'pending_create') {
        await syncQueueRepository.enqueue('phases', 'UPDATE', current._local_id, id, data);
      }

      return {
        ...current,
        name,
        description,
        status,
        start_date,
        completion_date,
        _sync_status: newSyncStatus,
      };
    });
  },

  async delete(id) {
    return await withTransaction(async (db) => {
      const current = await db.getFirstAsync(`SELECT * FROM phases WHERE id = ?`, [id]);
      if (!current) return;

      // Limpa ou marca tarefas associadas
      const relatedTasks = await db.getAllAsync(`SELECT * FROM tasks WHERE phase_id = ?`, [id]);
      for (const t of relatedTasks) {
        if (t._sync_status === 'pending_create') {
          await db.runAsync(`DELETE FROM tasks WHERE id = ?`, [t.id]);
          await db.runAsync(`DELETE FROM sync_queue WHERE local_id = ?`, [t._local_id]);
        } else {
          await db.runAsync(`UPDATE tasks SET _sync_status = 'pending_delete' WHERE id = ?`, [t.id]);
        }
      }

      if (current._sync_status === 'pending_create') {
        await db.runAsync(`DELETE FROM phases WHERE id = ?`, [id]);
        await db.runAsync(`DELETE FROM sync_queue WHERE local_id = ?`, [current._local_id]);
      } else {
        await db.runAsync(`UPDATE phases SET _sync_status = 'pending_delete' WHERE id = ?`, [id]);
        await syncQueueRepository.enqueue('phases', 'DELETE', current._local_id, id, null);
      }
    });
  },

  async upsertFromServer(serverPhase) {
    const db = await getDatabase();
    const existing = await db.getFirstAsync(`SELECT * FROM phases WHERE id = ?`, [serverPhase.id]);

    if (existing && existing._sync_status !== 'synced') return;

    const localId = existing?._local_id || generateUUID();
    await db.runAsync(
      `INSERT OR REPLACE INTO phases 
       (id, _local_id, name, description, status, start_date, completion_date, project_id, _sync_status, _synced_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'synced', ?)`,
      [
        serverPhase.id,
        localId,
        serverPhase.name || '',
        serverPhase.description || '',
        serverPhase.status || 'PENDING',
        serverPhase.start_date || null,
        serverPhase.completion_date || null,
        serverPhase.project_id,
        Date.now(),
      ]
    );
  },

  async resolveServerId(localId, serverId, oldTempId) {
    const db = await getDatabase();
    await withTransaction(async () => {
      await db.runAsync(
        `UPDATE phases SET id = ?, _sync_status = 'synced', _synced_at = ? WHERE _local_id = ?`,
        [serverId, Date.now(), localId]
      );
      if (oldTempId) {
        await db.runAsync(`UPDATE tasks SET phase_id = ? WHERE phase_id = ?`, [serverId, oldTempId]);
        await syncQueueRepository.updateReferencedId('phase_id', oldTempId, serverId);
      }
    });
  },

  /**
   * Remove do SQLite etapas excluídas no servidor, limpando tarefas e despesas dependentes
   */
  async pruneDeleted(serverIds) {
    const db = await getDatabase();
    const serverIdSet = new Set(serverIds.map(Number));

    const localRows = await db.getAllAsync(
      `SELECT id FROM phases WHERE _sync_status = 'synced' AND id > 0`
    );

    const idsToDelete = localRows
      .map((r) => r.id)
      .filter((id) => !serverIdSet.has(Number(id)));

    if (idsToDelete.length > 0) {
      await withTransaction(async () => {
        for (const id of idsToDelete) {
          await db.runAsync(`
            DELETE FROM expenses WHERE task_id IN (
              SELECT id FROM tasks WHERE phase_id = ?
            )
          `, [id]);
          await db.runAsync(`DELETE FROM tasks WHERE phase_id = ?`, [id]);
          await db.runAsync(`DELETE FROM phases WHERE id = ?`, [id]);
        }
      });
      console.log(`[phaseRepository] ${idsToDelete.length} etapa(s) obsoleta(s) e dependências removidas do SQLite.`);
    }

    // Limpa registros pendentes de exclusão que já saíram da fila de sincronização
    await db.runAsync(`
      DELETE FROM phases 
      WHERE _sync_status = 'pending_delete'
        AND _local_id NOT IN (SELECT local_id FROM sync_queue)
    `);
  },

  /**
   * Remove fisicamente a etapa e dependências do SQLite após confirmação de exclusão
   */
  async hardDelete(id, localId) {
    const db = await getDatabase();
    await withTransaction(async () => {
      const phase = await db.getFirstAsync(
        `SELECT id FROM phases WHERE id = ? OR _local_id = ?`,
        [id, localId]
      );
      if (phase?.id) {
        await db.runAsync(`
          DELETE FROM expenses WHERE task_id IN (
            SELECT id FROM tasks WHERE phase_id = ?
          )
        `, [phase.id]);
        await db.runAsync(`DELETE FROM tasks WHERE phase_id = ?`, [phase.id]);
      }
      await db.runAsync(`DELETE FROM phases WHERE id = ? OR _local_id = ?`, [id, localId]);
    });
  },
};
