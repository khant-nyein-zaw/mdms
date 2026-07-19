# Monorepo Setup Completion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish the MDMS monorepo project scaffolding so every workspace package builds, Postgres runs locally, Nest services and both React frontends start via root scripts, and docs match the real layout — without implementing business features yet.

**Architecture:** pnpm workspaces host NestJS microservices under `apps/*` and shared libraries under `packages/*`. `@mdms/shared` holds cross-cutting enums/types; `@mdms/db` owns Drizzle schema, client, and migrations against PostgreSQL. `admin-pwa` is the desktop admin React app; `public-pwa` is the mobile-first rider + customer React PWA shell (features come later). Nest `nest-cli.json` projects are the API boundary; root scripts orchestrate build/dev across the workspace.

**Tech Stack:** pnpm workspaces, NestJS 11, TypeScript, Drizzle ORM + drizzle-kit, PostgreSQL 16 (Docker), Vite + React 19, Jest

## Global Constraints

- Operating environment from `REQUIREMENTS.md` §2.3: Node.js REST backend, React admin frontend, responsive PWA for rider/customer, PostgreSQL database.
- Logical schema from `REQUIREMENTS.md` §4.1: `users`, `riders`, `orders`, `status_logs` with the documented columns and FKs.
- Package state transitions from `REQUIREMENTS.md` §3.1.1 must remain encoded in `@mdms/shared` `OrderStatus`.
- Do not implement FR feature logic (ingestion, assignment, scanning, notifications) in this plan — scaffolding and wiring only.
- Keep Nest apps as Nest monorepo projects (no per-service `package.json` required); Vite apps are independent workspace packages.
- Never commit `.env` secrets; ship `.env.example` only.

## Current Status Snapshot (as of 2026-07-19)

### Done

| Item | Evidence |
| --- | --- |
| pnpm workspace | `pnpm-workspace.yaml` includes `apps/*`, `packages/*` |
| Nest service scaffolds | `api-gateway`, `ingestion-service`, `delivery-tracking-service`, `notification-service`, `public-tracking-service` with default controllers/tests |
| Shared order status enum | `packages/shared/src/enums/order-status.enum.ts` matches SRS lifecycle |
| Drizzle schema + migration | `packages/db/src/schema/*` + `packages/db/migrations/0000_*.sql` for all four tables |
| Admin React scaffold | `apps/admin-pwa` Vite + React app with `package.json` |
| Nest build of a service | `pnpm exec nest build api-gateway` succeeds |
| Root tooling present | ESLint, Prettier, Jest config, `nest-cli.json` monorepo mode |

### Not done / broken (this plan)

| Gap | Why it blocks setup |
| --- | --- |
| `nest-cli.json` / root scripts still target missing `apps/mdms` | `pnpm start:dev` / default build cannot boot |
| `@mdms/db` `main`/`types` point at `dist/index.js` but emit to `dist/src/` | Consumers cannot resolve the package |
| `@mdms/db` missing runtime deps (`drizzle-orm`, `pg`, `dotenv`) | Package is not self-contained under pnpm |
| `@mdms/shared` has no built `dist/` | Downstream packages that consume compiled output fail |
| `apps/public-pwa` is an empty directory | Rider/customer frontend from SRS §2.3 missing |
| No Docker Compose / migrate scripts / `.env.example` | Local Postgres + schema apply is undocumented |
| Nest apps do not depend on `@mdms/db` / `@mdms/shared` | Shared packages unused by services |
| No root orchestration scripts for multi-app dev | Cannot start API + PWAs together |
| README / CLAUDE.md still describe single Nest starter | Onboarding docs are wrong |
| Stale root `dist/` from pre-monorepo layout; no git commits yet | Repo hygiene incomplete |

---

### File Structure (target after this plan)

