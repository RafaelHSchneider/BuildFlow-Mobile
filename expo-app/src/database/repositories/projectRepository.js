import { getDatabase, withTransaction } from '../index';
import { syncQueueRepository } from './syncQueueRepository';
import { generateUUID } from '../utils';

export const projectRepository = {
  /**
   * Retorna todos os projetos ativos com dados do cliente e engenheiro
   */
  async getAll(userId = null) {
    const db = await getDatabase();
    let query = `
      SELECT 
        p.*,
        c.name as customer_name,
        c.email as customer_email,
        u.name as user_name,
        u.email as user_email
      FROM projects p
      LEFT JOIN customers c ON p.customer_id = c.id AND c._sync_status != 'pending_delete'
      LEFT JOIN users u ON p.user_id = u.id AND u._sync_status != 'pending_delete'
      WHERE p._sync_status != 'pending_delete'
    `;
    const params = [];
    if (userId) {
      query += ` AND p.user_id = ?`;
      params.push(userId);
    }
    query += ` ORDER BY p.start_date DESC`;

    const rows = await db.getAllAsync(query, params);

    return rows.map((r) => ({
      ...r,
      customer: r.customer_id
        ? { id: r.customer_id, name: r.customer_name, email: r.customer_email }
        : null,
      user: r.user_id
        ? { id: r.user_id, name: r.user_name, email: r.user_email }
        : null,
    }));
  },

  /**
   * Busca um projeto por ID com etapas e orçamento
   */
  async getById(id) {
    const db = await getDatabase();
    const project = await db.getFirstAsync(
      `SELECT p.*, c.name as customer_name, u.name as user_name 
       FROM projects p 
       LEFT JOIN customers c ON p.customer_id = c.id AND c._sync_status != 'pending_delete'
       LEFT JOIN users u ON p.user_id = u.id AND u._sync_status != 'pending_delete'
       WHERE p.id = ? AND p._sync_status != 'pending_delete'`,
      [id]
    );

    if (!project) return null;

    const phases = await db.getAllAsync(
      `SELECT * FROM phases WHERE project_id = ? AND _sync_status != 'pending_delete' ORDER BY id ASC`,
      [id]
    );

    return {
      ...project,
      customer: project.customer_id
        ? { id: project.customer_id, name: project.customer_name }
        : null,
      user: project.user_id
        ? { id: project.user_id, name: project.user_name }
        : null,
      phases,
    };
  },

  /**
   * Cria novo projeto localmente e enfileira para sync
   */
  async create(data) {
    const localId = generateUUID();
    const tempId = -Math.floor(Date.now() % 2147483647);

    return await withTransaction(async (db) => {
      await db.runAsync(
        `INSERT INTO projects 
         (id, _local_id, name, description, status, start_date, estimated_date, completion_date, address, city, zip_code, total_value, customer_id, user_id, _sync_status, _synced_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_create', ?)`,
        [
          tempId,
          localId,
          data.name || '',
          data.description || '',
          data.status || 'PENDING',
          data.start_date || new Date().toISOString(),
          data.estimated_date || null,
          data.completion_date || null,
          data.address || '',
          data.city || '',
          data.zip_code || '',
          data.total_value || 0,
          data.customer_id || null,
          data.user_id || null,
          Date.now(),
        ]
      );

      await syncQueueRepository.enqueue('projects', 'CREATE', localId, null, data);

      return {
        id: tempId,
        _local_id: localId,
        ...data,
        _sync_status: 'pending_create',
      };
    });
  },

  /**
   * Atualiza um projeto localmente
   */
  async update(id, data) {
    return await withTransaction(async (db) => {
      const current = await db.getFirstAsync(
        `SELECT * FROM projects WHERE id = ?`,
        [id]
      );
      if (!current) throw new Error(`Projeto ${id} não encontrado`);

      const newSyncStatus =
        current._sync_status === 'pending_create'
          ? 'pending_create'
          : 'pending_update';

      await db.runAsync(
        `UPDATE projects 
         SET name = ?, description = ?, status = ?, start_date = ?, estimated_date = ?, 
             completion_date = ?, address = ?, city = ?, zip_code = ?, total_value = ?, 
             customer_id = ?, user_id = ?, _sync_status = ?, _synced_at = ?
         WHERE id = ?`,
        [
          data.name ?? current.name,
          data.description ?? current.description,
          data.status ?? current.status,
          data.start_date ?? current.start_date,
          data.estimated_date ?? current.estimated_date,
          data.completion_date ?? current.completion_date,
          data.address ?? current.address,
          data.city ?? current.city,
          data.zip_code ?? current.zip_code,
          data.total_value ?? current.total_value,
          data.customer_id ?? current.customer_id,
          data.user_id ?? current.user_id,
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
          'projects',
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
   * Remove um projeto
   */
  async delete(id) {
    return await withTransaction(async (db) => {
      const current = await db.getFirstAsync(
        `SELECT * FROM projects WHERE id = ?`,
        [id]
      );
      if (!current) return;

      if (current._sync_status === 'pending_create') {
        await db.runAsync(`DELETE FROM projects WHERE id = ?`, [id]);
        await db.runAsync(`DELETE FROM sync_queue WHERE local_id = ?`, [
          current._local_id,
        ]);
      } else {
        await db.runAsync(
          `UPDATE projects SET _sync_status = 'pending_delete' WHERE id = ?`,
          [id]
        );
        await syncQueueRepository.enqueue(
          'projects',
          'DELETE',
          current._local_id,
          id,
          null
        );
      }
    });
  },

  /**
   * Atualiza ou insere projeto recebido do servidor
   */
  async upsertFromServer(serverProject) {
    const db = await getDatabase();
    const existing = await db.getFirstAsync(
      `SELECT * FROM projects WHERE id = ?`,
      [serverProject.id]
    );

    if (existing && existing._sync_status !== 'synced') {
      return;
    }

    const localId = existing?._local_id || generateUUID();
    const totalVal = serverProject.total_value
      ? Number(serverProject.total_value)
      : 0;

    await db.runAsync(
      `INSERT OR REPLACE INTO projects 
       (id, _local_id, name, description, status, start_date, estimated_date, completion_date, address, city, zip_code, total_value, customer_id, user_id, _sync_status, _synced_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'synced', ?)`,
      [
        serverProject.id,
        localId,
        serverProject.name || '',
        serverProject.description || '',
        serverProject.status || 'PENDING',
        serverProject.start_date || '',
        serverProject.estimated_date || null,
        serverProject.completion_date || null,
        serverProject.address || '',
        serverProject.city || '',
        serverProject.zip_code || '',
        totalVal,
        serverProject.customer_id || null,
        serverProject.user_id || null,
        Date.now(),
      ]
    );
  },

  /**
   * Substitui ID temporário pelo ID definitivo do servidor e atualiza FKs dependentes
   */
  async resolveServerId(localId, serverId, oldTempId) {
    const db = await getDatabase();
    await withTransaction(async () => {
      await db.runAsync(
        `UPDATE projects SET id = ?, _sync_status = 'synced', _synced_at = ? WHERE _local_id = ?`,
        [serverId, Date.now(), localId]
      );

      // Atualiza fases locais criadas offline apontando pro ID temporário
      if (oldTempId) {
        await db.runAsync(
          `UPDATE phases SET project_id = ? WHERE project_id = ?`,
          [serverId, oldTempId]
        );
        await syncQueueRepository.updateReferencedId('project_id', oldTempId, serverId);
      }
    });
  },

  /**
   * Remove do SQLite projetos que foram excluídos no servidor, limpando dados dependentes
   */
  async pruneDeleted(serverIds) {
    const db = await getDatabase();
    const serverIdSet = new Set(serverIds.map(Number));

    const localRows = await db.getAllAsync(
      `SELECT id FROM projects WHERE _sync_status = 'synced' AND id > 0`
    );

    const idsToDelete = localRows
      .map((r) => r.id)
      .filter((id) => !serverIdSet.has(Number(id)));

    if (idsToDelete.length > 0) {
      await withTransaction(async () => {
        for (const id of idsToDelete) {
          await db.runAsync(`
            DELETE FROM expenses WHERE task_id IN (
              SELECT t.id FROM tasks t 
              JOIN phases ph ON t.phase_id = ph.id 
              WHERE ph.project_id = ?
            )
          `, [id]);
          await db.runAsync(`
            DELETE FROM tasks WHERE phase_id IN (
              SELECT id FROM phases WHERE project_id = ?
            )
          `, [id]);
          await db.runAsync(`DELETE FROM phases WHERE project_id = ?`, [id]);
          await db.runAsync(`DELETE FROM projects WHERE id = ?`, [id]);
        }
      });
      console.log(`[projectRepository] ${idsToDelete.length} projeto(s) obsoleto(s) e dependências removidos do SQLite.`);
    }

    // Limpa registros pendentes de exclusão que já saíram da fila de sincronização
    await db.runAsync(`
      DELETE FROM projects 
      WHERE _sync_status = 'pending_delete'
        AND _local_id NOT IN (SELECT local_id FROM sync_queue)
    `);
  },

  /**
   * Remove fisicamente o projeto e dependências do SQLite após confirmação de exclusão
   */
  async hardDelete(id, localId) {
    const db = await getDatabase();
    await withTransaction(async () => {
      const proj = await db.getFirstAsync(
        `SELECT id FROM projects WHERE id = ? OR _local_id = ?`,
        [id, localId]
      );
      if (proj?.id) {
        await db.runAsync(`
          DELETE FROM expenses WHERE task_id IN (
            SELECT t.id FROM tasks t 
            JOIN phases ph ON t.phase_id = ph.id 
            WHERE ph.project_id = ?
          )
        `, [proj.id]);
        await db.runAsync(`
          DELETE FROM tasks WHERE phase_id IN (
            SELECT id FROM phases WHERE project_id = ?
          )
        `, [proj.id]);
        await db.runAsync(`DELETE FROM phases WHERE project_id = ?`, [proj.id]);
      }
      await db.runAsync(`DELETE FROM projects WHERE id = ? OR _local_id = ?`, [id, localId]);
    });
  },
};
