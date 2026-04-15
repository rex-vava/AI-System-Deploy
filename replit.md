# SolAI – Autonomous Ad Engine

## Overview

SolAI is a full-stack AI-powered advertising platform for e-commerce sellers. One product upload triggers a fully autonomous revenue engine: 5 specialized AI agents handle campaign planning, creative generation, real-time optimization, conversational sales, and order handoff — end to end, no seller intervention required.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/solai), dark mission-control aesthetic
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Charts**: Recharts
- **Animations**: Framer Motion

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/solai run dev` — run frontend locally

## Architecture

### Frontend (artifacts/solai)
Pages:
- `/` — Dashboard: mission control overview (revenue, ROAS, spend, orders, platform chart, agent activity feed)
- `/campaigns` — Campaigns list with live metrics
- `/campaigns/new` — New campaign creation form (product, budget, audience, platforms)
- `/campaigns/:id` — Campaign detail with tabs: Overview, Agents, Creatives, Chat, Orders
- `/campaigns/:id/budget` — Real-time budget allocation by platform

### Backend (artifacts/api-server)
Route files:
- `src/routes/campaigns.ts` — All campaign CRUD + nested resources (agents, creatives, messages, orders, budget-allocation)
- `src/routes/dashboard.ts` — Dashboard summary, recent activity, platform performance

### Database (lib/db/src/schema/)
Tables: campaigns, agent_logs, creatives, messages, orders

### API Spec (lib/api-spec/openapi.yaml)
Full OpenAPI 3.1 spec covering all endpoints. Run codegen after any changes.

## The 5 AI Agents

1. **Campaign Planner** — Researches platforms, allocates budget based on audience-CPM analysis
2. **Creative Generator** — Generates ad variants across formats and platforms, runs A/B tests
3. **Real-time Optimizer** — Monitors ROAS 24/7, reallocates budget dynamically, pauses underperformers
4. **Conversational Sales Agent** — Engages leads via chat, handles pricing/purchase/shipping intents, closes orders
5. **Order Handoff Agent** — Confirms orders, dispatches webhooks to CRM/Shopify, generates Stripe payment links

## Environment Variables

- `DATABASE_URL`, `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE` — PostgreSQL connection
- `SESSION_SECRET` — Session secret
- `PORT` — Assigned per service by Replit
