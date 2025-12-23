# P2P Exchange (V1)

Monorepo with:

- `backend/`: Express + Prisma + SQLite (dev) + Socket.IO (off-chain escrow ledger)
- `frontend/`: Next.js (App Router) UI

## Prereqs

- Node.js 20+

Optional:

- Docker (only if you switch back to Postgres)

## Quick start

1. Backend:

```bash
cd backend
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

2. Frontend:

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Backend runs on `http://localhost:4000`.
Frontend runs on `http://localhost:3000`.

## Notes

- Frontend uses TailwindCSS + Framer Motion for the polished crypto-themed UI.
- If you change Tailwind config/globals, restart the frontend dev server.
- Next.js version in this repo may print a security warning during install; upgrade Next.js to the latest patched version before production.