```
mdms/
├── apps/
│   ├── api-gateway/                 # Nest HTTP edge (existing scaffold)
│   ├── ingestion-service/           # Nest (existing scaffold)
│   ├── delivery-tracking-service/   # Nest (existing scaffold)
│   ├── notification-service/        # Nest (existing scaffold)
│   ├── public-tracking-service/     # Nest (existing scaffold)
│   ├── admin-pwa/                   # Vite React admin (existing scaffold)
│   └── public-pwa/                  # Vite React rider+customer PWA (CREATE)
├── packages/
│   ├── shared/                      # enums/types (fix exports + build)
│   └── db/                          # drizzle schema/client/migrations (fix package.json)
├── docker-compose.yml               # CREATE — Postgres 16
├── .env.example                     # CREATE
├── drizzle.config.ts                # KEEP at root (already points at packages/db)
├── nest-cli.json                    # MODIFY — drop apps/mdms; root = api-gateway
├── package.json                     # MODIFY — workspace scripts
├── pnpm-workspace.yaml              # KEEP
├── README.md                        # MODIFY — monorepo docs
└── CLAUDE.md                        # MODIFY — monorepo commands
```

---

### Task 1: Fix Nest monorepo root and package scripts

**Files:**
- Modify: `nest-cli.json`
- Modify: `package.json`
- Delete: stale root `dist/` contents that belong to the old single-app layout (optional cleanup after scripts work)

**Interfaces:**
- Consumes: existing Nest projects under `apps/*`
- Produces: root scripts `build`, `start:dev`, `start:api-gateway` that target `api-gateway` (not `mdms`)

- [ ] **Step 1: Write a failing smoke check for the broken default entry**

Create `scripts/check-nest-root.mjs`:

```javascript
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const nestCli = JSON.parse(readFileSync('nest-cli.json', 'utf8'));
const rootApp = nestCli.root; // e.g. "apps/mdms"
const ok = existsSync(join(rootApp, 'src', 'main.ts'));
if (!ok) {
  console.error(`FAIL: nest-cli root "${rootApp}" has no src/main.ts`);
  process.exit(1);
}
console.log('PASS: nest-cli root exists');
```

- [ ] **Step 2: Run smoke check to verify it fails**

Run: `node scripts/check-nest-root.mjs`

Expected: `FAIL: nest-cli root "apps/mdms" has no src/main.ts` (exit 1)

- [ ] **Step 3: Retarget nest-cli and root scripts**

Replace `nest-cli.json` with:

```json
{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "apps/api-gateway/src",
  "compilerOptions": {
    "deleteOutDir": true,
    "webpack": true,
    "tsConfigPath": "apps/api-gateway/tsconfig.app.json"
  },
  "monorepo": true,
  "root": "apps/api-gateway",
  "projects": {
    "api-gateway": {
      "type": "application",
      "root": "apps/api-gateway",
      "entryFile": "main",
      "sourceRoot": "apps/api-gateway/src",
      "compilerOptions": {
        "tsConfigPath": "apps/api-gateway/tsconfig.app.json"
      }
    },
    "delivery-tracking-service": {
      "type": "application",
      "root": "apps/delivery-tracking-service",
      "entryFile": "main",
      "sourceRoot": "apps/delivery-tracking-service/src",
      "compilerOptions": {
        "tsConfigPath": "apps/delivery-tracking-service/tsconfig.app.json"
      }
    },
    "ingestion-service": {
      "type": "application",
      "root": "apps/ingestion-service",
      "entryFile": "main",
      "sourceRoot": "apps/ingestion-service/src",
      "compilerOptions": {
        "tsConfigPath": "apps/ingestion-service/tsconfig.app.json"
      }
    },
    "notification-service": {
      "type": "application",
      "root": "apps/notification-service",
      "entryFile": "main",
      "sourceRoot": "apps/notification-service/src",
      "compilerOptions": {
        "tsConfigPath": "apps/notification-service/tsconfig.app.json"
      }
    },
    "public-tracking-service": {
      "type": "application",
      "root": "apps/public-tracking-service",
      "entryFile": "main",
      "sourceRoot": "apps/public-tracking-service/src",
      "compilerOptions": {
        "tsConfigPath": "apps/public-tracking-service/tsconfig.app.json"
      }
    }
  }
}
```

Update `package.json` scripts (keep dependencies as-is for this task):

