# 👑 Shadow Monarch System

> *"I alone level up."* — Sung Jin-Woo

**Hunter & Gate Management Dashboard** — inspired by *Solo Leveling*

A full-stack monorepo application for tracking hunters, managing gate raids, organizing guilds, and commanding the Shadow Army. Built with NestJS on the backend and React on the frontend.

[![pnpm](https://img.shields.io/badge/pnpm-8%2B-orange?logo=pnpm)](https://pnpm.io)
[![NestJS](https://img.shields.io/badge/NestJS-10-red?logo=nestjs)](https://nestjs.com)
[![React](https://img.shields.io/badge/React-18-blue?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6-purple?logo=vite)](https://vitejs.dev)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-5-violet?logo=bootstrap)](https://getbootstrap.com)

---

## Features

- **Hunter Registry** — Create, rank up, and assign hunters to gates
- **Gate Tracking** — Monitor active gates, assign hunting parties, clear or fail gates
- **Guild Management** — Manage guilds, members, and leaderboards
- **Shadow Army** — Extract and command shadow soldiers ranked by power tier
- **System Dashboard** — Real-time stats across all domains
- **Dark Theme UI** — Solo Leveling-inspired aesthetic with animated effects

---

## Prerequisites

- **Node.js** 18+
- **pnpm** 8+

---

## Quick Start

```bash
# Install all workspace dependencies
pnpm install

# Start API (port 3001) + Web (port 5173) concurrently
pnpm dev
```

| Service | URL |
|---------|-----|
| Web UI  | http://localhost:5173 |
| REST API | http://localhost:3001/api |
| Swagger Docs | http://localhost:3001/api/docs |

---

## Project Structure

```
shadow-monarch/
├── packages/
│   ├── api/                    # NestJS/Fastify backend
│   │   ├── src/
│   │   │   ├── common/         # Shared interceptors, filters, DTOs
│   │   │   ├── hunters/        # Hunter module
│   │   │   ├── gates/          # Gate module
│   │   │   ├── guilds/         # Guild module
│   │   │   ├── shadow-army/    # Shadow Army module
│   │   │   ├── dashboard/      # Stats aggregation module
│   │   │   ├── seed/           # Seed data module
│   │   │   ├── app.module.ts
│   │   │   └── main.ts
│   │   ├── jest.config.ts
│   │   └── package.json
│   └── web/                    # React/Vite frontend
│       ├── src/
│       │   ├── components/     # Shared UI components
│       │   ├── hooks/          # Custom React hooks
│       │   ├── pages/          # Route-level page components
│       │   ├── services/       # Axios API clients
│       │   ├── styles/         # SCSS theme + global styles
│       │   └── App.tsx
│       ├── vite.config.ts
│       └── package.json
├── docs/                       # Project documentation
├── package.json                # Root workspace scripts
└── pnpm-workspace.yaml
```

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start API + Web in watch mode |
| `pnpm build` | Build API then Web for production |
| `pnpm test` | Run all tests (Jest + Vitest) |
| `pnpm test:cov` | Run tests with coverage reports |
| `pnpm --filter api dev` | Start only the API in watch mode |
| `pnpm --filter web dev` | Start only the Web UI |
| `pnpm --filter api test:e2e` | Run backend e2e tests |

---

## Documentation

| Doc | Description |
|-----|-------------|
| [Architecture](docs/architecture.md) | System design, SOLID principles, data flow |
| [API Reference](docs/api-reference.md) | All REST endpoints with examples |
| [Data Models](docs/data-models.md) | Entity definitions, enums, seed data |
| [UI Guide](docs/ui-guide.md) | Theme, colors, animations, page layouts |
| [Development Guide](docs/development.md) | Setup, conventions, adding modules |

---

## License

MIT
