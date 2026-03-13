import { Test, TestingModule } from '@nestjs/testing';
import { DashboardService } from './dashboard.service';
import { Hunter } from '../hunters/hunter.entity';
import { Guild } from '../guilds/guild.entity';
import { Gate } from '../gates/gate.entity';
import { ShadowSoldier } from '../shadow-army/shadow-soldier.entity';

const makeHunter = (overrides?: Partial<Hunter>): Hunter => ({
  id: 'h1',
  name: 'Sung Jinwoo',
  rank: 'S',
  class: 'Fighter',
  level: 100,
  hp: 99999,
  mp: 99999,
  attack: 99999,
  defense: 99999,
  agility: 99999,
  intelligence: 9999,
  sense: 9999,
  isAwakened: true,
  createdAt: '2024-01-01T00:00:00.000Z',
  ...overrides,
});

const makeGuild = (overrides?: Partial<Guild>): Guild => ({
  id: 'g1',
  name: 'Ahjin Guild',
  masterId: 'h1',
  totalGatesCleared: 150,
  reputation: 9999,
  createdAt: '2024-01-01T00:00:00.000Z',
  ...overrides,
});

const makeGate = (overrides?: Partial<Gate>): Gate => ({
  id: 'gate1',
  name: 'Seoul Dungeon',
  rank: 'S',
  type: 'Normal',
  status: 'Active',
  location: 'Seoul',
  assignedHunterIds: [],
  estimatedMonsters: 1000,
  createdAt: '2024-01-01T00:00:00.000Z',
  ...overrides,
});

const makeSoldier = (overrides?: Partial<ShadowSoldier>): ShadowSoldier => ({
  id: 's1',
  name: 'Igris',
  rank: 'Grand Marshal',
  originalMonster: 'Red Knight',
  level: 100,
  attack: 15000,
  defense: 12000,
  speed: 8000,
  createdAt: '2024-01-01T00:00:00.000Z',
  ...overrides,
});

