# Skills Knight — Setup Guide

## Prerequisites
- Node.js 20+
- pnpm 9+
- Docker + Docker Compose
- An Anthropic API key

## Quick Start

### 1. Install dependencies
```bash
pnpm install
```

### 2. Start infrastructure (Postgres, Redis, Ollama)
```bash
pnpm docker:dev
```

### 3. Pull the Gemma model (one-time setup)
```bash
docker exec -it $(docker ps -qf "name=ollama") ollama pull gemma3:4b
# On lower-resource machines use:
# docker exec -it $(docker ps -qf "name=ollama") ollama pull gemma3:1b
```

### 4. Set up environment variables

Copy the example files and fill in your values:
```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

Edit `apps/api/.env`:
- Set `ANTHROPIC_API_KEY` to your Anthropic API key
- The other values are pre-configured for local Docker development

### 5. Run database migrations
```bash
pnpm db:migrate
```

### 6. Seed the database
```bash
pnpm db:seed
```

### 7. Start the dev servers
```bash
pnpm dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001
- Prisma Studio: `pnpm db:studio`

---

## Architecture Overview

```
User logs activity
     ↓
Fastify API (/api/logs POST)
     ↓
SkillLogService.createLog()
  ├─ Calculate points (effort × streak multiplier)
  ├─ Update SkillStat (upsert)
  ├─ Update User XP + Level (transaction)
  ├─ Update streak (async)
  ├─ Check achievements (async)
  ├─ Update quest progress (async)
  └─ Trigger Gemma feedback if description present (async, non-blocking)
     ↓
Socket.io event → Frontend shows XP toast + level-up modal
```

### AI Privacy Model
- **Gemma (local)** — All personal data (journal descriptions, raw logs) stays on your server.
  Never sent to external APIs.
- **Claude API** — Only receives anonymised aggregate stats (skill category totals, no personal data).
  Used for monthly career path analysis and strength identification.

### Points Formula
| Effort Level | Base Points |
|---|---|
| LIGHT (5–30 min) | 10 |
| MEDIUM (30–90 min) | 25 |
| DEEP (90+ min) | 50 |

Streak multipliers:
- 7+ days: ×1.1
- 14+ days: ×1.25
- 30+ days: ×1.5

### Level Formula
`level = floor((-1 + sqrt(1 + 8*xp/100)) / 2) + 1`

---

## Project Structure
```
skills-knight/
├── apps/
│   ├── web/          React + Vite + Tailwind frontend
│   └── api/          Fastify + Prisma backend
├── packages/
│   └── shared-types/ Shared TypeScript types
└── docker-compose.dev.yml
```

## Deployment

### Frontend (Vercel)
```bash
cd apps/web && vercel deploy
```

### Backend (Railway)
Set environment variables in Railway dashboard, then deploy from the `apps/api` directory.

Make sure to run `prisma migrate deploy` as a release command.
