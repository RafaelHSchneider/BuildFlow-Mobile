# Diagrama Entidade-Relacionamento (DER) — Bancos de Dados do BuildFlow

Este documento apresenta os diagramas Entidade-Relacionamento dos dois bancos de dados do projeto **BuildFlow Mobile**:

1. **Banco de Dados Remoto (Backend):** MySQL gerenciado via Prisma ORM ([schema.prisma](file:///c:/Users/rafae/Desktop/BuildFlow-Mobile/expo-app/backend/prisma/schema.prisma)).
2. **Banco de Dados Local (Mobile):** SQLite gerenciado via `expo-sqlite` para operação *offline-first* ([schema.js](file:///c:/Users/rafae/Desktop/BuildFlow-Mobile/expo-app/src/database/schema.js)).

---

## 1. Banco de Dados Remoto — MySQL (Backend / Prisma)

Banco relacional centralizado (hospedado na Aiven Cloud) com **10 tabelas** e integridade referencial explícita via chaves estrangeiras.

```mermaid
erDiagram
    user {
        int id PK
        varchar name
        varchar crea UK
        varchar phone
        varchar email UK
        varchar password
        enum role "ADMIN | ENGINEER"
        boolean is_active
    }

    customer {
        int id PK
        varchar cpf UK
        varchar phone
        varchar email UK
        varchar address
        varchar name
    }

    project {
        int id PK
        varchar name
        varchar description
        enum status "PENDING | IN_PROGRESS | COMPLETED"
        datetime start_date
        datetime estimated_date
        datetime completion_date
        varchar address
        varchar city
        varchar zip_code
        decimal total_value
        int customer_id FK
        int user_id FK
    }

    budget {
        int id PK
        varchar name
        varchar description
        int project_id FK, UK
    }

    budgetitem {
        int id PK
        varchar description
        int quantity
        decimal unit_price
        decimal total
        int budget_id FK
    }

    phase {
        int id PK
        varchar name
        varchar description
        enum status "PENDING | IN_PROGRESS | COMPLETED"
        datetime start_date
        datetime completion_date
        int project_id FK
    }

    task {
        int id PK
        varchar name
        varchar description
        datetime estimated_date
        datetime completion_date
        int phase_id FK
    }

    expense {
        int id PK
        varchar description
        decimal value
        datetime expense_date
        enum type "MATERIAL | SERVICE | TRANSPORT"
        int task_id FK
    }

    expenseitem {
        int id PK
        int quantity
        decimal unit_cost
        decimal total
        int expense_id FK
        int material_id FK
    }

    material {
        int id PK
        varchar name
        varchar description
        enum unit "M2 | WEIGHT | UNIT"
        decimal unit_price
        int current_quantity
    }

    customer ||--o{ project : "contrata (NoAction)"
    user ||--o{ project : "gerencia (NoAction)"
    project ||--o| budget : "possui (Cascade)"
    budget ||--o{ budgetitem : "contem (Cascade)"
    project ||--o{ phase : "divide-se em (Cascade)"
    phase ||--o{ task : "contem (Cascade)"
    task ||--o{ expense : "gera (Cascade)"
    expense ||--o{ expenseitem : "detalha (Cascade)"
    material ||--o{ expenseitem : "utilizado em (NoAction)"
```

### Enums do Banco Remoto (MySQL)

| Enum | Valores |
| :--- | :--- |
| `user_role` | `ADMIN`, `ENGINEER` |
| `project_status` | `PENDING`, `IN_PROGRESS`, `COMPLETED` |
| `phase_status` | `PENDING`, `IN_PROGRESS`, `COMPLETED` |
| `expense_type` | `MATERIAL`, `SERVICE`, `TRANSPORT` |
| `material_unit` | `M2`, `WEIGHT`, `UNIT` |

---

## 2. Banco de Dados Local — SQLite (Mobile / Offline-First)

Espelha as 10 entidades do backend em formato otimizado para uso offline (com colunas de controle `_local_id`, `_sync_status` e `_synced_at`), além de **2 tabelas auxiliares de infraestrutura** (`sync_queue` e `app_metadata`), totalizando **12 tabelas**.

> **Nota:** No SQLite local, os relacionamentos entre as tabelas de negócio são mantidos por chaves lógicas (com índices dedicados) para permitir criação e edição offline antes da atribuição de IDs definitivos pelo servidor.

```mermaid
erDiagram
    app_metadata {
        TEXT key PK
        TEXT value
    }

    sync_queue {
        INTEGER id PK
        TEXT entity
        TEXT action
        TEXT local_id
        INTEGER server_id
        TEXT payload
        INTEGER created_at
        INTEGER attempts
        TEXT last_error
    }

    users {
        INTEGER id PK
        TEXT _local_id UK
        TEXT name
        TEXT crea
        TEXT phone
        TEXT email
        TEXT role
        INTEGER is_active
        TEXT _sync_status
        INTEGER _synced_at
    }

    customers {
        INTEGER id PK
        TEXT _local_id UK
        TEXT name
        TEXT cpf
        TEXT phone
        TEXT email
        TEXT address
        TEXT _sync_status
        INTEGER _synced_at
    }

    projects {
        INTEGER id PK
        TEXT _local_id UK
        TEXT name
        TEXT description
        TEXT status
        TEXT start_date
        TEXT estimated_date
        TEXT completion_date
        TEXT address
        TEXT city
        TEXT zip_code
        REAL total_value
        INTEGER customer_id FK
        INTEGER user_id FK
        TEXT _sync_status
        INTEGER _synced_at
    }

    budgets {
        INTEGER id PK
        TEXT _local_id UK
        TEXT name
        TEXT description
        INTEGER project_id FK
        TEXT _sync_status
        INTEGER _synced_at
    }

    budget_items {
        INTEGER id PK
        TEXT _local_id UK
        TEXT description
        INTEGER quantity
        REAL unit_price
        REAL total
        INTEGER budget_id FK
        TEXT _sync_status
        INTEGER _synced_at
    }

    phases {
        INTEGER id PK
        TEXT _local_id UK
        TEXT name
        TEXT description
        TEXT status
        TEXT start_date
        TEXT completion_date
        INTEGER project_id FK
        TEXT _sync_status
        INTEGER _synced_at
    }

    tasks {
        INTEGER id PK
        TEXT _local_id UK
        TEXT name
        TEXT description
        TEXT estimated_date
        TEXT completion_date
        INTEGER phase_id FK
        TEXT _sync_status
        INTEGER _synced_at
    }

    expenses {
        INTEGER id PK
        TEXT _local_id UK
        TEXT description
        REAL value
        TEXT expense_date
        TEXT type
        INTEGER task_id FK
        TEXT _sync_status
        INTEGER _synced_at
    }

    expense_items {
        INTEGER id PK
        TEXT _local_id UK
        INTEGER quantity
        REAL unit_cost
        REAL total
        INTEGER expense_id FK
        INTEGER material_id FK
        TEXT _sync_status
        INTEGER _synced_at
    }

    materials {
        INTEGER id PK
        TEXT _local_id UK
        TEXT name
        TEXT description
        TEXT unit
        REAL unit_price
        INTEGER current_quantity
        TEXT _sync_status
        INTEGER _synced_at
    }

    customers ||--o{ projects : "customer_id"
    users ||--o{ projects : "user_id"
    projects ||--o| budgets : "project_id"
    budgets ||--o{ budget_items : "budget_id"
    projects ||--o{ phases : "project_id"
    phases ||--o{ tasks : "phase_id"
    tasks ||--o{ expenses : "task_id"
    expenses ||--o{ expense_items : "expense_id"
    materials ||--o{ expense_items : "material_id"
```

---

## 3. Principais Diferenças entre os Dois Bancos

| Aspecto | MySQL (Backend / Prisma) | SQLite (Mobile / Local) |
| :--- | :--- | :--- |
| **Total de tabelas** | 10 tabelas de negócio | 10 tabelas espelhadas + 2 de controle (`sync_queue`, `app_metadata`) |
| **Nomenclatura** | Singular (`user`, `project`, `expenseitem`, `budgetitem`) | Plural / snake_case (`users`, `projects`, `expense_items`, `budget_items`) |
| **Segurança** | Armazena `password` (hash `bcrypt`) na tabela `user` | **Não** armazena `password` na tabela `users` |
| **Controle de Sync** | Não possui colunas de sincronização | Possui `_local_id`, `_sync_status` e `_synced_at` em todas as tabelas de negócio |
| **Tipos de dados** | `Int`, `VarChar`, `Decimal`, `DateTime`, `Boolean`, `Enum` | `INTEGER`, `TEXT`, `REAL` (datas em ISO `TEXT`, booleanos como `0/1`) |
| **Integridade Referencial** | Constraints `FOREIGN KEY` com `ON DELETE CASCADE / NO ACTION` | Relacionamentos lógicos indexados para flexibilidade no modo offline |
