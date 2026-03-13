import { Test, TestingModule } from '@nestjs/testing';
import { SeedService } from './seed.service';

describe('SeedService', () => {
  let service: SeedService;
  let mockHuntersRepo: Record<string, jest.Mock>;
  let mockGuildsRepo: Record<string, jest.Mock>;
  let mockGatesRepo: Record<string, jest.Mock>;
  let mockShadowRepo: Record<string, jest.Mock>;

  beforeEach(async () => {
    mockHuntersRepo = {
      findAll: jest.fn().mockReturnValue([]),
      create: jest.fn().mockImplementation((dto: any) => ({
        id: dto.id ?? crypto.randomUUID(),
        name: dto.name,
        rank: dto.rank,
        class: dto.class,
        level: dto.level,
        hp: dto.hp,
        mp: dto.mp,
        attack: dto.attack,
        defense: dto.defense,
        agility: dto.agility,
        intelligence: dto.intelligence,
        sense: dto.sense,
        isAwakened: dto.isAwakened,
        createdAt: dto.createdAt ?? new Date().toISOString(),
      })),
      update: jest.fn().mockImplementation((id: string, data: any) => ({ id, ...data })),
    };

    mockGuildsRepo = {
      create: jest.fn().mockImplementation((dto: any) => ({
        id: dto.id ?? crypto.randomUUID(),
        name: dto.name,
        masterId: dto.masterId,
        totalGatesCleared: dto.totalGatesCleared,
        reputation: dto.reputation,
        createdAt: dto.createdAt ?? new Date().toISOString(),
      })),
    };

    mockGatesRepo = {
      create: jest.fn().mockImplementation((gate: any) => gate),
    };

    mockShadowRepo = {
      create: jest.fn().mockImplementation((s: any) => s),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SeedService,
        { provide: 'IHuntersRepository', useValue: mockHuntersRepo },
        { provide: 'IGuildsRepository', useValue: mockGuildsRepo },
        { provide: 'IGatesRepository', useValue: mockGatesRepo },
        { provide: 'IShadowArmyRepository', useValue: mockShadowRepo },
      ],
    }).compile();

    service = module.get<SeedService>(SeedService);
  });

  it('seeds full dataset when repository is empty', async () => {
    const result = await service.seed();

    expect(result.hunters).toBe(15);
    expect(result.guilds).toBe(5);
    expect(result.gates).toBe(8);
    expect(result.soldiers).toBe(8);

    expect(mockHuntersRepo.create).toHaveBeenCalledTimes(15);
    expect(mockGuildsRepo.create).toHaveBeenCalledTimes(5);
    expect(mockGatesRepo.create).toHaveBeenCalledTimes(8);
    expect(mockShadowRepo.create).toHaveBeenCalledTimes(8);
  });

  it('assigns guildIds to hunters after seeding guilds', async () => {
    await service.seed();
    // assignGuildIds calls huntersRepo.update for each hunter with a guild
    expect(mockHuntersRepo.update).toHaveBeenCalled();
    // At least one hunter should be assigned
    const updateCalls = mockHuntersRepo.update.mock.calls;
    expect(updateCalls.length).toBeGreaterThan(0);
  });

  it('is idempotent — skips seeding if data already exists', async () => {
    mockHuntersRepo.findAll.mockReturnValue([{ id: 'existing' }]);

    const result = await service.seed();
    expect(result).toEqual({ hunters: 0, guilds: 0, gates: 0, soldiers: 0 });
    expect(mockHuntersRepo.create).not.toHaveBeenCalled();
    expect(mockGuildsRepo.create).not.toHaveBeenCalled();
  });

  it('seeds hunters with correct names', async () => {
    await service.seed();
    const names = mockHuntersRepo.create.mock.calls.map((c: any[]) => c[0].name);
    expect(names).toContain('Sung Jinwoo');
    expect(names).toContain('Cha Hae-In');
    expect(names).toContain('Yoo Jinho');
  });

  it('seeds guilds with correct names', async () => {
    await service.seed();
    const names = mockGuildsRepo.create.mock.calls.map((c: any[]) => c[0].name);
    expect(names).toContain('Ahjin Guild');
    expect(names).toContain('Hunters Guild');
  });

  it('seeds shadow soldiers with correct names', async () => {
    await service.seed();
    const names = mockShadowRepo.create.mock.calls.map((c: any[]) => c[0].name);
    expect(names).toContain('Igris');
    expect(names).toContain('Beru');
  });

  it('seeds gates including dungeon breaks and red gates', async () => {
    await service.seed();
    const gates = mockGatesRepo.create.mock.calls.map((c: any[]) => c[0]);
    expect(gates.some((g: any) => g.type === 'Dungeon Break')).toBe(true);
    expect(gates.some((g: any) => g.type === 'Red')).toBe(true);
    expect(gates.some((g: any) => g.status === 'Cleared')).toBe(true);
  });
});
