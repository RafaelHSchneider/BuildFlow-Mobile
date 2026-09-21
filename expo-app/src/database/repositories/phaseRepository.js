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

      await db.runAsync(
        `UPDATE phases 
         SET name = ?, description = ?, status = ?, start_date = ?, completion_date = ?, _sync_status = ?, _synced_at = ?
         WHERE id = ?`,
        [
          data.name ?? current.name,
          data.description ?? current.description,
          data.status ?? current.status,
          data.start_date ?? current.start_date,
          data.completion_date ?? current.completion_date,
          newSyncStatus,
          Date.now(),
          id,
        ]
      );

      if (current._sync_status !== 'pending_create') {
        await syncQueueRepository.enqueue('phases', 'UPDATE', current._local_id, id, data);
      }

      return { ...current, ...data, _sync_status: newSyncStatus };
    });
  },

  async delete(id) {
    return await withTransaction(async (db) => {
      const current = await db.getFirstAsync(`SELECT * FROM phases WHERE id = ?`, [id]);
      if (!current) return;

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
};
