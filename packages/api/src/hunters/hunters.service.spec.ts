import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { HuntersService } from './hunters.service';
import { Hunter } from './hunter.entity';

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

describe('HuntersService', () => {
  let service: HuntersService;
  let mockRepo: Record<string, jest.Mock>;

  beforeEach(async () => {
    mockRepo = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findByRank: jest.fn(),
      findRankings: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HuntersService,
        { provide: 'IHuntersRepository', useValue: mockRepo },
      ],
    }).compile();

    service = module.get<HuntersService>(HuntersService);
  });

  it('findAll returns all hunters', () => {
    const hunters = [makeHunter()];
    mockRepo.findAll.mockReturnValue(hunters);
    expect(service.findAll()).toBe(hunters);
    expect(mockRepo.findAll).toHaveBeenCalledTimes(1);
  });

  describe('findById', () => {
    it('returns hunter when found', () => {
      const h = makeHunter();
      mockRepo.findById.mockReturnValue(h);
      expect(service.findById('hunter-1')).toBe(h);
      expect(mockRepo.findById).toHaveBeenCalledWith('hunter-1');
    });

    it('throws NotFoundException when not found', () => {
      mockRepo.findById.mockReturnValue(undefined);
      expect(() => service.findById('missing')).toThrow(NotFoundException);
    });
  });

  it('create returns new hunter', () => {
    const h = makeHunter();
    const dto = { name: 'Sung Jinwoo', rank: 'S' } as any;
    mockRepo.create.mockReturnValue(h);
    expect(service.create(dto)).toBe(h);
    expect(mockRepo.create).toHaveBeenCalledWith(dto);
  });

  describe('update', () => {
    it('returns updated hunter', () => {
      const updated = makeHunter({ level: 200 });
      mockRepo.update.mockReturnValue(updated);
      expect(service.update('hunter-1', { level: 200 } as any)).toBe(updated);
      expect(mockRepo.update).toHaveBeenCalledWith('hunter-1', { level: 200 });
    });

    it('throws NotFoundException when hunter not found', () => {
      mockRepo.update.mockReturnValue(undefined);
      expect(() => service.update('missing', {})).toThrow(NotFoundException);
    });
  });

  describe('delete', () => {
    it('deletes successfully', () => {
      mockRepo.delete.mockReturnValue(true);
      expect(() => service.delete('hunter-1')).not.toThrow();
      expect(mockRepo.delete).toHaveBeenCalledWith('hunter-1');
    });

    it('throws NotFoundException when hunter not found', () => {
      mockRepo.delete.mockReturnValue(false);
      expect(() => service.delete('missing')).toThrow(NotFoundException);
    });
  });

  it('findByRank delegates to repo with rank param', () => {
    const hunters = [makeHunter({ rank: 'S' })];
    mockRepo.findByRank.mockReturnValue(hunters);
    expect(service.findByRank('S')).toBe(hunters);
    expect(mockRepo.findByRank).toHaveBeenCalledWith('S');
  });

  it('findRankings returns sorted list from repo', () => {
    const h1 = makeHunter({ level: 100 });
    const h2 = makeHunter({ id: 'hunter-2', level: 50 });
    mockRepo.findRankings.mockReturnValue([h1, h2]);
    expect(service.findRankings()).toEqual([h1, h2]);
  });
});
