import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { GuildsService } from './guilds.service';
import { Guild } from './guild.entity';
import { Hunter } from '../hunters/hunter.entity';

const makeGuild = (overrides?: Partial<Guild>): Guild => ({
  id: 'guild-1',
  name: 'Ahjin Guild',
  masterId: 'hunter-1',
  totalGatesCleared: 150,
  reputation: 9999,
  createdAt: '2024-01-01T00:00:00.000Z',
  ...overrides,
});

const makeHunter = (overrides?: Partial<Hunter>): Hunter => ({
  id: 'hunter-1',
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

describe('GuildsService', () => {
  let service: GuildsService;
  let mockGuildsRepo: Record<string, jest.Mock>;
  let mockHuntersRepo: Record<string, jest.Mock>;

  beforeEach(async () => {
    mockGuildsRepo = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findLeaderboard: jest.fn(),
    };
    mockHuntersRepo = {
      findAll: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GuildsService,
        { provide: 'IGuildsRepository', useValue: mockGuildsRepo },
        { provide: 'IHuntersRepository', useValue: mockHuntersRepo },
      ],
    }).compile();

    service = module.get<GuildsService>(GuildsService);
  });

  it('findAll returns all guilds', () => {
    const guilds = [makeGuild()];
    mockGuildsRepo.findAll.mockReturnValue(guilds);
    expect(service.findAll()).toBe(guilds);
  });

  describe('findById', () => {
    it('returns guild when found', () => {
      const g = makeGuild();
      mockGuildsRepo.findById.mockReturnValue(g);
      expect(service.findById('guild-1')).toBe(g);
    });

    it('throws NotFoundException when not found', () => {
      mockGuildsRepo.findById.mockReturnValue(undefined);
      expect(() => service.findById('missing')).toThrow(NotFoundException);
    });
  });

  it('create returns new guild', () => {
    const g = makeGuild();
    const dto = { name: 'Ahjin Guild', masterId: 'h1', totalGatesCleared: 0, reputation: 100 } as any;
    mockGuildsRepo.create.mockReturnValue(g);
    expect(service.create(dto)).toBe(g);
  });

  describe('update', () => {
    it('returns updated guild', () => {
      const updated = makeGuild({ reputation: 5000 });
      mockGuildsRepo.update.mockReturnValue(updated);
      expect(service.update('guild-1', { reputation: 5000 } as any)).toBe(updated);
    });

    it('throws NotFoundException when not found', () => {
      mockGuildsRepo.update.mockReturnValue(undefined);
      expect(() => service.update('missing', {})).toThrow(NotFoundException);
    });
  });

  describe('delete', () => {
    it('deletes successfully', () => {
      mockGuildsRepo.delete.mockReturnValue(true);
      expect(() => service.delete('guild-1')).not.toThrow();
    });

    it('throws NotFoundException when not found', () => {
      mockGuildsRepo.delete.mockReturnValue(false);
      expect(() => service.delete('missing')).toThrow(NotFoundException);
    });
  });

  it('getLeaderboard returns sorted guilds', () => {
    const guilds = [makeGuild({ totalGatesCleared: 320 })];
    mockGuildsRepo.findLeaderboard.mockReturnValue(guilds);
    expect(service.getLeaderboard()).toBe(guilds);
  });

  describe('getMembers', () => {
    it('returns hunters belonging to guild', () => {
      const guild = makeGuild({ id: 'guild-1' });
      const member = makeHunter({ guildId: 'guild-1' });
      const nonMember = makeHunter({ id: 'hunter-2', guildId: 'guild-2' });
      mockGuildsRepo.findById.mockReturnValue(guild);
      mockHuntersRepo.findAll.mockReturnValue([member, nonMember]);

      const members = service.getMembers('guild-1');
      expect(members).toHaveLength(1);
      expect(members[0].id).toBe('hunter-1');
    });

    it('returns empty array when guild has no members', () => {
      mockGuildsRepo.findById.mockReturnValue(makeGuild());
      mockHuntersRepo.findAll.mockReturnValue([makeHunter({ guildId: 'other' })]);
      expect(service.getMembers('guild-1')).toEqual([]);
    });

    it('throws NotFoundException when guild not found', () => {
      mockGuildsRepo.findById.mockReturnValue(undefined);
      expect(() => service.getMembers('missing')).toThrow(NotFoundException);
    });
  });
});
