# MDMS — Mini Delivery Management System

pnpm monorepo (`pnpm-workspace.yaml`): NestJS services in `apps/*`, shared libraries in `packages/*`, React apps `admin-pwa` and `public-pwa`.

## Prerequisites

- Node.js 22+
- pnpm 9+
- Docker (for Postgres)

## Setup

```bash
pnpm install
cp .env.example .env
docker compose up -d --wait   # wait until Postgres is healthy before migrate
pnpm build:packages
pnpm db:migrate
```

## Develop

```bash
pnpm dev:api      # http://localhost:3000
pnpm dev:admin    # http://localhost:5173
pnpm dev:public   # http://localhost:5174
```

## Workspace layout

| Path | Role |
| --- | --- |
| `apps/api-gateway` | HTTP edge service |
| `apps/ingestion-service` | Batch/order ingestion service |
| `apps/delivery-tracking-service` | Status / barcode tracking service |
| `apps/notification-service` | SMS/push notifications service |
| `apps/public-tracking-service` | Public tracking API |
| `apps/admin-pwa` | Admin React dashboard |
| `apps/public-pwa` | Rider + customer PWA shell |
| `packages/shared` | Shared enums/types (`@mdms/shared`) |
| `packages/db` | Drizzle schema + client (`@mdms/db`) |

See `REQUIREMENTS.md` for product requirements.
