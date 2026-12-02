import * as SQLite from 'expo-sqlite';
import { CREATE_TABLES_SQL } from './schema';

const DB_NAME = 'buildflow.db';
let dbInstance = null;
let dbPromise = null;
let initPromise = null;

/**
 * Retorna a instância ativa do banco de dados SQLite
 * Garante singleton real mesmo com múltiplas chamadas concorrentes.
 */
export const getDatabase = async () => {
  if (dbInstance) {
    return dbInstance;
  }
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync(DB_NAME)
      .then((db) => {
        dbInstance = db;
        return db;
      })
      .catch((err) => {
        dbPromise = null;
        throw err;
      });
  }
  return dbPromise;
};

/**
 * Inicializa as tabelas, índices e pragmas do SQLite (executado uma única vez)
 */
export const initDatabase = async () => {
  if (!initPromise) {
    initPromise = (async () => {
      try {
        const db = await getDatabase();
        await db.execAsync('PRAGMA busy_timeout = 5000;');
        await db.execAsync(CREATE_TABLES_SQL);
        console.log('[SQLite] Banco de dados inicializado com sucesso.');
        return db;
      } catch (error) {
        initPromise = null;
        console.error('[SQLite Error] Falha ao inicializar o banco de dados:', error);
        throw error;
      }
    })();
  }
  return initPromise;
};

/**
 * Executa uma transação no banco de dados SQLite
 * @param {Function} callback - Função assíncrona que recebe o db e executa operações
 */
export const withTransaction = async (callback) => {
  const db = await getDatabase();
  return await db.withTransactionAsync(async () => {
    return await callback(db);
  });
};

/**
 * Utilitário para limpar todos os dados do banco local (ex: ao fazer logout completo)
 */
export const clearLocalDatabase = async () => {
  const db = await getDatabase();
  await db.execAsync(`
    DELETE FROM sync_queue;
    DELETE FROM budget_items;
    DELETE FROM budgets;
    DELETE FROM expense_items;
    DELETE FROM expenses;
    DELETE FROM tasks;
    DELETE FROM phases;
    DELETE FROM projects;
    DELETE FROM materials;
    DELETE FROM customers;
    DELETE FROM users;
    DELETE FROM app_metadata;
  `);
  console.log('[SQLite] Dados locais apagados com sucesso.');
};