```json
{
  "scripts": {
    "build": "pnpm -r --filter @mdms/shared --filter @mdms/db run build && nest build api-gateway",
    "build:all": "pnpm -r --filter @mdms/shared --filter @mdms/db run build && nest build api-gateway && nest build ingestion-service && nest build delivery-tracking-service && nest build notification-service && nest build public-tracking-service",
    "format": "prettier --write \"apps/**/*.{ts,tsx}\" \"packages/**/*.ts\"",
    "start": "nest start api-gateway",
    "start:dev": "nest start api-gateway --watch",
    "start:debug": "nest start api-gateway --debug --watch",
    "start:prod": "node dist/apps/api-gateway/main",
    "lint": "eslint \"{apps,packages}/**/*.{ts,tsx}\" --fix",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:cov": "jest --coverage",
    "test:debug": "node --inspect-brk -r tsconfig-paths/register -r ts-node/register node_modules/.bin/jest --runInBand",
    "test:e2e": "jest --config ./apps/api-gateway/test/jest-e2e.json",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:studio": "drizzle-kit studio"
  }
}
```

Also set `"name": "mdms"` and keep `"private": true`.

- [ ] **Step 4: Re-run smoke check and build**

Run:

```bash
node scripts/check-nest-root.mjs
pnpm exec nest build api-gateway
```

Expected: smoke `PASS`; webpack compiles successfully.

- [ ] **Step 5: Commit**

```bash
git add nest-cli.json package.json scripts/check-nest-root.mjs
git commit -m "fix: retarget Nest monorepo root from missing mdms to api-gateway"
```

---

### Task 2: Make `@mdms/shared` and `@mdms/db` buildable workspace packages

**Files:**
- Modify: `packages/shared/package.json`
- Modify: `packages/shared/tsconfig.json`
- Modify: `packages/db/package.json`
- Modify: `packages/db/tsconfig.json`
- Test: `packages/shared/src/enums/order-status.enum.ts` (existing)
- Test: add `packages/shared/src/enums/order-status.enum.spec.ts`
- Test: add `packages/db/src/schema/orders.spec.ts`

**Interfaces:**
- Consumes: existing schema + `OrderStatus` enum
- Produces:
  - `@mdms/shared` resolves via `"main": "./dist/index.js"`, `"types": "./dist/index.d.ts"`
  - `@mdms/db` resolves via `"main": "./dist/index.js"`, `"types": "./dist/index.d.ts"`
  - `@mdms/db` depends on `drizzle-orm`, `pg`, `dotenv`, `@mdms/shared`
  - Export: `export enum OrderStatus { ... }` and `export const db: NodePgDatabase<typeof schema>`

- [ ] **Step 1: Write failing unit tests**

Create `packages/shared/src/enums/order-status.enum.spec.ts`:

```typescript
import { OrderStatus } from './order-status.enum';

describe('OrderStatus', () => {
  it('includes every SRS lifecycle state', () => {
    expect(Object.values(OrderStatus).sort()).toEqual(
      [
        'DELIVERED',
        'DELIVERY_FAILED',
        'IN_TRANSIT',
        'MANIFESTED',
        'NOT_PICKED_UP',
        'OUT_FOR_DELIVERY',
        'PENDING_PICKUP',
      ].sort(),
    );
  });
});
```

Create `packages/db/src/schema/orders.spec.ts`:

```typescript
import { getTableName } from 'drizzle-orm';
import { orders } from './orders';

describe('orders table', () => {
  it('maps to the orders relation name from SRS §4.1.3', () => {
    expect(getTableName(orders)).toBe('orders');
  });
});
```

- [ ] **Step 2: Run tests to verify they can execute once Jest roots include packages**

Update root `package.json` jest `roots` to:

```json
"roots": ["<rootDir>/apps/", "<rootDir>/packages/"]
```

Run:

```bash
pnpm test -- packages/shared/src/enums/order-status.enum.spec.ts
pnpm test -- packages/db/src/schema/orders.spec.ts
```

