# Architecture

## System Overview

Shadow Monarch is a **pnpm monorepo** with two packages: a NestJS/Fastify API and a React/Vite web client.

```
┌─────────────────────────────────────────────────────────────────┐
│                         Browser (React)                         │
│  ┌─────────────┐  ┌──────────┐  ┌───────────┐  ┌───────────┐  │
│  │  Dashboard  │  │ Hunters  │  │   Gates   │  │  Guilds   │  │
│  └─────────────┘  └──────────┘  └───────────┘  └───────────┘  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │              React Router + Axios (services/)              │ │
│  └────────────────────────────────────────────────────────────┘ │
└───────────────────────┬─────────────────────────────────────────┘
                        │ HTTP /api/* (proxied by Vite)
┌───────────────────────▼─────────────────────────────────────────┐
│              Vite Dev Server  (port 5173)                       │
│  proxy: /api → http://localhost:3001                            │
└───────────────────────┬─────────────────────────────────────────┘
                        │
┌───────────────────────▼─────────────────────────────────────────┐
│            NestJS / Fastify API  (port 3001)                    │
│                                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │
│  │ Hunters  │  │  Gates   │  │  Guilds  │  │ Shadow Army   │  │
│  │ Module   │  │ Module   │  │ Module   │  │    Module     │  │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └───────┬───────┘  │
│       │             │              │                 │          │
│  ┌────▼─────────────▼──────────────▼─────────────────▼───────┐ │
│  │         In-Memory Repositories (Map<id, Entity>)          │ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │   ResponseInterceptor → { success, data, timestamp }   │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## SOLID Principles

| Principle | Applied As |
|-----------|-----------|
| **S** — Single Responsibility | Each module owns exactly one domain (Hunters, Gates, Guilds, Shadow Army, Dashboard, Seed). Controllers handle routing; Services handle business logic; Repositories handle persistence. |
| **O** — Open/Closed | Repository interface (`IRepository<T>`) allows swapping the storage implementation (in-memory → database) without touching service code. |
| **L** — Liskov Substitution | All repositories implement the same `IRepository<T>` contract, so any implementation can be substituted transparently. |
| **I** — Interface Segregation | Create and Update operations use separate DTOs (`CreateHunterDto` vs `UpdateHunterDto`), so callers only depend on what they use. |
| **D** — Dependency Inversion | Services receive repository interfaces via NestJS DI, not concrete classes. Business logic depends on abstractions, not implementations. |

---

## Module Dependency Graph

```
AppModule
├── HuntersModule   (standalone)
├── GatesModule     → depends on HuntersModule (hunter assignment)
├── GuildsModule    → depends on HuntersModule (member management)
├── ShadowArmyModule (standalone)
├── DashboardModule → depends on all domain modules (stats aggregation)
└── SeedModule      → depends on all domain modules (data population)
```

---

## Data Flow

```
HTTP Request
     │
     ▼
 Controller          (validates input shape via class-validator)
     │
     ▼
  Service            (applies business rules, orchestrates logic)
     │
     ▼
 Repository          (reads/writes in-memory Map store)
     │
     ▼
  Service            (returns domain entity)
     │
     ▼
ResponseInterceptor  (wraps in { success: true, data, timestamp })
     │
     ▼
HTTP Response
```

**Error path**: Any thrown `HttpException` is caught by NestJS's built-in exception filter and wrapped as `{ success: false, error: { statusCode, message }, timestamp }`.

---

## Monorepo Workspace Structure

```
shadow-monarch/          ← workspace root (package.json + pnpm-workspace.yaml)
├── packages/api/        ← NestJS package  (name: "api")
└── packages/web/        ← Vite/React package (name: "web")
```

The root `package.json` scripts use `pnpm --filter <name>` to target individual packages. `concurrently` runs both dev servers simultaneously during local development.

---

## Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Runtime | Node.js | 18+ |
| Package Manager | pnpm | 8+ |
| Backend Framework | NestJS | 10 |
| HTTP Server | Fastify | (via @nestjs/platform-fastify) |
| API Documentation | Swagger (@nestjs/swagger) | 7 |
| Input Validation | class-validator + class-transformer | latest |
| Frontend Bundler | Vite | 6 |
| UI Library | React | 18 |
| Routing | React Router | 6 |
| HTTP Client | Axios | 1 |
| Styling | Bootstrap 5 + Sass | 5/1 |
| Icon Pack | react-icons | 5 |
| Backend Tests | Jest + ts-jest + Supertest | 29 |
| Frontend Tests | Vitest + @testing-library/react | 2 |
