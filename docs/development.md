# Development Guide

## Environment Setup

### Prerequisites

- **Node.js** 18+ — [nodejs.org](https://nodejs.org)
- **pnpm** 8+ — Install with `npm install -g pnpm`

### Initial Setup

```bash
# 1. Clone the repository
git clone <repo-url>
cd shadow-monarch

# 2. Install all workspace dependencies
pnpm install

# 3. Start both services
pnpm dev
```

Services will be available at:
- Web UI: http://localhost:5173
- API: http://localhost:3001/api
- Swagger: http://localhost:3001/api/docs

---

## pnpm Workspace Commands

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start API + Web concurrently |
| `pnpm build` | Build both packages |
| `pnpm test` | Run all tests |
| `pnpm test:cov` | Run tests with coverage |
| `pnpm --filter api <cmd>` | Run a command in the `api` package |
| `pnpm --filter web <cmd>` | Run a command in the `web` package |
| `pnpm --filter api dev` | Start only the API in watch mode |
| `pnpm --filter web dev` | Start only the Web UI |
| `pnpm --filter api test:e2e` | Run backend e2e tests |
| `pnpm --filter api start:prod` | Start API in production mode |

---

## Adding a Backend Module

Follow these steps to add a new domain (e.g., `items`):

### 1. Create the entity

```typescript
// packages/api/src/items/entities/item.entity.ts
export interface Item {
  id: string;
  name: string;
  // ... fields
  createdAt: Date;
}
```

### 2. Create DTOs

```typescript
// packages/api/src/items/dto/create-item.dto.ts
import { IsString, IsNotEmpty } from 'class-validator';

export class CreateItemDto {
  @IsString()
  @IsNotEmpty()
  name: string;
}

// packages/api/src/items/dto/update-item.dto.ts
import { PartialType } from '@nestjs/swagger';
import { CreateItemDto } from './create-item.dto';

export class UpdateItemDto extends PartialType(CreateItemDto) {}
```

### 3. Create the repository

```typescript
// packages/api/src/items/repositories/items.repository.ts
import { Injectable } from '@nestjs/common';
import { Item } from '../entities/item.entity';

@Injectable()
export class ItemsRepository {
  private readonly store = new Map<string, Item>();

  findAll(): Item[] {
    return Array.from(this.store.values());
  }

  findById(id: string): Item | undefined {
    return this.store.get(id);
  }

  save(item: Item): Item {
    this.store.set(item.id, item);
    return item;
  }

  delete(id: string): boolean {
    return this.store.delete(id);
  }
}
```

### 4. Create the service

```typescript
// packages/api/src/items/items.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { ItemsRepository } from './repositories/items.repository';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { randomUUID } from 'crypto';

@Injectable()
export class ItemsService {
  constructor(private readonly repo: ItemsRepository) {}

  findAll() {
    return this.repo.findAll();
  }

  findById(id: string) {
    const item = this.repo.findById(id);
    if (!item) throw new NotFoundException('Item not found');
    return item;
  }

  create(dto: CreateItemDto) {
    const item = { id: randomUUID(), ...dto, createdAt: new Date() };
    return this.repo.save(item);
  }

  update(id: string, dto: UpdateItemDto) {
    const existing = this.findById(id);
    return this.repo.save({ ...existing, ...dto });
  }

  remove(id: string) {
    this.findById(id);
    this.repo.delete(id);
  }
}
```

### 5. Create the controller

```typescript
// packages/api/src/items/items.controller.ts
import { Controller, Get, Post, Patch, Delete, Param, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ItemsService } from './items.service';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';

@ApiTags('items')
@Controller('items')
export class ItemsController {
  constructor(private readonly service: ItemsService) {}

  @Get() findAll() { return this.service.findAll(); }
  @Get(':id') findOne(@Param('id') id: string) { return this.service.findById(id); }
  @Post() create(@Body() dto: CreateItemDto) { return this.service.create(dto); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateItemDto) { return this.service.update(id, dto); }
  @Delete(':id') remove(@Param('id') id: string) { return this.service.remove(id); }
}
```

### 6. Register the module

```typescript
// packages/api/src/items/items.module.ts
import { Module } from '@nestjs/common';
import { ItemsController } from './items.controller';
import { ItemsService } from './items.service';
import { ItemsRepository } from './repositories/items.repository';

@Module({
  controllers: [ItemsController],
  providers: [ItemsService, ItemsRepository],
  exports: [ItemsService],
})
export class ItemsModule {}
```

Then add `ItemsModule` to the `imports` array in `app.module.ts`.

---

## Adding a Frontend Page

### 1. Create the page component

```typescript
// packages/web/src/pages/ItemsPage.tsx
import { useState, useEffect } from 'react';
import { itemsService } from '../services/items.service';

export function ItemsPage() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    itemsService.getAll().then(setItems);
  }, []);

  return (
    <div className="container py-4">
      <h1>Items</h1>
      {/* ... */}
    </div>
  );
}
```

### 2. Add the route

```typescript
// packages/web/src/App.tsx
import { ItemsPage } from './pages/ItemsPage';

// Inside <Routes>:
<Route path="/items" element={<ItemsPage />} />
```

### 3. Add the nav link

```typescript
// Inside your navbar/sidebar component:
<NavLink to="/items">Items</NavLink>
```

---

## Code Conventions

### Backend

- **NestJS module pattern** — every domain is a self-contained module
- **DI via interfaces** — services receive repositories through constructor injection
- **class-validator DTOs** — all controller inputs are validated with decorators
- **HttpException** — throw NestJS exceptions (`NotFoundException`, `BadRequestException`), never plain `Error`
- **UUIDs** — use `randomUUID()` from Node's built-in `crypto` module
- **No ORM** — repositories use in-memory `Map<string, Entity>` stores

### Frontend

- **Functional components only** — no class components
- **Custom hooks** — extract data-fetching and state logic into `src/hooks/`
- **SCSS modules** — scoped styles in `ComponentName.module.scss` co-located with the component
- **Axios service layer** — never call `axios` directly from components; use typed service functions in `src/services/`
- **Bootstrap grid** — use Bootstrap 5 container/row/col for layout; avoid custom grid CSS

---

## API Proxy Configuration

During development, Vite proxies all `/api/*` requests to the NestJS server:

```typescript
// packages/web/vite.config.ts
server: {
  port: 5173,
  proxy: {
    '/api': {
      target: 'http://localhost:3001',
      changeOrigin: true,
    },
  },
},
```

This means frontend code can call `/api/hunters` without CORS issues — Vite forwards the request to port 3001.

---

## Port Assignments

| Service | Port | Notes |
|---------|------|-------|
| NestJS API | 3001 | Set in `main.ts` |
| Vite Web UI | 5173 | Vite default |
| Swagger UI | 3001 | `/api/docs` path |

---

## Testing

### Backend (Jest)

```bash
# Unit tests
pnpm --filter api test

# Unit tests with coverage
pnpm --filter api test:cov

# E2E tests (Supertest)
pnpm --filter api test:e2e
```

Coverage is collected from all `src/**/*.ts` except `main.ts`, `*.module.ts`, and `index.ts`. Target: **90%+ line coverage**.

### Frontend (Vitest)

```bash
# Run once
pnpm --filter web test

# Run with coverage
pnpm --filter web test:cov

# Watch mode
pnpm --filter web test:watch
```

Coverage excludes `main.tsx`, test setup files, and `vite-env.d.ts`. Target: **90%+ line coverage**.

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Port 3001 already in use | `lsof -ti:3001 \| xargs kill` |
| Port 5173 already in use | `lsof -ti:5173 \| xargs kill` |
| `pnpm: command not found` | `npm install -g pnpm` |
| TypeScript build errors | `pnpm --filter api build` for detailed diagnostics |
| Vitest globals not found | Ensure `globals: true` is set in `vitest.config.ts` |
| CORS errors in browser | Confirm Vite proxy is running; check `vite.config.ts` proxy target |
| `reflect-metadata` not imported | Add `import 'reflect-metadata'` as first import in `main.ts` |
