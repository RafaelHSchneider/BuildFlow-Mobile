import { getDatabase } from '../index';

export const syncQueueRepository = {
  /**
   * Adiciona uma operação de sincronização à fila
   */
  async enqueue(entity, action, localId, serverId = null, payload = null) {
    const db = await getDatabase();
    const payloadStr = payload ? JSON.stringify(payload) : null;
    const now = Date.now();

    const result = await db.runAsync(
      `INSERT INTO sync_queue (entity, action, local_id, server_id, payload, created_at, attempts)
       VALUES (?, ?, ?, ?, ?, ?, 0)`,
      [entity, action, localId, serverId, payloadStr, now]
    );

    return result.lastInsertRowId;
  },

  /**
   * Retorna as próximas operações pendentes da fila (FIFO)
   */
  async peek(limit = 20) {
    const db = await getDatabase();
    const rows = await db.getAllAsync(
      `SELECT * FROM sync_queue ORDER BY id ASC LIMIT ?`,
      [limit]
    );

    return rows.map((row) => ({
      ...row,
      payload: row.payload ? JSON.parse(row.payload) : null,
    }));
  },

  /**
   * Remove um item da fila após envio com sucesso
   */
  async remove(id) {
    const db = await getDatabase();
    await db.runAsync(`DELETE FROM sync_queue WHERE id = ?`, [id]);
  },

  /**
   * Incrementa contagem de tentativas e salva mensagem de erro
   */
  async markFailed(id, errorMessage) {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE sync_queue SET attempts = attempts + 1, last_error = ? WHERE id = ?`,
      [errorMessage, id]
    );
  },

  /**
   * Retorna a quantidade de operações pendentes na fila
   */
  async getPendingCount() {
    const db = await getDatabase();
    const result = await db.getFirstAsync(
      `SELECT COUNT(*) as count FROM sync_queue`
    );
    return result?.count || 0;
  },

  /**
   * Atualiza referências de IDs provisórios para o novo server_id nos payloads pendentes
   */
  async updateReferencedId(foreignKeyName, oldId, newId) {
    const db = await getDatabase();
    const rows = await db.getAllAsync(
      `SELECT id, payload FROM sync_queue WHERE payload LIKE ?`,
      [`%"${foreignKeyName}":${oldId}%`]
    );

    for (const row of rows) {
      try {
        const payload = JSON.parse(row.payload);
        if (payload[foreignKeyName] === oldId) {
          payload[foreignKeyName] = newId;
          await db.runAsync(
            `UPDATE sync_queue SET payload = ? WHERE id = ?`,
            [JSON.stringify(payload), row.id]
          );
        }
      } catch (err) {
        console.warn(`[SyncQueue] Erro ao atualizar FK em payload:`, err);
      }
    }
  },

  /**
   * Limpa a fila inteira
   */
  async clear() {
    const db = await getDatabase();
    await db.runAsync(`DELETE FROM sync_queue`);
  },
};
