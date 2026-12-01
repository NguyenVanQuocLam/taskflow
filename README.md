# TaskFlow — Separate Frontend & Backend with Supabase

TaskFlow is a modern SaaS task management application structured with separate `frontend/` and `backend/` applications, with all database persistence handled by the Express backend connected to Supabase PostgreSQL.

## Project Structure

```text
taskflow/
├── frontend/                  # React + TypeScript + Vite + Tailwind CSS
│   ├── src/
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts         # Proxies /api to backend in local dev
├── backend/                   # Node.js + Express + TypeScript + Supabase
│   ├── src/
│   │   ├── config/            # Env & Supabase clients
│   │   ├── controllers/       # HTTP request handlers
│   │   ├── middlewares/       # Async wrapper, 404, error handler
│   │   ├── repositories/      # Supabase PostgreSQL data access
│   │   ├── routes/            # Express REST routers (/api/*)
│   │   ├── services/          # Business rules & Supabase Auth
│   │   ├── types/             # Backend domain types
│   │   └── utils/             # Validation, error mapping, seed script
│   ├── supabase/
│   │   └── schema.sql         # Idempotent SQL schema + RLS + defaults
│   └── tests/
└── package.json               # Root scripts to run/build/test both apps
```

## Setup

### 1. Configure Supabase

1. Run [backend/supabase/schema.sql](backend/supabase/schema.sql) in your Supabase project's **SQL Editor** to ensure `tasks`, `categories`, `user_profiles`, and `user_settings` tables, columns, and RLS policies are ready.
2. Copy `backend/.env.example` to `backend/.env` (already created locally) and set:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (from **Supabase Dashboard → Project Settings → API → service_role / secret key** so the backend can bypass RLS safely on the server).

### 2. Install Dependencies

```bash
npm run install:all
```

### 3. Optional: Seed Sample Data

```bash
npm --prefix backend run seed
```

### 4. Run Locally

Run both services together from the root directory:

```bash
npm run dev
```

Or run them separately in two terminals:

```bash
# Terminal 1 — Backend API (http://localhost:4000)
npm run dev:backend

# Terminal 2 — Frontend App (http://localhost:5173)
npm run dev:frontend
```

## Verification Commands

```bash
npm run lint
npm run test
npm run build
```

## API Endpoints

- `GET /api/health` — Backend & Supabase connectivity check
- `GET /api/bootstrap` — Initial workspace profile, settings, and tasks
- `GET /api/tasks` — List tasks (supports `search`, `status`, `priority`, `project`, `dueDate`)
- `GET /api/tasks/stats` — Task statistics summary
- `GET /api/tasks/:id` — Get task by UUID
- `POST /api/tasks` — Create task
- `PUT /api/tasks/:id` & `PATCH /api/tasks/:id` — Update task
- `PATCH /api/tasks/:id/status` — Update task status
- `DELETE /api/tasks/:id` — Delete task
- `GET /api/categories`, `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id` — Manage categories
- `PATCH /api/settings` — Update workspace profile and preferences
- `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/logout` — Supabase Auth endpoints
