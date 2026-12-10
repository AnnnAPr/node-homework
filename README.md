# Node Homework Project

A Node.js/Express REST API with user authentication, task management, AI chat assistant, and Swagger API documentation.

## What This Project Does

This project is a backend API built with Node.js and Express that provides:
- User registration, login, and JWT-based authentication
- Task CRUD operations (create, read, update, delete)
- AI-powered chat assistant using OpenAI
- Analytics endpoints with pagination and search
- Interactive Swagger API documentation at `/api-docs`
- PostgreSQL database integration with Prisma ORM

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher, LTS recommended) — [Download](https://nodejs.org/en/download/)
- **npm** (comes with Node.js)
- **PostgreSQL** (v14 or higher) — [Download](https://www.postgresql.org/download/)
- **Git** — [Download](https://git-scm.com/)

## Project Setup for Development

### 1. Clone the Repository

```bash
git clone https://github.com/AnnnAPr/node-homework
cd node-homework
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root. **Do not commit this file** — it contains secrets.

```env
DB_URL=postgresql://<username>@localhost/nodehomework?host=/tmp
DATABASE_URL=postgresql://<username>@localhost/tasklist?host=/tmp
TEST_DATABASE_URL=postgresql://<username>@localhost/testtasklist?host=/tmp
JWT_SECRET=your-secure-random-string
OPENAI_API_KEY=your-openai-api-key
RECAPTCHA_SECRET=your-recaptcha-secret
RECAPTCHA_BYPASS=your-bypass
GEMINI_API_KEY=your-api-key
```

Replace placeholder values:
- `<username>` — your OS username (run `whoami` to find it)
- `<pg-password>` — the password you set for the `mypguser` PostgreSQL role
- `JWT_SECRET` — generate a secure random string (e.g., `openssl rand -hex 32`)
- `GEMINI_API_KEY` — get from [Google Ai studio](https://aistudio.google.com/api-keys)
- `RECAPTCHA_SECRET` / `RECAPTCHA_SITE_KEY` — get from [Google reCAPTCHA Admin](https://www.google.com/recaptcha/admin/create) (use "demo" mode for testing)

### 4. Set Up PostgreSQL Databases

Create the required databases. Run these commands in `psql` (or pgAdmin):

```sql
-- Connect as postgres superuser first
CREATE ROLE mypguser LOGIN CREATEDB PASSWORD '<pg-password>';
CREATE DATABASE nodehomework OWNER mypguser;
CREATE DATABASE tasklist OWNER mypguser;
CREATE DATABASE testtasklist OWNER mypguser;
```

On Mac/Linux, you may use your OS username instead of `mypguser`.

### 5. Run Database Migrations (Prisma)

```bash
npx prisma migrate dev --name init
```

This creates the schema in your development database.

### 6. Start the Development Server

```bash
npm run dev
```

The API will be available at `http://localhost:3000`.

- Swagger UI: `http://localhost:3000/api-docs`
- Health check: `GET http://localhost:3000/health`

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm start` | Start production server |
| `npm test` | Run test suite |
| `npm run lint` | Run ESLint |
| `npx prisma studio` | Open Prisma database GUI |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/register` | Register a new user |
| `POST` | `/api/logon` | Login and get JWT token |
| `GET` | `/api/tasks` | List tasks (authenticated) |
| `POST` | `/api/tasks` | Create a task (authenticated) |
| `GET` | `/api/tasks/:id` | Get a task (authenticated) |
| `PATCH` | `/api/tasks/:id` | Update a task (authenticated) |
| `DELETE` | `/api/tasks/:id` | Delete a task (authenticated) |
| `POST` | `/api/ai/chat` | AI chat assistant |
| `GET` | `/api/analytics` | Analytics with pagination/search |
| `GET` | `/api-docs` | Swagger UI documentation |

## Deployment

The project is deployed on Render at: **https://node-homework-2026.onrender.com/**

- Swagger UI: `https://node-homework-2026.onrender.com/api-docs`

reCAPTCHA is bypassed in "demo" mode for reviewer testing.