Expected: shared test PASS (enum already exists). db test FAIL or error until `drizzle-orm` is a dependency of `@mdms/db` / resolvable from package context — if it PASSes because root hoists `drizzle-orm`, continue; the build path check below is the hard gate.

- [ ] **Step 3: Fix package.json and tsconfig emit paths**

`packages/shared/package.json`:

```json
{
  "name": "@mdms/shared",
  "version": "0.0.1",
  "private": true,
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    }
  },
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "clean": "rm -rf dist"
  },
  "devDependencies": {
    "typescript": "^5.7.3"
  }
}
```

`packages/shared/tsconfig.json` — set `"rootDir": "src"` so emit is `dist/index.js` not `dist/src/index.js`:

```json
{
  "compilerOptions": {
    "module": "commonjs",
    "declaration": true,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "target": "ES2021",
    "sourceMap": true,
    "rootDir": "src",
    "outDir": "dist",
    "baseUrl": "./",
    "incremental": true,
    "skipLibCheck": true,
    "strictNullChecks": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "**/*.spec.ts"]
}
```

`packages/db/package.json`:

```json
{
  "name": "@mdms/db",
  "version": "0.0.1",
  "private": true,
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    }
  },
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "clean": "rm -rf dist"
  },
  "dependencies": {
    "@mdms/shared": "workspace:*",
    "dotenv": "^16.4.5",
    "drizzle-orm": "^0.45.2",
    "pg": "^8.11.5"
  },
  "devDependencies": {
    "@types/pg": "^8.11.6",
    "typescript": "^5.7.3"
  }
}
```

`packages/db/tsconfig.json` — same `rootDir: "src"` fix, plus `composite: true` kept:

```json
{
  "compilerOptions": {
    "module": "commonjs",
    "declaration": true,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "target": "ES2021",
    "sourceMap": true,
    "rootDir": "src",
    "outDir": "dist",
    "baseUrl": "./",
    "incremental": true,
    "skipLibCheck": true,
    "strictNullChecks": true,
    "composite": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "**/*.spec.ts"]
}
```

Ensure `packages/db/src/index.ts` remains:

```typescript
import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';
import * as dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export const db: NodePgDatabase<typeof schema> = drizzle(pool, { schema });
export * from './schema';
```

- [ ] **Step 4: Install, build, and verify entrypoints exist**

Run:

```bash
pnpm install
pnpm --filter @mdms/shared clean || true
pnpm --filter @mdms/db clean || true
rm -rf packages/shared/dist packages/db/dist
pnpm --filter @mdms/shared build
pnpm --filter @mdms/db build
test -f packages/shared/dist/index.js
test -f packages/db/dist/index.js
node -e "require('@mdms/shared'); require('@mdms/db'); console.log('resolve ok')"
pnpm test -- packages/shared/src/enums/order-status.enum.spec.ts packages/db/src/schema/orders.spec.ts
```

Expected: both `dist/index.js` files exist; `resolve ok`; both tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/shared packages/db package.json pnpm-lock.yaml
git commit -m "fix: make @mdms/shared and @mdms/db self-contained buildable packages"
```

---

### Task 3: Local Postgres via Docker + env template + migrate scripts

**Files:**
- Create: `docker-compose.yml`
- Create: `.env.example`
- Modify: `.gitignore` (ensure `.env` ignored — already present)
- Modify: `package.json` (db scripts already added in Task 1; verify)

**Interfaces:**
- Consumes: `drizzle.config.ts` reading `process.env.DATABASE_URL`
- Produces: Postgres at `localhost:5432`, database `mdms`, user/password `mdms`/`mdms`

- [ ] **Step 1: Write a failing connectivity check script**

Create `scripts/check-db-env.mjs`:

```javascript
import { readFileSync, existsSync } from 'node:fs';

