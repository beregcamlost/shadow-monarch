import { Test, TestingModule } from '@nestjs/testing';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import { ResponseInterceptor } from '../src/common/response.interceptor';
import { HttpExceptionFilter } from '../src/common/http-exception.filter';

describe('Shadow Monarch API (e2e)', () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication<NestFastifyApplication>(
      new FastifyAdapter(),
    );
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.useGlobalInterceptors(new ResponseInterceptor());
    app.useGlobalFilters(new HttpExceptionFilter());

    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  afterAll(async () => {
    await app.close();
  });

  // ─── Response Envelope ─────────────────────────────────────────────────────

  it('GET /api/hunters returns response envelope', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/hunters' });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.success).toBe(true);
    expect(Array.isArray(body.data)).toBe(true);
    expect(typeof body.timestamp).toBe('string');
  });

  // ─── Seed ──────────────────────────────────────────────────────────────────

  it('POST /api/seed seeds the database', async () => {
    const res = await app.inject({ method: 'POST', url: '/api/seed' });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body.success).toBe(true);
    expect(body.data.hunters).toBe(15);
    expect(body.data.guilds).toBe(5);
    expect(body.data.gates).toBe(8);
    expect(body.data.soldiers).toBe(8);
  });

  it('POST /api/seed is idempotent', async () => {
    const res = await app.inject({ method: 'POST', url: '/api/seed' });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body.data).toEqual({ hunters: 0, guilds: 0, gates: 0, soldiers: 0 });
  });

  // ─── Hunters ───────────────────────────────────────────────────────────────

  it('GET /api/hunters returns seeded hunters', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/hunters' });
    const body = res.json();
    expect(body.data).toHaveLength(15);
  });

  it('GET /api/hunters/rankings returns hunters sorted by level', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/hunters/rankings' });
    const body = res.json();
    const hunters = body.data as Array<{ level: number }>;
    expect(hunters.length).toBeGreaterThan(0);
    for (let i = 1; i < hunters.length; i++) {
      expect(hunters[i - 1].level).toBeGreaterThanOrEqual(hunters[i].level);
    }
  });

  it('GET /api/hunters/by-rank/S returns only S-rank hunters', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/hunters/by-rank/S' });
    const body = res.json();
    expect(body.data.every((h: any) => h.rank === 'S')).toBe(true);
    expect(body.data.length).toBeGreaterThan(0);
  });

  it('full hunter CRUD cycle', async () => {
    // Create
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/hunters',
      payload: {
        name: 'Test Hunter',
        rank: 'E',
        class: 'Fighter',
        level: 1,
        hp: 100,
        mp: 50,
        attack: 10,
        defense: 10,
        agility: 10,
        intelligence: 10,
        sense: 10,
        isAwakened: false,
      },
    });
    expect(createRes.statusCode).toBe(201);
    const created = createRes.json().data;
    expect(created.id).toBeDefined();
    expect(created.name).toBe('Test Hunter');

    // Read
    const getRes = await app.inject({ method: 'GET', url: `/api/hunters/${created.id}` });
    expect(getRes.statusCode).toBe(200);
    expect(getRes.json().data.name).toBe('Test Hunter');

    // Update
    const updateRes = await app.inject({
      method: 'PATCH',
      url: `/api/hunters/${created.id}`,
      payload: { level: 99 },
    });
    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.json().data.level).toBe(99);

    // Delete
    const deleteRes = await app.inject({ method: 'DELETE', url: `/api/hunters/${created.id}` });
    expect(deleteRes.statusCode).toBe(204);

    // Verify deleted
    const notFoundRes = await app.inject({ method: 'GET', url: `/api/hunters/${created.id}` });
    expect(notFoundRes.statusCode).toBe(404);
    expect(notFoundRes.json().success).toBe(false);
  });

  it('GET /api/hunters/:id returns 404 for missing id', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/hunters/nonexistent-id' });
    expect(res.statusCode).toBe(404);
    const body = res.json();
    expect(body.success).toBe(false);
    expect(body.error.statusCode).toBe(404);
    expect(typeof body.timestamp).toBe('string');
  });

  it('POST /api/hunters returns 400 for invalid input', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/hunters',
      payload: { name: 'Bad Hunter' }, // missing required fields
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().success).toBe(false);
  });

  // ─── Guilds ────────────────────────────────────────────────────────────────

  it('GET /api/guilds/leaderboard returns guilds sorted by gates cleared', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/guilds/leaderboard' });
    expect(res.statusCode).toBe(200);
    const guilds = res.json().data as Array<{ totalGatesCleared: number }>;
    expect(guilds.length).toBeGreaterThan(0);
    for (let i = 1; i < guilds.length; i++) {
      expect(guilds[i - 1].totalGatesCleared).toBeGreaterThanOrEqual(guilds[i].totalGatesCleared);
    }
  });

  it('GET /api/guilds/:id/members returns hunters for that guild', async () => {
    const guildsRes = await app.inject({ method: 'GET', url: '/api/guilds' });
    const guilds = guildsRes.json().data as Array<{ id: string; name: string }>;
    const ahjin = guilds.find((g) => g.name === 'Ahjin Guild');
    expect(ahjin).toBeDefined();

    const membersRes = await app.inject({ method: 'GET', url: `/api/guilds/${ahjin!.id}/members` });
    expect(membersRes.statusCode).toBe(200);
    const members = membersRes.json().data as Array<{ guildId: string }>;
    expect(members.length).toBeGreaterThan(0);
    expect(members.every((m) => m.guildId === ahjin!.id)).toBe(true);
  });

  it('GET /api/guilds/:id returns 404 for unknown guild', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/guilds/nope' });
    expect(res.statusCode).toBe(404);
  });

  // ─── Gates ─────────────────────────────────────────────────────────────────

  it('Gate assign + clear workflow', async () => {
    // Create gate
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/gates',
      payload: {
        name: 'Test Gate',
        rank: 'B',
        type: 'Normal',
        location: 'Test City',
        estimatedMonsters: 100,
      },
    });
    expect(createRes.statusCode).toBe(201);
    const gate = createRes.json().data;

    // Assign hunters
    const assignRes = await app.inject({
      method: 'PATCH',
      url: `/api/gates/${gate.id}/assign`,
      payload: { hunterIds: ['h1', 'h2'] },
    });
    expect(assignRes.statusCode).toBe(200);
    expect(assignRes.json().data.assignedHunterIds).toEqual(['h1', 'h2']);

    // Clear gate
    const clearRes = await app.inject({
      method: 'PATCH',
      url: `/api/gates/${gate.id}/clear`,
      payload: { guildId: 'guild-test' },
    });
    expect(clearRes.statusCode).toBe(200);
    expect(clearRes.json().data.status).toBe('Cleared');

    // Cannot clear twice
    const clearAgainRes = await app.inject({
      method: 'PATCH',
      url: `/api/gates/${gate.id}/clear`,
      payload: { guildId: 'guild-test' },
    });
    expect(clearAgainRes.statusCode).toBe(400);
  });

  it('GET /api/gates/active returns only Active gates', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/gates/active' });
    expect(res.statusCode).toBe(200);
    const gates = res.json().data as Array<{ status: string }>;
    expect(gates.every((g) => g.status === 'Active')).toBe(true);
  });

  it('GET /api/gates/breaks returns only Dungeon Break gates', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/gates/breaks' });
    expect(res.statusCode).toBe(200);
    const gates = res.json().data as Array<{ type: string }>;
    expect(gates.every((g) => g.type === 'Dungeon Break')).toBe(true);
  });

  // ─── Shadow Army ───────────────────────────────────────────────────────────

  it('Shadow Army extract workflow', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/shadow-army/extract',
      payload: {
        name: 'TestSoldier',
        originalMonster: 'Test Monster',
        rank: 'Elite',
        gateId: 'gate-test',
      },
    });
    expect(res.statusCode).toBe(201);
    const soldier = res.json().data;
    expect(soldier.name).toBe('TestSoldier');
    expect(soldier.rank).toBe('Elite');
    expect(soldier.level).toBe(30);
    expect(soldier.attack).toBe(500);
    expect(soldier.extractedFrom).toBe('gate-test');
  });

  it('POST /api/shadow-army/extract returns 409 for duplicate name', async () => {
    // Extract Igris (already exists from seed)
    const res = await app.inject({
      method: 'POST',
      url: '/api/shadow-army/extract',
      payload: { name: 'Igris', originalMonster: 'Red Knight', rank: 'Grand Marshal' },
    });
    expect(res.statusCode).toBe(409);
  });

  it('GET /api/shadow-army/by-rank groups soldiers by rank', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/shadow-army/by-rank' });
    expect(res.statusCode).toBe(200);
    const grouped = res.json().data;
    expect(typeof grouped).toBe('object');
    expect(grouped['Grand Marshal']).toBeDefined();
  });

  it('GET /api/shadow-army/by-rank?rank=Knight filters by rank', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/shadow-army/by-rank?rank=Knight' });
    expect(res.statusCode).toBe(200);
    const soldiers = res.json().data as Array<{ rank: string }>;
    expect(soldiers.every((s) => s.rank === 'Knight')).toBe(true);
  });

  // ─── Dashboard ─────────────────────────────────────────────────────────────

  it('GET /api/dashboard/stats returns aggregated statistics', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/dashboard/stats' });
    expect(res.statusCode).toBe(200);
    const stats = res.json().data;
    expect(stats.totalHunters).toBeGreaterThan(0);
    expect(stats.totalGuilds).toBeGreaterThan(0);
    expect(stats.totalGates).toBeGreaterThan(0);
    expect(stats.totalShadowSoldiers).toBeGreaterThan(0);
    expect(Array.isArray(stats.topHunters)).toBe(true);
    expect(stats.topHunters.length).toBeLessThanOrEqual(3);
    expect(Array.isArray(stats.recentGates)).toBe(true);
    expect(Array.isArray(stats.guildLeaderboard)).toBe(true);
  });
});
