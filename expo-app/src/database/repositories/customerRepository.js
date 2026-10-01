import { getDatabase, withTransaction } from '../index';
import { syncQueueRepository } from './syncQueueRepository';
import { generateUUID } from '../utils';

export const customerRepository = {
  /**
   * Retorna todos os clientes não marcados para exclusão
   */
  async getAll() {
    const db = await getDatabase();
    return await db.getAllAsync(
      `SELECT * FROM customers WHERE _sync_status != 'pending_delete' ORDER BY name ASC`
    );
  },

  /**
   * Busca cliente por ID
   */
  async getById(id) {
    const db = await getDatabase();
    return await db.getFirstAsync(
      `SELECT * FROM customers WHERE id = ? AND _sync_status != 'pending_delete'`,
      [id]
    );
  },

  /**
   * Cria um novo cliente localmente e registra a ação na fila de sincronização
   */
  async create(data) {
    const localId = generateUUID();
    // ID temporário negativo para não colidir com IDs autoincrement do servidor
    const tempId = -Math.floor(Date.now() % 2147483647);

    return await withTransaction(async (db) => {
      await db.runAsync(
        `INSERT INTO customers (id, _local_id, name, cpf, phone, email, address, _sync_status, _synced_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'pending_create', ?)`,
        [
          tempId,
          localId,
          data.name || '',
          data.cpf || '',
          data.phone || '',
          data.email || '',
          data.address || '',
          Date.now(),
        ]
      );

      // Adiciona à fila de sync
      await syncQueueRepository.enqueue('customers', 'CREATE', localId, null, data);

      return {
        id: tempId,
        _local_id: localId,
        ...data,
        _sync_status: 'pending_create',
      };
    });
  },

  /**
   * Atualiza um cliente localmente e registra a ação na fila de sincronização
   */
  async update(id, data) {
    return await withTransaction(async (db) => {
      const current = await db.getFirstAsync(
        `SELECT * FROM customers WHERE id = ?`,
        [id]
      );

      if (!current) throw new Error(`Cliente ${id} não encontrado`);

      const newSyncStatus =
        current._sync_status === 'pending_create'
          ? 'pending_create'
          : 'pending_update';

      await db.runAsync(
        `UPDATE customers 
         SET name = ?, cpf = ?, phone = ?, email = ?, address = ?, _sync_status = ?, _synced_at = ?
         WHERE id = ?`,
        [
          data.name ?? current.name,
          data.cpf ?? current.cpf,
          data.phone ?? current.phone,
          data.email ?? current.email,
          data.address ?? current.address,
          newSyncStatus,
          Date.now(),
          id,
        ]
      );

      // Se ainda não foi para o servidor, apenas atualiza o payload na fila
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
          'customers',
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
   * Remove um cliente localmente ou marca como pending_delete
   */
  async delete(id) {
    return await withTransaction(async (db) => {
      const current = await db.getFirstAsync(
        `SELECT * FROM customers WHERE id = ?`,
        [id]
      );

      if (!current) return;

      if (current._sync_status === 'pending_create') {
        // Registro nunca subiu pro servidor: pode apagar fisicamente
        await db.runAsync(`DELETE FROM customers WHERE id = ?`, [id]);
        await db.runAsync(`DELETE FROM sync_queue WHERE local_id = ?`, [
          current._local_id,
        ]);
      } else {
        // Marca para exclusão no servidor
        await db.runAsync(
          `UPDATE customers SET _sync_status = 'pending_delete' WHERE id = ?`,
          [id]
        );
        await syncQueueRepository.enqueue(
          'customers',
          'DELETE',
          current._local_id,
          id,
          null
        );
      }
    });
  },

  /**
   * Atualiza ou insere cliente recebido do servidor durante o Pull
   */
  async upsertFromServer(serverCustomer) {
    const db = await getDatabase();
    const existing = await db.getFirstAsync(
      `SELECT * FROM customers WHERE id = ?`,
      [serverCustomer.id]
    );

    // Se houver alteração local pendente, não sobrescreve
    if (existing && existing._sync_status !== 'synced') {
      return;
    }

    const localId = existing?._local_id || generateUUID();
    const addressStr =
      typeof serverCustomer.address === 'object'
        ? JSON.stringify(serverCustomer.address)
        : serverCustomer.address || '';

    await db.runAsync(
      `INSERT OR REPLACE INTO customers 
       (id, _local_id, name, cpf, phone, email, address, _sync_status, _synced_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'synced', ?)`,
      [
        serverCustomer.id,
        localId,
        serverCustomer.name || '',
        serverCustomer.cpf || '',
        serverCustomer.phone || '',
        serverCustomer.email || '',
        addressStr,
        Date.now(),
      ]
    );
  },

  /**
   * Substitui ID temporário local pelo ID retornado pelo servidor após criação
   */
  async resolveServerId(localId, serverId) {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE customers SET id = ?, _sync_status = 'synced', _synced_at = ? WHERE _local_id = ?`,
      [serverId, Date.now(), localId]
    );
  },

  /**
   * Remove do SQLite registros que foram excluídos no servidor
   */
  async pruneDeleted(serverIds) {
    const db = await getDatabase();
    const serverIdSet = new Set(serverIds.map(Number));

    const localRows = await db.getAllAsync(
      `SELECT id FROM customers WHERE _sync_status = 'synced' AND id > 0`
    );

    const idsToDelete = localRows
      .map((r) => r.id)
      .filter((id) => !serverIdSet.has(Number(id)));

    if (idsToDelete.length > 0) {
      await withTransaction(async () => {
        for (const id of idsToDelete) {
          await db.runAsync(`DELETE FROM customers WHERE id = ?`, [id]);
        }
      });
      console.log(`[customerRepository] ${idsToDelete.length} cliente(s) obsoleto(s) removido(s) do SQLite.`);
    }

    // Limpa registros pendentes de exclusão que já saíram da fila de sincronização
    await db.runAsync(`
      DELETE FROM customers 
      WHERE _sync_status = 'pending_delete'
        AND _local_id NOT IN (SELECT local_id FROM sync_queue)
    `);
  },

  /**
   * Remove fisicamente o cliente do SQLite após confirmação de exclusão
   */
  async hardDelete(id, localId) {
    const db = await getDatabase();
    await db.runAsync(
      `DELETE FROM customers WHERE id = ? OR _local_id = ?`,
      [id, localId]
    );
  },
};
