# Personal Portfolio Website (Full-Stack)

A full-stack personal portfolio web application built to showcase projects, technical skills, and contact inquiries using a modern frontend, RESTful Node.js/Express.js backend, and relational SQL persistence.

---

## Key Features

- **Frontend (`public/`)**: Responsive HTML5, CSS3, and Vanilla JavaScript UI with dark/light mode, live category filtering for skills & projects, project detail modals, and a built-in **Manage Portfolio** dashboard for live CRUD updates.
- **Backend (`src/`)**: Node.js + Express.js REST API (`GET/POST/PUT/DELETE`) with input validation and optional `ADMIN_KEY` protection for write routes.
- **Database (`src/db/database.js`, `database/schema.sql`)**:
  - **PostgreSQL** (`pg`) automatically enabled when `DATABASE_URL` is configured (Heroku, Vercel Postgres, Neon, Supabase, Render).
  - **SQLite** (`node:sqlite`) zero-config local fallback so the project runs immediately out of the box and auto-seeds sample skills and projects (`BookNest`, `CineBook`, and `Personal Portfolio Website`).
- **Deployment Ready**: Includes `Procfile` (Heroku) and `vercel.json` + `api/index.js` (Vercel).

---

## Project Structure

```
personal-portfolio/
├── api/
│   └── index.js            # Vercel serverless Express entrypoint
├── database/
│   └── schema.sql          # Relational SQL schema (profile, skills, projects, messages)
├── public/
│   ├── index.html          # Portfolio semantic HTML layout + Manage modal
│   ├── styles.css          # Responsive light/dark theme styling
│   └── app.js              # Frontend state, API integration, filters, CRUD handlers
├── src/
│   ├── config/env.js       # Environment variable loader
│   ├── db/database.js      # PostgreSQL + SQLite dual database adapter & seeding
│   ├── routes/api.js       # REST API endpoints
│   └── app.js              # Express app factory
├── test/
│   └── api.test.js         # Automated API & database test suite
├── .env.example
├── Procfile                # Heroku process definition
├── vercel.json             # Vercel routing config
├── package.json
└── server.js               # Local / Heroku HTTP server entrypoint
```

---

## Local Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start the server (uses local SQLite at ./data/portfolio.db automatically)
npm start

# 3. Open in your browser
# http://localhost:3000

# 4. Run automated tests
npm test
```

### Using PostgreSQL Locally or in Production

Create a `.env` file (see `.env.example`) and set `DATABASE_URL`:

```env
PORT=3000
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
ADMIN_KEY=your-secret-key
```

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check + active database engine (`PostgreSQL` or `SQLite`) |
| `GET` | `/api/portfolio` | Fetch profile, skills, and projects |
| `PUT` | `/api/profile` | Update developer profile |
| `GET` / `POST` | `/api/skills` | List or add skills |
| `DELETE` | `/api/skills/:id` | Delete a skill |
| `GET` / `POST` | `/api/projects` | List or add projects |
| `PUT` / `DELETE` | `/api/projects/:id` | Update or delete a project |
| `GET` / `POST` | `/api/messages` | List or submit contact form messages |

---

## Deployment Guide

### Option A: Deploy to Vercel
1. Push this repository to GitHub.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Add environment variable `DATABASE_URL` (e.g. from Neon, Supabase, or Vercel Postgres) and optional `ADMIN_KEY`.
4. Click **Deploy** — `vercel.json` automatically routes `/api/*` to `api/index.js` and serves `public/`.

### Option B: Deploy to Heroku
1. `heroku create your-portfolio-name`
2. `heroku addons:create heroku-postgresql:essential-0`
3. `git push heroku main`
