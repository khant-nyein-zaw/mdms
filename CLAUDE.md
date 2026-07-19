# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Common Commands

**Development:**
- `pnpm install` - Install dependencies
- `pnpm run start:dev` - Run in watch mode for development
- `pnpm run start:debug` - Run with debugger enabled
- `pnpm run start:prod` - Run production build (requires `nest build` first)

**Build:**
- `pnpm run build` - Build the application (uses SWC compiler, outputs to `dist/`)

**Lint & Format:**
- `pnpm run lint` - Run ESLint with auto-fix
- `pnpm run format` - Run Prettier on source files

**Testing:**
- `pnpm run test` - Run unit tests (Jest)
- `pnpm run test:watch` - Run tests in watch mode
- `pnpm run test:cov` - Run tests with coverage
- `pnpm run test:e2e` - Run end-to-end tests
- `pnpm run test:debug` - Debug tests with Node inspector

## Architecture

This is a **NestJS** application using TypeScript.

**Entry Point:** `src/main.ts` - Bootstraps the Nest application and listens on the port specified by `PORT` environment variable (defaults to 3000).

**Module Structure:** The application follows the NestJS modular architecture:
- `src/app.module.ts` - Root application module
- Controllers handle HTTP requests
- Services contain business logic
- Modules organize related components

**Configuration:**
- `nest-cli.json` - NestJS CLI configuration with `deleteOutDir: true` (cleans `dist/` before each build)
- `tsconfig.json` - TypeScript config with `ES2023` target and decorator support
- `eslint.config.mjs` - ESLint with TypeScript-specific rules (allows explicit `any`, warns on floating promises)
- Jest configuration is inline in `package.json`

**Build System:** Uses `@swc/core` for fast compilation (configured via `@nestjs/cli`).