if (!existsSync('.env.example')) {
  console.error('FAIL: .env.example missing');
  process.exit(1);
}
const example = readFileSync('.env.example', 'utf8');
if (!example.includes('DATABASE_URL=')) {
  console.error('FAIL: .env.example missing DATABASE_URL');
  process.exit(1);
}
if (!existsSync('docker-compose.yml')) {
  console.error('FAIL: docker-compose.yml missing');
  process.exit(1);
}
console.log('PASS: db env scaffolding present');
```

- [ ] **Step 2: Run check to verify failure**

Run: `node scripts/check-db-env.mjs`

Expected: `FAIL: .env.example missing` (or docker-compose missing)

- [ ] **Step 3: Add Docker Compose and env example**

`docker-compose.yml`:

```yaml
services:
  postgres:
    image: postgres:16-alpine
    container_name: mdms-postgres
    restart: unless-stopped
    ports:
      - '5432:5432'
    environment:
      POSTGRES_USER: mdms
      POSTGRES_PASSWORD: mdms
      POSTGRES_DB: mdms
    volumes:
      - mdms_pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U mdms -d mdms']
      interval: 5s
      timeout: 5s
      retries: 10

volumes:
  mdms_pg_data:
```

`.env.example`:

```bash
DATABASE_URL=postgresql://mdms:mdms@localhost:5432/mdms
PORT=3000
```

Copy for local use (do not commit `.env`):

```bash
cp .env.example .env
```

- [ ] **Step 4: Start Postgres and apply migrations**

Run:

```bash
node scripts/check-db-env.mjs
docker compose up -d
docker compose ps
pnpm db:migrate
```

Expected: check PASS; container healthy; migrate applies `packages/db/migrations/0000_*.sql` without error.

If `drizzle-kit migrate` is unsupported in the installed version, use:

```bash
pnpm exec drizzle-kit push
```

and document that command in README instead — prefer `migrate` when available.

- [ ] **Step 5: Commit**

```bash
git add docker-compose.yml .env.example scripts/check-db-env.mjs package.json
git commit -m "chore: add Postgres docker-compose and env example for local setup"
```

---

### Task 4: Scaffold `apps/public-pwa` (rider + customer shell)

**Files:**
- Create: `apps/public-pwa/package.json`
- Create: `apps/public-pwa/vite.config.ts`
- Create: `apps/public-pwa/tsconfig.json`
- Create: `apps/public-pwa/tsconfig.app.json`
- Create: `apps/public-pwa/tsconfig.node.json`
- Create: `apps/public-pwa/index.html`
- Create: `apps/public-pwa/src/main.tsx`
- Create: `apps/public-pwa/src/App.tsx`
- Create: `apps/public-pwa/src/index.css`
- Create: `apps/public-pwa/public/manifest.webmanifest`
- Test: smoke via `pnpm --filter public-pwa build`

**Interfaces:**
- Consumes: workspace React/Vite versions aligned with `admin-pwa`
- Produces: workspace package name `public-pwa` with scripts `dev`, `build`, `preview`; default route placeholder only

- [ ] **Step 1: Write a failing presence check**

Create `scripts/check-public-pwa.mjs`:

```javascript
import { existsSync } from 'node:fs';

const required = [
  'apps/public-pwa/package.json',
  'apps/public-pwa/src/main.tsx',
  'apps/public-pwa/public/manifest.webmanifest',
];
const missing = required.filter((p) => !existsSync(p));
if (missing.length) {
  console.error('FAIL missing:', missing.join(', '));
  process.exit(1);
}
console.log('PASS: public-pwa scaffold present');
```

- [ ] **Step 2: Run check to verify failure**

Run: `node scripts/check-public-pwa.mjs`

Expected: FAIL listing missing files

- [ ] **Step 3: Scaffold the Vite React app (mirror admin-pwa tooling)**

`apps/public-pwa/package.json`:

```json
{
  "name": "public-pwa",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --port 5174",
    "build": "tsc -b && vite build",
    "preview": "vite preview --port 5174"
  },
  "dependencies": {
    "react": "^19.2.7",
    "react-dom": "^19.2.7"
  },
  "devDependencies": {
    "@types/node": "^24.13.2",
    "@types/react": "^19.2.17",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^6.0.3",
    "typescript": "~5.9.3",
    "vite": "^8.1.1"
  }
}
```

`apps/public-pwa/vite.config.ts`:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5174 },
});
```

