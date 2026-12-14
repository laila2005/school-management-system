# School Management System

A multi-tenant school management backend: one Express/TypeScript API and PostgreSQL schema meant to serve many schools, in English and Arabic. **Work in progress.** The data model and security layers are built; the product on top of them is not.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![Status](https://img.shields.io/badge/status-work_in_progress-orange)

## What is in here

| Area | State |
| --- | --- |
| **Data model** | 25 Sequelize models: schools, users, academic years, courses, subjects, class sections and enrollments, assignments and submissions, attendance, grades, report cards, fee payments, announcements, events, messages, notifications, leave requests, parent-student relations, audit logs, settings. |
| **Database scripts** | `backend/database-migration.sql` (16 tables) and `backend/database-migration-multitenant.sql` (adds a `schools` table with subscription plan, status and limits, then ties data to a school). |
| **Auth API** | `POST /api/auth/register` and `POST /api/auth/login`, JWT, bcrypt password hashing. |
| **Security middleware** | Helmet headers, HPP, request sanitising, rate limiting, request-size and query-complexity limits, audit logging, login lockout settings. |
| **Multi-tenancy** | A tenant middleware that scopes requests to a school, written around PostgreSQL row-level security. |
| **Localisation** | English and Arabic message files with language detection middleware. |
| **Health check** | `GET /health`. |
| **Docs** | Design notes in `backend/docs/` (schema, multi-tenant guide, security checklist, performance notes). |

## What it cannot do (yet)

Be honest about the gap between the data model and a working product:

- **Only two endpoints exist.** Register and login. There are no routes for students, teachers, classes, grades, attendance, fees or anything else, even though their models exist.
- **The front end is a placeholder.** `frontend/src/App.tsx` renders a single line of text. There is no login page, dashboard or any screen. The React dependencies (router, axios) are installed but unused.
- **No seed data.** The repository ships no sample schools or users. You create the first school and user yourself.
- **The `npm run migrate` script is broken.** It points to `src/database/migrations.ts`, which does not exist. Apply the SQL files in `backend/` by hand instead.
- **No `.env.example`.** The backend README mentions one, but it is not in the repo. The variables the code reads are listed below.
- **Duplicate auth routes.** `routes/authRoutes.ts` (with rate limiting and validation) is not wired in; the active file is `routes/auth.routes.ts`, which has neither.
- **Almost no tests.** One default React test and a database connection check. No API tests.
- **Row-level security and Redis caching are designed, not verified.** I have not run the tenant isolation end to end against a database, so treat it as unproven.
- **Arabic is partial.** Only the backend message files are translated; there is no UI to localise yet.
- **Several design documents (`SETUP_COMPLETE.md`, `SECURITY_AUDIT_REPORT.md`) were written ahead of the code** and describe the intended system, not what runs today.

## Run what exists

Requirements: Node.js 18+, PostgreSQL 14+, optionally Redis.

```bash
git clone https://github.com/laila2005/school-management-system.git
cd school-management-system/backend
npm install
```

Create `backend/.env` with the variables the code reads:

```
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=school_system
DB_USER=postgres
DB_PASSWORD=change-me
JWT_SECRET=use-a-long-random-string
JWT_EXPIRES_IN=1d
FRONTEND_URL=http://localhost:3000
```

(Also read by the code, with defaults: `BCRYPT_ROUNDS`, `MAX_LOGIN_ATTEMPTS`, `LOCKOUT_DURATION`, `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX_REQUESTS`, `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, `HTTPS`.)

Create the database, apply the schema, and start the API:

```bash
createdb school_system
psql school_system -f database-migration.sql
psql school_system -f database-migration-multitenant.sql
npm run dev
```

Then check `http://localhost:5000/health`.

The front end (`frontend/`, Create React App) starts with `npm install && npm start` but only shows the placeholder page.

## Project layout

```
backend/
  src/config/       database, env, redis
  src/controllers/  authController
  src/middleware/   auth, tenant, security, rate limit, validation, cache, localisation
  src/models/       25 Sequelize models and associations
  src/routes/       /api/auth
  src/locales/      en.json, ar.json
  docs/             design notes
frontend/           React (Create React App) placeholder
```

## Roadmap

1. Wire the existing models to REST endpoints (users, classes, enrolments, grades, attendance).
2. Fix the migration script and add a `.env.example` and seed script with fake data.
3. Verify tenant isolation with API tests against a real database.
4. Build the first front-end screens: login, then a teacher's class view.

## Origin

Started in January 2026 as a school platform for a client. The engagement ended before launch, so this is a cleaned, generic version of the work. All school-specific names and data have been removed.

## Contributors

Laila Mohamed Fikry (backend, data model, security) and ahadmalik123 (front-end branch).
