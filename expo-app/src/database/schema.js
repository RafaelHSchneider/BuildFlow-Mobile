/**
 * Schema DDL para o banco de dados SQLite local (BuildFlow Mobile)
 * Espelhado a partir do schema Prisma do backend com colunas de controle de sincronização.
 */

export const CREATE_TABLES_SQL = `
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  -- Tabela de metadados da aplicação (versão de schema, último sync, etc)
  CREATE TABLE IF NOT EXISTS app_metadata (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  -- Fila de Sincronização (Outbox Pattern)
  CREATE TABLE IF NOT EXISTS sync_queue (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entity TEXT NOT NULL,
    action TEXT NOT NULL,
    local_id TEXT NOT NULL,
    server_id INTEGER,
    payload TEXT,
    created_at INTEGER NOT NULL,
    attempts INTEGER DEFAULT 0,
    last_error TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_sync_queue_entity ON sync_queue (entity);
  CREATE INDEX IF NOT EXISTS idx_sync_queue_action ON sync_queue (action);
  CREATE INDEX IF NOT EXISTS idx_sync_queue_created ON sync_queue (created_at);

  -- Usuários
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    _local_id TEXT UNIQUE,
    name TEXT NOT NULL,
    crea TEXT,
    phone TEXT,
    email TEXT,
    role TEXT DEFAULT 'ENGINEER',
    is_active INTEGER DEFAULT 1,
    _sync_status TEXT DEFAULT 'synced',
    _synced_at INTEGER
  );

  CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);

  -- Clientes
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY,
    _local_id TEXT UNIQUE,
    name TEXT NOT NULL,
    cpf TEXT,
    phone TEXT,
    email TEXT,
    address TEXT,
    _sync_status TEXT DEFAULT 'synced',
    _synced_at INTEGER
  );

  CREATE INDEX IF NOT EXISTS idx_customers_name ON customers (name);
  CREATE INDEX IF NOT EXISTS idx_customers_cpf ON customers (cpf);

  -- Projetos (Obras)
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY,
    _local_id TEXT UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'PENDING',
    start_date TEXT,
    estimated_date TEXT,
    completion_date TEXT,
    address TEXT,
    city TEXT,
    zip_code TEXT,
    total_value REAL DEFAULT 0,
    customer_id INTEGER,
    user_id INTEGER,
    _sync_status TEXT DEFAULT 'synced',
    _synced_at INTEGER
  );

  CREATE INDEX IF NOT EXISTS idx_projects_customer ON projects (customer_id);
  CREATE INDEX IF NOT EXISTS idx_projects_user ON projects (user_id);
  CREATE INDEX IF NOT EXISTS idx_projects_status ON projects (status);

  -- Etapas (Phases)
  CREATE TABLE IF NOT EXISTS phases (
    id INTEGER PRIMARY KEY,
    _local_id TEXT UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'PENDING',
    start_date TEXT,
    completion_date TEXT,
    project_id INTEGER,
    _sync_status TEXT DEFAULT 'synced',
    _synced_at INTEGER
  );

  CREATE INDEX IF NOT EXISTS idx_phases_project ON phases (project_id);

  -- Tarefas (Tasks)
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY,
    _local_id TEXT UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    estimated_date TEXT,
    completion_date TEXT,
    phase_id INTEGER,
    _sync_status TEXT DEFAULT 'synced',
    _synced_at INTEGER
  );

  CREATE INDEX IF NOT EXISTS idx_tasks_phase ON tasks (phase_id);

  -- Despesas (Expenses)
  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY,
    _local_id TEXT UNIQUE,
    description TEXT,
    value REAL DEFAULT 0,
    expense_date TEXT,
    type TEXT DEFAULT 'MATERIAL',
    task_id INTEGER,
    _sync_status TEXT DEFAULT 'synced',
    _synced_at INTEGER
  );

  CREATE INDEX IF NOT EXISTS idx_expenses_task ON expenses (task_id);

  -- Itens de Despesa (Expense Items)
  CREATE TABLE IF NOT EXISTS expense_items (
    id INTEGER PRIMARY KEY,
    _local_id TEXT UNIQUE,
    quantity INTEGER DEFAULT 1,
    unit_cost REAL DEFAULT 0,
    total REAL DEFAULT 0,
    expense_id INTEGER,
    material_id INTEGER,
    _sync_status TEXT DEFAULT 'synced',
    _synced_at INTEGER
  );

  CREATE INDEX IF NOT EXISTS idx_expense_items_expense ON expense_items (expense_id);

  -- Materiais
  CREATE TABLE IF NOT EXISTS materials (
    id INTEGER PRIMARY KEY,
    _local_id TEXT UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    unit TEXT DEFAULT 'UNIT',
    unit_price REAL DEFAULT 0,
    current_quantity INTEGER DEFAULT 0,
    _sync_status TEXT DEFAULT 'synced',
    _synced_at INTEGER
  );

  -- Orçamentos (Budgets)
  CREATE TABLE IF NOT EXISTS budgets (
    id INTEGER PRIMARY KEY,
    _local_id TEXT UNIQUE,
    name TEXT,
    description TEXT,
    project_id INTEGER,
    _sync_status TEXT DEFAULT 'synced',
    _synced_at INTEGER
  );

  -- Itens de Orçamento (Budget Items)
  CREATE TABLE IF NOT EXISTS budget_items (
    id INTEGER PRIMARY KEY,
    _local_id TEXT UNIQUE,
    description TEXT,
    quantity INTEGER DEFAULT 1,
    unit_price REAL DEFAULT 0,
    total REAL DEFAULT 0,
    budget_id INTEGER,
    _sync_status TEXT DEFAULT 'synced',
    _synced_at INTEGER
  );
`;