describe('DashboardService', () => {
  let service: DashboardService;
  let mockHuntersRepo: Record<string, jest.Mock>;
  let mockGuildsRepo: Record<string, jest.Mock>;
  let mockGatesRepo: Record<string, jest.Mock>;
  let mockShadowRepo: Record<string, jest.Mock>;

  beforeEach(async () => {
    mockHuntersRepo = { findAll: jest.fn() };
    mockGuildsRepo = { findAll: jest.fn() };
    mockGatesRepo = { findAll: jest.fn() };
    mockShadowRepo = { findAll: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        { provide: 'IHuntersRepository', useValue: mockHuntersRepo },
        { provide: 'IGuildsRepository', useValue: mockGuildsRepo },
        { provide: 'IGatesRepository', useValue: mockGatesRepo },
        { provide: 'IShadowArmyRepository', useValue: mockShadowRepo },
      ],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
  });

  it('returns all-zero stats for empty data', () => {
    mockHuntersRepo.findAll.mockReturnValue([]);
    mockGuildsRepo.findAll.mockReturnValue([]);
    mockGatesRepo.findAll.mockReturnValue([]);
    mockShadowRepo.findAll.mockReturnValue([]);

    const stats = service.getStats();
    expect(stats.totalHunters).toBe(0);
    expect(stats.totalGates).toBe(0);
    expect(stats.activeGates).toBe(0);
    expect(stats.dungeonBreaks).toBe(0);
    expect(stats.totalGuilds).toBe(0);
    expect(stats.totalShadowSoldiers).toBe(0);
    expect(stats.topHunters).toEqual([]);
    expect(stats.recentGates).toEqual([]);
    expect(stats.guildLeaderboard).toEqual([]);
  });

  it('counts totals correctly', () => {
    mockHuntersRepo.findAll.mockReturnValue([makeHunter(), makeHunter({ id: 'h2' })]);
    mockGuildsRepo.findAll.mockReturnValue([makeGuild()]);
    mockGatesRepo.findAll.mockReturnValue([makeGate()]);
    mockShadowRepo.findAll.mockReturnValue([makeSoldier(), makeSoldier({ id: 's2' })]);

    const stats = service.getStats();
    expect(stats.totalHunters).toBe(2);
    expect(stats.totalGuilds).toBe(1);
    expect(stats.totalGates).toBe(1);
    expect(stats.totalShadowSoldiers).toBe(2);
  });

  it('counts activeGates (status=Active) and dungeonBreaks (type=Dungeon Break)', () => {
    mockHuntersRepo.findAll.mockReturnValue([]);
    mockGuildsRepo.findAll.mockReturnValue([]);
    mockShadowRepo.findAll.mockReturnValue([]);
    mockGatesRepo.findAll.mockReturnValue([
      makeGate({ id: 'g1', status: 'Active', type: 'Normal' }),
      makeGate({ id: 'g2', status: 'Cleared', type: 'Dungeon Break' }),
      makeGate({ id: 'g3', status: 'Active', type: 'Dungeon Break' }),
      makeGate({ id: 'g4', status: 'Failed', type: 'Red' }),
    ]);

    const stats = service.getStats();
    expect(stats.activeGates).toBe(2);      // g1 and g3
    expect(stats.dungeonBreaks).toBe(2);    // g2 and g3
  });

  it('topHunters returns top 3 by level descending', () => {
    const hunters = [
      makeHunter({ id: 'h1', level: 50 }),
      makeHunter({ id: 'h2', level: 100 }),
      makeHunter({ id: 'h3', level: 75 }),
      makeHunter({ id: 'h4', level: 90 }),
    ];
    mockHuntersRepo.findAll.mockReturnValue(hunters);
    mockGuildsRepo.findAll.mockReturnValue([]);
    mockGatesRepo.findAll.mockReturnValue([]);
    mockShadowRepo.findAll.mockReturnValue([]);

    const { topHunters } = service.getStats();
    expect(topHunters).toHaveLength(3);
    expect(topHunters[0].level).toBe(100);
    expect(topHunters[1].level).toBe(90);
    expect(topHunters[2].level).toBe(75);
  });

  it('recentGates returns last 5 by createdAt descending', () => {
    const gates = Array.from({ length: 7 }, (_, i) =>
      makeGate({
        id: `g${i}`,
        createdAt: new Date(2024, 0, i + 1).toISOString(),
      }),
    );
    mockHuntersRepo.findAll.mockReturnValue([]);
    mockGuildsRepo.findAll.mockReturnValue([]);
    mockGatesRepo.findAll.mockReturnValue(gates);
    mockShadowRepo.findAll.mockReturnValue([]);

    const { recentGates } = service.getStats();
    expect(recentGates).toHaveLength(5);
    // Most recent first
    expect(recentGates[0].id).toBe('g6');
  });

  it('guildLeaderboard returns top 5 by totalGatesCleared', () => {
    const guilds = Array.from({ length: 7 }, (_, i) =>
      makeGuild({ id: `gl${i}`, totalGatesCleared: i * 10 }),
    );
    mockHuntersRepo.findAll.mockReturnValue([]);
    mockGuildsRepo.findAll.mockReturnValue(guilds);
    mockGatesRepo.findAll.mockReturnValue([]);
    mockShadowRepo.findAll.mockReturnValue([]);

    const { guildLeaderboard } = service.getStats();
    expect(guildLeaderboard).toHaveLength(5);
    expect(guildLeaderboard[0].totalGatesCleared).toBe(60);
  });

  it('does not mutate original arrays when sorting', () => {
    const hunters = [
      makeHunter({ id: 'h1', level: 50 }),
      makeHunter({ id: 'h2', level: 100 }),
    ];
    mockHuntersRepo.findAll.mockReturnValue(hunters);
    mockGuildsRepo.findAll.mockReturnValue([]);
    mockGatesRepo.findAll.mockReturnValue([]);
    mockShadowRepo.findAll.mockReturnValue([]);

    service.getStats();
    // Original array order should be preserved
    expect(hunters[0].level).toBe(50);
  });
});