`apps/public-pwa/tsconfig.json`:

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

`apps/public-pwa/tsconfig.app.json`:

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": ["src"]
}
```

`apps/public-pwa/tsconfig.node.json`:

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "ES2023",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": ["vite.config.ts"]
}
```

`apps/public-pwa/index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#0f172a" />
    <title>MDMS Public</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

`apps/public-pwa/public/manifest.webmanifest`:

```json
{
  "name": "MDMS Public",
  "short_name": "MDMS",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0f172a",
  "theme_color": "#0f172a",
  "description": "Rider and customer tracking for Mini Delivery Management System"
}
```

`apps/public-pwa/src/main.tsx`:

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

`apps/public-pwa/src/App.tsx`:

```tsx
export default function App() {
  return (
    <main>
      <h1>MDMS Public</h1>
      <p>Rider and customer PWA shell — features come next.</p>
    </main>
  );
}
```

`apps/public-pwa/src/index.css`:

```css
:root {
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #0f172a;
  background: #f8fafc;
}

body {
  margin: 0;
}

main {
  min-height: 100vh;
  display: grid;
  place-content: center;
  gap: 0.5rem;
  padding: 1.5rem;
  text-align: center;
}
```

Add a tiny `apps/public-pwa/public/favicon.svg` (any simple SVG mark).

- [ ] **Step 4: Install and verify build**

Run:

```bash
pnpm install
node scripts/check-public-pwa.mjs
pnpm --filter public-pwa build
```

Expected: check PASS; Vite production build succeeds.

- [ ] **Step 5: Commit**

```bash
git add apps/public-pwa scripts/check-public-pwa.mjs pnpm-lock.yaml
git commit -m "feat: scaffold public-pwa for rider and customer surfaces"
```

---

### Task 5: Wire Nest services to workspace packages + port map

**Files:**
- Modify: root `package.json` (add `@mdms/db` workspace dep)
- Modify: `tsconfig.json` paths
- Modify: `apps/api-gateway/src/api-gateway.module.ts`
- Modify: `apps/api-gateway/src/api-gateway.service.ts`
- Modify: `apps/api-gateway/src/main.ts` (use `PORT`, default 3000)
- Modify: each other service `main.ts` with distinct default ports
- Test: `apps/api-gateway/src/api-gateway.service.spec.ts` (update/create)

**Interfaces:**
- Consumes: `OrderStatus` from `@mdms/shared`; schema/tables from `@mdms/db`
- Produces: api-gateway health payload that imports shared enum (proves resolution). Port defaults:
  - api-gateway: 3000
  - ingestion-service: 3001
  - delivery-tracking-service: 3002
  - notification-service: 3003
  - public-tracking-service: 3004

- [ ] **Step 1: Write failing service test proving shared import**

Replace `apps/api-gateway/src/api-gateway.service.ts` temporarily is fine after the test exists. First add/update `apps/api-gateway/src/api-gateway.controller.spec.ts` or service spec:

`apps/api-gateway/src/api-gateway.service.spec.ts`:

```typescript
import { ApiGatewayService } from './api-gateway.service';
import { OrderStatus } from '@mdms/shared';

describe('ApiGatewayService', () => {
  let service: ApiGatewayService;

  beforeEach(() => {
    service = new ApiGatewayService();
  });

  it('exposes manifested as the default bootstrap status constant', () => {
    expect(service.bootstrapStatus).toBe(OrderStatus.MANIFESTED);
  });
});
```

- [ ] **Step 2: Run test — expect FAIL**

Run: `pnpm test -- apps/api-gateway/src/api-gateway.service.spec.ts`

Expected: FAIL — `bootstrapStatus` missing / cannot resolve `@mdms/shared` until wired.

- [ ] **Step 3: Wire dependencies, paths, and minimal service surface**

Root `package.json` dependencies — ensure both:

```json
"@mdms/shared": "workspace:*",
"@mdms/db": "workspace:*"
```

Root `tsconfig.json` paths:

```json
"paths": {
  "@mdms/shared": ["packages/shared/src"],
  "@mdms/shared/*": ["packages/shared/src/*"],
  "@mdms/db": ["packages/db/src"],
  "@mdms/db/*": ["packages/db/src/*"]
}
```

`apps/api-gateway/src/api-gateway.service.ts`:

```typescript
import { Injectable } from '@nestjs/common';
import { OrderStatus } from '@mdms/shared';

