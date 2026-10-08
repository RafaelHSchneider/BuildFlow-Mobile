import { getDatabase, withTransaction } from '../index';
import { syncQueueRepository } from './syncQueueRepository';
import { generateUUID } from '../utils';

export const materialRepository = {
  /**
   * Retorna todos os materiais não marcados para exclusão
   */
  async getAll() {
    const db = await getDatabase();
    return await db.getAllAsync(
      `SELECT * FROM materials WHERE _sync_status != 'pending_delete' ORDER BY name ASC`
    );
  },

  /**
   * Busca material por ID
   */
  async getById(id) {
    const db = await getDatabase();
    return await db.getFirstAsync(
      `SELECT * FROM materials WHERE id = ? AND _sync_status != 'pending_delete'`,
      [id]
    );
  },

  /**
   * Cria um novo material localmente e enfileira na fila de sincronização
   */
  async create(data) {
    const localId = generateUUID();
    const tempId = -Math.floor(Date.now() % 2147483647);

    return await withTransaction(async (db) => {
      await db.runAsync(
        `INSERT INTO materials (id, _local_id, name, description, unit, unit_price, current_quantity, _sync_status, _synced_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'pending_create', ?)`,
        [
          tempId,
          localId,
          data.name || '',
          data.description || '',
          data.unit || 'UNIT',
          data.unit_price || 0,
          data.current_quantity || 0,
          Date.now(),
        ]
      );

      // Adiciona à fila de sync
      await syncQueueRepository.enqueue('materials', 'CREATE', localId, null, data);

      return {
        id: tempId,
        _local_id: localId,
        ...data,
        _sync_status: 'pending_create',
      };
    });
  },

  /**
   * Atualiza um material localmente e registra a ação na fila de sincronização
   */
  async update(id, data) {
    return await withTransaction(async (db) => {
      const current = await db.getFirstAsync(
        `SELECT * FROM materials WHERE id = ?`,
        [id]
      );

      if (!current) throw new Error(`Material ${id} não encontrado`);

      const newSyncStatus =
        current._sync_status === 'pending_create'
          ? 'pending_create'
          : 'pending_update';

      await db.runAsync(
        `UPDATE materials 
         SET name = ?, description = ?, unit = ?, unit_price = ?, current_quantity = ?, _sync_status = ?, _synced_at = ?
         WHERE id = ?`,
        [
          data.name ?? current.name,
          data.description ?? current.description,
          data.unit ?? current.unit,
          data.unit_price ?? current.unit_price,
          data.current_quantity ?? current.current_quantity,
          newSyncStatus,
          Date.now(),
          id,
        ]
      );

      if (current._sync_status === 'pending_create') {
        const rows = await db.getAllAsync(
          `SELECT id FROM sync_queue WHERE local_id = ? AND action = 'CREATE'`,
          [current._local_id]
        );
        if (rows.length > 0) {
          await db.runAsync(
            `UPDATE sync_queue SET payload = ? WHERE id = ?`,
            [JSON.stringify({ ...data }), rows[0].id]
          );
        }
      } else {
        await syncQueueRepository.enqueue(
          'materials',
          'UPDATE',
          current._local_id,
          id,
          data
        );
      }

      return { ...current, ...data, _sync_status: newSyncStatus };
    });
  },

  /**
   * Remove um material localmente ou marca como pending_delete
   */
  async delete(id) {
    return await withTransaction(async (db) => {
      const current = await db.getFirstAsync(
        `SELECT * FROM materials WHERE id = ?`,
        [id]
      );

      if (!current) return;

      if (current._sync_status === 'pending_create') {
        await db.runAsync(`DELETE FROM materials WHERE id = ?`, [id]);
        await db.runAsync(`DELETE FROM sync_queue WHERE local_id = ?`, [
          current._local_id,
        ]);
      } else {
        await db.runAsync(
          `UPDATE materials SET _sync_status = 'pending_delete' WHERE id = ?`,
          [id]
        );
        await syncQueueRepository.enqueue(
          'materials',
          'DELETE',
          current._local_id,
          id,
          null
        );
      }
    });
  },

  /**
   * Resolve o ID temporário para o ID definitivo do servidor
   */
  async resolveServerId(localId, serverId) {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE materials 
       SET id = ?, _sync_status = 'synced', _synced_at = ? 
       WHERE _local_id = ?`,
      [serverId, Date.now(), localId]
    );
  },

  /**
   * Exclusão definitiva do banco local
   */
  async hardDelete(serverId, localId) {
    const db = await getDatabase();
    if (serverId) {
      await db.runAsync(`DELETE FROM materials WHERE id = ?`, [serverId]);
    } else if (localId) {
      await db.runAsync(`DELETE FROM materials WHERE _local_id = ?`, [localId]);
    }
  },

  /**
   * Atualiza ou insere material recebido do servidor (Pull Engine)
   */
  async upsertFromServer(serverData) {
    const db = await getDatabase();
    const existing = await db.getFirstAsync(
      `SELECT id, _sync_status FROM materials WHERE id = ?`,
      [serverData.id]
    );

    if (existing) {
      if (
        existing._sync_status === 'pending_update' ||
        existing._sync_status === 'pending_delete'
      ) {
        return;
      }
      await db.runAsync(
        `UPDATE materials 
         SET name = ?, description = ?, unit = ?, unit_price = ?, current_quantity = ?, _sync_status = 'synced', _synced_at = ?
         WHERE id = ?`,
        [
          serverData.name || '',
          serverData.description || '',
          serverData.unit || 'UNIT',
          serverData.unit_price || 0,
          serverData.current_quantity || 0,
          Date.now(),
          serverData.id,
        ]
      );
    } else {
      await db.runAsync(
        `INSERT OR REPLACE INTO materials 
         (id, _local_id, name, description, unit, unit_price, current_quantity, _sync_status, _synced_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'synced', ?)`,
        [
          serverData.id,
          serverData._local_id || generateUUID(),
          serverData.name || '',
          serverData.description || '',
          serverData.unit || 'UNIT',
          serverData.unit_price || 0,
          serverData.current_quantity || 0,
          Date.now(),
        ]
      );
    }
  },

  /**
   * Remove registros sincronizados que não existem mais no servidor
   */
  async pruneDeleted(serverIds) {
    if (!serverIds || serverIds.length === 0) return;
    const db = await getDatabase();
    const placeholders = serverIds.map(() => '?').join(',');
    await db.runAsync(
      `DELETE FROM materials 
       WHERE id NOT IN (${placeholders}) 
         AND id > 0 
         AND _sync_status = 'synced'`,
      serverIds
    );
  },
};
