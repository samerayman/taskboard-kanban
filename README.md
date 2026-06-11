# 📋 TaskBoard — Kanban board (Vue 3 + Node/TS)

A Trello-style Kanban board with drag-and-drop cards, JWT authentication, and a REST API.
Built to demonstrate a clean **Vue 3 + TypeScript** single-page app talking to a typed
**Express + Prisma** backend.

![stack](https://img.shields.io/badge/frontend-Vue%203%20%2B%20Pinia-42b883)
![stack](https://img.shields.io/badge/backend-Express%20%2B%20Prisma-3178c6)

## Features
- 🔐 Register / login with hashed passwords (bcrypt) and JWT sessions
- 🗂️ Multiple boards per user, each with To Do / In Progress / Done columns
- 🖱️ Drag-and-drop cards between columns (native HTML5 DnD, optimistic UI)
- 🧮 Fractional positioning — reordering never renumbers sibling cards
- ✅ API integration tests (Vitest + Supertest)
- 🐳 One-command Docker Compose setup

## Tech stack
| Layer | Tech |
|-------|------|
| Frontend | Vue 3, TypeScript, Pinia, Vue Router, Vite |
| Backend | Node.js, Express, TypeScript, Prisma ORM |
| Database | SQLite (swap to Postgres by changing one line in `schema.prisma`) |
| Auth | JWT + bcrypt |

## Architecture
```
client (Vue SPA)  ──fetch /api──▶  server (Express)  ──Prisma──▶  SQLite
   Pinia stores                      JWT middleware                Users / Boards
   native drag&drop                  zod validation                Columns / Cards
```

## Run locally

### Backend
```bash
cd server
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run seed        # creates demo@taskboard.dev / password123
npm run dev         # http://localhost:4000
```

### Frontend
```bash
cd client
npm install
npm run dev         # http://localhost:5173
```
Log in with **demo@taskboard.dev / password123**.

### Or with Docker
```bash
docker compose up --build   # app on http://localhost:8090
```

## Tests
```bash
cd server && npm test
```

## What I'd add next
Real-time sync via WebSockets, card labels/due dates, and board sharing between users.

## API reference
| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/auth/register` | Create account, returns JWT |
| POST | `/api/auth/login` | Log in, returns JWT |
| GET | `/api/boards` | List the user's boards |
| POST | `/api/boards` | Create a board (seeded with 3 columns) |
| GET | `/api/boards/:id` | Full board with columns + cards |
| POST | `/api/boards/:id/cards` | Add a card to a column |
| PATCH | `/api/boards/:id/cards/:cardId` | Move a card (drag-and-drop) |
| DELETE | `/api/boards/:id/cards/:cardId` | Delete a card |
