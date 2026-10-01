import { getDatabase, withTransaction } from '../index';
import { syncQueueRepository } from './syncQueueRepository';
import { generateUUID } from '../utils';

export const userRepository = {
  /**
   * Retorna todos os usuários não deletados
   */
  async getAll() {
    const db = await getDatabase();
    const rows = await db.getAllAsync(
      `SELECT * FROM users WHERE _sync_status != 'pending_delete' ORDER BY name ASC`
    );
    return rows.map((u) => ({
      ...u,
      is_active: Boolean(u.is_active),
    }));
  },

  /**
   * Busca usuário por ID
   */
  async getById(id) {
    const db = await getDatabase();
    const u = await db.getFirstAsync(
      `SELECT * FROM users WHERE id = ? AND _sync_status != 'pending_delete'`,
      [id]
    );
    if (!u) return null;
    return {
      ...u,
      is_active: Boolean(u.is_active),
    };
  },

  /**
   * Cria novo usuário localmente e enfileira para sync
   */
  async create(data) {
    const localId = generateUUID();
    const tempId = -Math.floor(Date.now() % 2147483647);
    const isActiveBool = data.is_active !== undefined ? Boolean(data.is_active) : true;

    return await withTransaction(async (db) => {
      await db.runAsync(
        `INSERT INTO users (id, _local_id, name, crea, phone, email, role, is_active, _sync_status, _synced_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending_create', ?)`,
        [
          tempId,
          localId,
          data.name || '',
          data.crea || '',
          data.phone || '',
          data.email || '',
          data.role || 'ENGINEER',
          isActiveBool ? 1 : 0,
          Date.now(),
        ]
      );

      await syncQueueRepository.enqueue('users', 'CREATE', localId, null, {
        ...data,
        is_active: isActiveBool,
      });

      return {
        id: tempId,
        _local_id: localId,
        ...data,
        is_active: isActiveBool,
        _sync_status: 'pending_create',
      };
    });
  },

  /**
   * Atualiza usuário localmente e enfileira para sync
   */
  async update(id, data) {
    return await withTransaction(async (db) => {
      const current = await db.getFirstAsync(
        `SELECT * FROM users WHERE id = ?`,
        [id]
      );

      if (!current) throw new Error(`Usuário ${id} não encontrado`);

      const newSyncStatus =
        current._sync_status === 'pending_create'
          ? 'pending_create'
          : 'pending_update';

      const isActiveBool =
        data.is_active !== undefined
          ? Boolean(data.is_active)
          : Boolean(current.is_active);

      await db.runAsync(
        `UPDATE users 
         SET name = ?, crea = ?, phone = ?, email = ?, role = ?, is_active = ?, _sync_status = ?, _synced_at = ?
         WHERE id = ?`,
        [
          data.name ?? current.name,
          data.crea ?? current.crea,
          data.phone ?? current.phone,
          data.email ?? current.email,
          data.role ?? current.role,
          isActiveBool ? 1 : 0,
          newSyncStatus,
          Date.now(),
          id,
        ]
      );

      const payload = {
        ...data,
        is_active: isActiveBool,
      };

      if (current._sync_status === 'pending_create') {
        const rows = await db.getAllAsync(
          `SELECT id FROM sync_queue WHERE local_id = ? AND action = 'CREATE'`,
          [current._local_id]
        );
        if (rows.length > 0) {
          await db.runAsync(
            `UPDATE sync_queue SET payload = ? WHERE id = ?`,
            [JSON.stringify(payload), rows[0].id]
          );
        }
      } else {
        await syncQueueRepository.enqueue(
          'users',
          'UPDATE',
          current._local_id,
          id,
          payload
        );
      }

      return { ...current, ...payload, _sync_status: newSyncStatus };
    });
  },

  /**
   * Alterna status ativo/inativo do usuário
   */
  async toggleActive(id) {
    return await withTransaction(async (db) => {
      const current = await db.getFirstAsync(
        `SELECT * FROM users WHERE id = ?`,
        [id]
      );
      if (!current) throw new Error(`Usuário ${id} não encontrado`);

      const newStatus = current.is_active ? 0 : 1;
      const newSyncStatus =
        current._sync_status === 'pending_create'
          ? 'pending_create'
          : 'pending_update';

      await db.runAsync(
        `UPDATE users SET is_active = ?, _sync_status = ?, _synced_at = ? WHERE id = ?`,
        [newStatus, newSyncStatus, Date.now(), id]
      );

      if (current._sync_status !== 'pending_create') {
        await syncQueueRepository.enqueue(
          'users',
          'TOGGLE_ACTIVE',
          current._local_id,
          id,
          {}
        );
      }

      return { ...current, is_active: !!newStatus, _sync_status: newSyncStatus };
    });
  },

  /**
   * Deleta usuário ou marca como pending_delete
   */
  async delete(id) {
    return await withTransaction(async (db) => {
      const current = await db.getFirstAsync(
        `SELECT * FROM users WHERE id = ?`,
        [id]
      );
      if (!current) return;

      if (current._sync_status === 'pending_create') {
        await db.runAsync(`DELETE FROM users WHERE id = ?`, [id]);
        await db.runAsync(`DELETE FROM sync_queue WHERE local_id = ?`, [
          current._local_id,
        ]);
      } else {
        await db.runAsync(
          `UPDATE users SET _sync_status = 'pending_delete' WHERE id = ?`,
          [id]
        );
        await syncQueueRepository.enqueue(
          'users',
          'DELETE',
          current._local_id,
          id,
          null
        );
      }
    });
  },

  /**
   * Atualiza ou insere usuário recebido do servidor
   */
  async upsertFromServer(serverUser) {
    const db = await getDatabase();
    const existing = await db.getFirstAsync(
      `SELECT * FROM users WHERE id = ?`,
      [serverUser.id]
    );

    if (existing && existing._sync_status !== 'synced') {
      return;
    }

    const localId = existing?._local_id || generateUUID();
    const isActiveVal = serverUser.is_active ? 1 : 0;

    await db.runAsync(
      `INSERT OR REPLACE INTO users 
       (id, _local_id, name, crea, phone, email, role, is_active, _sync_status, _synced_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'synced', ?)`,
      [
        serverUser.id,
        localId,
        serverUser.name || '',
        serverUser.crea || '',
        serverUser.phone || '',
        serverUser.email || '',
        serverUser.role || 'ENGINEER',
        isActiveVal,
        Date.now(),
      ]
    );
  },

  /**
   * Substitui ID temporário pelo ID definitivo do servidor
   */
  async resolveServerId(localId, serverId) {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE users SET id = ?, _sync_status = 'synced', _synced_at = ? WHERE _local_id = ?`,
      [serverId, Date.now(), localId]
    );
  },

  /**
   * Remove do SQLite usuários que foram excluídos no servidor
   */
  async pruneDeleted(serverIds) {
    const db = await getDatabase();
    const serverIdSet = new Set(serverIds.map(Number));

    const localRows = await db.getAllAsync(
      `SELECT id FROM users WHERE _sync_status = 'synced' AND id > 0`
    );

    const idsToDelete = localRows
      .map((r) => r.id)
      .filter((id) => !serverIdSet.has(Number(id)));

    if (idsToDelete.length > 0) {
      await withTransaction(async () => {
        for (const id of idsToDelete) {
          await db.runAsync(`DELETE FROM users WHERE id = ?`, [id]);
        }
      });
      console.log(`[userRepository] ${idsToDelete.length} usuário(s) obsoleto(s) removido(s) do SQLite.`);
    }

    // Limpa registros pendentes de exclusão que já saíram da fila de sincronização
    await db.runAsync(`
      DELETE FROM users 
      WHERE _sync_status = 'pending_delete'
        AND _local_id NOT IN (SELECT local_id FROM sync_queue)
    `);
  },

  /**
   * Remove fisicamente o usuário do SQLite após confirmação de exclusão
   */
  async hardDelete(id, localId) {
    const db = await getDatabase();
    await db.runAsync(
      `DELETE FROM users WHERE id = ? OR _local_id = ?`,
      [id, localId]
    );
  },
};