@Injectable()
export class ApiGatewayService {
  readonly bootstrapStatus = OrderStatus.MANIFESTED;

  getHello(): string {
    return `MDMS API Gateway (${this.bootstrapStatus})`;
  }
}
```

Set ports in each `main.ts`:

```typescript
// apps/api-gateway/src/main.ts
await app.listen(process.env.PORT ?? 3000);

// apps/ingestion-service/src/main.ts
await app.listen(process.env.PORT ?? 3001);

// apps/delivery-tracking-service/src/main.ts
await app.listen(process.env.PORT ?? 3002);

// apps/notification-service/src/main.ts
await app.listen(process.env.PORT ?? 3003);

// apps/public-tracking-service/src/main.ts
await app.listen(process.env.PORT ?? 3004);
```

Do **not** call `db` at module import time in this task beyond ensuring TypeScript can `import { orders } from '@mdms/db'` in a comment-free unused import if needed — prefer only `@mdms/shared` in the live path to avoid requiring Postgres for unit tests. Add a compile-only import in `api-gateway.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { ApiGatewayController } from './api-gateway.controller';
import { ApiGatewayService } from './api-gateway.service';
// Compile-time wiring proof that @mdms/db resolves in Nest context:
import type { orders as OrdersTable } from '@mdms/db';

void (null as unknown as typeof OrdersTable);

@Module({
  imports: [],
  controllers: [ApiGatewayController],
  providers: [ApiGatewayService],
})
export class ApiGatewayModule {}
```

Better: add a tiny helper file instead of void cast:

`apps/api-gateway/src/db-resolve.ts`:

```typescript
export { orders, users, riders, statusLogs } from '@mdms/db';
```

Imported once from the module:

```typescript
import './db-resolve';
```

- [ ] **Step 4: Run tests and builds**

Run:

```bash
pnpm install
pnpm --filter @mdms/shared build
pnpm --filter @mdms/db build
pnpm test -- apps/api-gateway/src/api-gateway.service.spec.ts
pnpm exec nest build api-gateway
pnpm exec nest build ingestion-service
```

Expected: test PASS; both Nest builds PASS.

- [ ] **Step 5: Commit**

```bash
git add package.json tsconfig.json apps/api-gateway apps/ingestion-service/src/main.ts apps/delivery-tracking-service/src/main.ts apps/notification-service/src/main.ts apps/public-tracking-service/src/main.ts pnpm-lock.yaml
git commit -m "feat: wire Nest apps to @mdms/shared and @mdms/db with service ports"
```

---

### Task 6: Root orchestration scripts + docs refresh

**Files:**
- Modify: `package.json`
- Modify: `README.md`
- Modify: `CLAUDE.md`
- Create: optional `scripts/dev-all.mjs` if not using a process runner package

**Interfaces:**
- Consumes: filters `admin-pwa`, `public-pwa`, Nest projects
- Produces: scripts `dev:admin`, `dev:public`, `dev:api`, documented in README

- [ ] **Step 1: Write a failing docs presence check**

Create `scripts/check-docs.mjs`:

```javascript
import { readFileSync } from 'node:fs';

