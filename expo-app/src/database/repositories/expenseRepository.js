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

  async getExpensesForUser(userId) {
    const db = await getDatabase();
    return await db.getAllAsync(`
      SELECT e.*, pr.name as project_name, pr.id as project_id
      FROM expenses e
      JOIN tasks t ON e.task_id = t.id AND t._sync_status != 'pending_delete'
      JOIN phases ph ON t.phase_id = ph.id AND ph._sync_status != 'pending_delete'
      JOIN projects pr ON ph.project_id = pr.id AND pr._sync_status != 'pending_delete'
      WHERE pr.user_id = ? AND e._sync_status != 'pending_delete'
      ORDER BY e.expense_date DESC
    `, [userId]);
  },

  async getByProject(projectId) {
    const db = await getDatabase();
    const rows = await db.getAllAsync(`
      SELECT 
        e.*, 
        t.name as task_name, 
        p.name as phase_name,
        ei.id as item_id,
        ei.material_id,
        ei.quantity,
        ei.unit_cost,
        ei.total as item_total,
        m.name as material_name,
        m.unit as material_unit
      FROM expenses e
      JOIN tasks t ON e.task_id = t.id AND t._sync_status != 'pending_delete'
      JOIN phases p ON t.phase_id = p.id AND p._sync_status != 'pending_delete'
      LEFT JOIN expense_items ei ON ei.expense_id = e.id AND ei._sync_status != 'pending_delete'
      LEFT JOIN materials m ON ei.material_id = m.id
      WHERE p.project_id = ? AND e._sync_status != 'pending_delete'
      ORDER BY e.expense_date DESC
    `, [projectId]);

    const expenseMap = new Map();
    for (const row of rows) {
      if (!expenseMap.has(row.id)) {
        expenseMap.set(row.id, {
          id: row.id,
          _local_id: row._local_id,
          description: row.description,
          value: Number(row.value) || 0,
          expense_date: row.expense_date,
          type: row.type,
          task_id: row.task_id,
          task_name: row.task_name,
          phase_name: row.phase_name,
          _sync_status: row._sync_status,
          _synced_at: row._synced_at,
          items: [],
          material_id: row.material_id || null,
          material_name: row.material_name || null,
          material_unit: row.material_unit || null,
          quantity: row.quantity !== null && row.quantity !== undefined ? Number(row.quantity) : null,
          unit_cost: row.unit_cost !== null && row.unit_cost !== undefined ? Number(row.unit_cost) : null,
        });
      }
      if (row.material_id) {
        expenseMap.get(row.id).items.push({
          id: row.item_id,
          material_id: row.material_id,
          material_name: row.material_name,
          material_unit: row.material_unit,
          quantity: Number(row.quantity) || 0,
          unit_cost: Number(row.unit_cost) || 0,
          total: Number(row.item_total) || 0,
        });
      }
    }
    return Array.from(expenseMap.values());
  },

  async getById(id) {
    const db = await getDatabase();
    const expense = await db.getFirstAsync(
      `SELECT e.*, t.name as task_name, p.name as phase_name
       FROM expenses e
       LEFT JOIN tasks t ON e.task_id = t.id
       LEFT JOIN phases p ON t.phase_id = p.id
       WHERE e.id = ? AND e._sync_status != 'pending_delete'`,
      [id]
    );
    if (!expense) return null;

    const items = await db.getAllAsync(
      `SELECT ei.*, m.name as material_name, m.unit as material_unit
       FROM expense_items ei
       LEFT JOIN materials m ON ei.material_id = m.id
       WHERE ei.expense_id = ? AND ei._sync_status != 'pending_delete'`,
      [id]
    );

    return {
      ...expense,
      value: Number(expense.value) || 0,
      items: items || [],
      material_id: items?.[0]?.material_id || null,
      material_name: items?.[0]?.material_name || null,
      material_unit: items?.[0]?.material_unit || null,
      quantity: items?.[0]?.quantity || null,
      unit_cost: items?.[0]?.unit_cost || null,
    };
  },

  async create(data) {
    const localId = generateUUID();
    const tempId = -Math.floor(Date.now() % 2147483647);

    return await withTransaction(async (db) => {
      let totalValue = data.value !== undefined && data.value !== null ? Number(data.value) : 0;
      if (data.type === 'MATERIAL' && data.items?.length) {
        totalValue = data.items.reduce(
          (sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.unit_cost) || 0),
          0
        );
      }

      await db.runAsync(
        `INSERT INTO expenses 
         (id, _local_id, description, value, expense_date, type, task_id, _sync_status, _synced_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'pending_create', ?)`,
        [
          tempId,
          localId,
          data.description || '',
          totalValue,
          data.expense_date || new Date().toISOString(),
          data.type || 'MATERIAL',
          data.task_id,
          Date.now(),
        ]
      );

      const createdItems = [];
      if (data.items?.length) {
        for (const item of data.items) {
          const itemLocalId = generateUUID();
          const itemTempId = -Math.floor(Date.now() % 2147483647);
          const qty = Number(item.quantity) || 1;
          const cost = Number(item.unit_cost) || 0;
          const total = qty * cost;

          await db.runAsync(
            `INSERT INTO expense_items 
             (id, _local_id, quantity, unit_cost, total, expense_id, material_id, _sync_status, _synced_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, 'pending_create', ?)`,
            [
              itemTempId,
              itemLocalId,
              qty,
              cost,
              total,
              tempId,
              item.material_id,
              Date.now(),
            ]
          );

          // Atualiza estoque local do material
          await db.runAsync(
            `UPDATE materials 
             SET current_quantity = MAX(0, current_quantity - ?) 
             WHERE id = ?`,
            [qty, item.material_id]
          );

          createdItems.push({
            id: itemTempId,
            _local_id: itemLocalId,
            quantity: qty,
            unit_cost: cost,
            total,
            material_id: item.material_id,
          });
        }
      }

      const queuePayload = {
        ...data,
        id: tempId,
        value: totalValue,
      };

      await syncQueueRepository.enqueue('expenses', 'CREATE', localId, null, queuePayload);

      return {
        id: tempId,
        _local_id: localId,
        ...data,
        value: totalValue,
        items: createdItems,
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

      const updatedValue = data.value !== undefined ? Number(data.value) : current.value;

      await db.runAsync(
        `UPDATE expenses 
         SET description = ?, value = ?, expense_date = ?, type = ?, _sync_status = ?, _synced_at = ?
         WHERE id = ?`,
        [
          data.description ?? current.description,
          updatedValue,
          data.expense_date ?? current.expense_date,
          data.type ?? current.type,
          newSyncStatus,
          Date.now(),
          id,
        ]
      );

      if (current._sync_status !== 'pending_create') {
        await syncQueueRepository.enqueue('expenses', 'UPDATE', current._local_id, id, {
          description: data.description ?? current.description,
          value: updatedValue,
          expense_date: data.expense_date ?? current.expense_date,
          type: data.type ?? current.type,
        });
      }

      return { ...current, ...data, value: updatedValue, _sync_status: newSyncStatus };
    });
  },

  async delete(id) {
    return await withTransaction(async (db) => {
      const current = await db.getFirstAsync(`SELECT * FROM expenses WHERE id = ?`, [id]);
      if (!current) return;

      const items = await db.getAllAsync(
        `SELECT * FROM expense_items WHERE expense_id = ?`,
        [id]
      );

      // Restaura estoque dos materiais no SQLite
      for (const item of items) {
        if (item.material_id && item.quantity) {
          await db.runAsync(
            `UPDATE materials SET current_quantity = current_quantity + ? WHERE id = ?`,
            [item.quantity, item.material_id]
          );
        }
      }

      if (current._sync_status === 'pending_create') {
        await db.runAsync(`DELETE FROM expense_items WHERE expense_id = ?`, [id]);
        await db.runAsync(`DELETE FROM expenses WHERE id = ?`, [id]);
        await db.runAsync(`DELETE FROM sync_queue WHERE local_id = ?`, [current._local_id]);
      } else {
        await db.runAsync(`UPDATE expense_items SET _sync_status = 'pending_delete' WHERE expense_id = ?`, [id]);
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

    await withTransaction(async () => {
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

      if (Array.isArray(serverExpense.expenseitem)) {
        await db.runAsync(
          `DELETE FROM expense_items WHERE expense_id = ? AND _sync_status = 'synced'`,
          [serverExpense.id]
        );
        for (const it of serverExpense.expenseitem) {
          const itemVal = Number(it.unit_cost) || 0;
          const itemTotal = Number(it.total) || ((Number(it.quantity) || 1) * itemVal);
          await db.runAsync(
            `INSERT OR REPLACE INTO expense_items 
             (id, _local_id, quantity, unit_cost, total, expense_id, material_id, _sync_status, _synced_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, 'synced', ?)`,
            [
              it.id,
              generateUUID(),
              it.quantity,
              itemVal,
              itemTotal,
              serverExpense.id,
              it.material_id,
              Date.now(),
            ]
          );
        }
      }
    });
  },

  async resolveServerId(localId, serverId, oldTempId) {
    const db = await getDatabase();
    await withTransaction(async () => {
      await db.runAsync(
        `UPDATE expenses SET id = ?, _sync_status = 'synced', _synced_at = ? WHERE _local_id = ?`,
        [serverId, Date.now(), localId]
      );
      if (oldTempId) {
        await db.runAsync(
          `UPDATE expense_items SET expense_id = ?, _sync_status = 'synced', _synced_at = ? WHERE expense_id = ?`,
          [serverId, Date.now(), oldTempId]
        );
      }
    });
  },

  /**
   * Remove do SQLite despesas que foram excluídas no servidor
   */
  async pruneDeleted(serverIds) {
    if (!serverIds || serverIds.length === 0) return;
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
          await db.runAsync(`DELETE FROM expense_items WHERE expense_id = ?`, [id]);
          await db.runAsync(`DELETE FROM expenses WHERE id = ?`, [id]);
        }
      });
      console.log(`[expenseRepository] ${idsToDelete.length} despesa(s) obsoleta(s) removida(s) do SQLite.`);
    }

    // Limpa registros pendentes de exclusão que já saíram da fila de sincronização
    await db.runAsync(`
      DELETE FROM expense_items
      WHERE expense_id IN (
        SELECT id FROM expenses
        WHERE _sync_status = 'pending_delete'
          AND _local_id NOT IN (SELECT local_id FROM sync_queue)
      )
    `);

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
    await withTransaction(async () => {
      if (id) {
        await db.runAsync(`DELETE FROM expense_items WHERE expense_id = ?`, [id]);
        await db.runAsync(`DELETE FROM expenses WHERE id = ?`, [id]);
      }
      if (localId) {
        await db.runAsync(`DELETE FROM expenses WHERE _local_id = ?`, [localId]);
      }
    });
  },
};