const readme = readFileSync('README.md', 'utf8');
const claude = readFileSync('CLAUDE.md', 'utf8');
const needles = ['pnpm-workspace', 'docker compose', 'admin-pwa', 'public-pwa', '@mdms/db'];
const missing = needles.filter((n) => !readme.includes(n) || !claude.includes(n));
if (missing.length) {
  console.error('FAIL docs missing mentions:', missing.join(', '));
  process.exit(1);
}
console.log('PASS: docs mention monorepo setup');
```

- [ ] **Step 2: Run check — expect FAIL**

Run: `node scripts/check-docs.mjs`

Expected: FAIL (README still Nest starter boilerplate)

- [ ] **Step 3: Add scripts and rewrite docs**

Add to `package.json` scripts:

```json
"dev:api": "nest start api-gateway --watch",
"dev:admin": "pnpm --filter admin-pwa dev",
"dev:public": "pnpm --filter public-pwa dev",
"build:packages": "pnpm --filter @mdms/shared --filter @mdms/db run build",
"build:frontends": "pnpm --filter admin-pwa --filter public-pwa run build"
```

Replace `README.md` body with MDMS monorepo setup (keep it short):

```markdown
# MDMS — Mini Delivery Management System

pnpm monorepo: NestJS services in `apps/*`, shared libraries in `packages/*`, React apps `admin-pwa` and `public-pwa`.

## Prerequisites

- Node.js 22+
- pnpm 9+
- Docker (for Postgres)

## Setup

```bash
pnpm install
cp .env.example .env
docker compose up -d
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
```

Update `CLAUDE.md` similarly: replace single-app entrypoint notes with workspace commands (`pnpm build:packages`, `pnpm dev:api`, `docker compose up -d`, package paths).

- [ ] **Step 4: Verify checks and frontend builds**

Run:

```bash
node scripts/check-docs.mjs
pnpm build:packages
pnpm build:frontends
pnpm exec nest build api-gateway
```

Expected: all PASS / succeed.

- [ ] **Step 5: Commit**

```bash
git add package.json README.md CLAUDE.md scripts/check-docs.mjs
git commit -m "docs: document monorepo setup and add orchestration scripts"
```

---

### Task 7: Setup verification checklist (no new features)

**Files:**
- None required beyond running commands; optionally keep the `scripts/check-*.mjs` helpers

**Interfaces:**
- Consumes: all prior tasks
- Produces: green verification evidence that setup is complete

- [ ] **Step 1: Run the full verification suite**

```bash
node scripts/check-nest-root.mjs
node scripts/check-db-env.mjs
node scripts/check-public-pwa.mjs
node scripts/check-docs.mjs
pnpm install
pnpm build:packages
test -f packages/shared/dist/index.js && test -f packages/db/dist/index.js
docker compose up -d
pnpm db:migrate
pnpm test -- packages/shared/src/enums/order-status.enum.spec.ts packages/db/src/schema/orders.spec.ts apps/api-gateway/src/api-gateway.service.spec.ts
pnpm exec nest build api-gateway
pnpm --filter admin-pwa build
pnpm --filter public-pwa build
```

Expected: every command exits 0.

- [ ] **Step 2: Manual smoke (optional but recommended)**

```bash
pnpm dev:api
# in another terminal:
curl -s http://localhost:3000
```

Expected: Nest hello/bootstrap response containing `MANIFESTED`.

- [ ] **Step 3: Commit any leftover script/doc fixes from verification**

```bash
git status
# if clean, skip; else commit with:
git add -A
git commit -m "chore: finalize monorepo setup verification helpers"
```

---

## Out of scope (next plans — do not execute here)

These belong to feature plans after setup is green:

- FR-1.x order ingestion / Excel batch / barcode generation
- FR-2.x rider assignment + notifications
- FR-3.x camera scan flows + public tracking UI
- JWT/MFA auth, Twilio, Maps integrations
- Real PWA service workers beyond the web manifest shell
- CI pipeline (GitHub Actions)

---

## Self-Review

1. **Spec coverage (setup-only):** §2.3 runtimes covered by Nest + React PWAs + Postgres Docker; §4.1 schema already present and kept buildable; §3.1.1 statuses covered by shared enum test. Feature FRs explicitly deferred.
2. **Placeholder scan:** no TBD/TODO steps; each task has concrete files, code, commands, expected results.
3. **Type consistency:** `OrderStatus.MANIFESTED`, `@mdms/shared` / `@mdms/db` package names, ports 3000–3004, and `dist/index.js` entrypoints are consistent across tasks.
