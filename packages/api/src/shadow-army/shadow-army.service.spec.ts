import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { ShadowArmyService } from './shadow-army.service';
import { ShadowSoldier } from './shadow-soldier.entity';

const makeSoldier = (overrides?: Partial<ShadowSoldier>): ShadowSoldier => ({
  id: 'soldier-1',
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

describe('ShadowArmyService', () => {
  let service: ShadowArmyService;
  let mockRepo: Record<string, jest.Mock>;

  beforeEach(async () => {
    mockRepo = {
      findAll: jest.fn(),
      findById: jest.fn(),
      findByName: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ShadowArmyService,
        { provide: 'IShadowArmyRepository', useValue: mockRepo },
      ],
    }).compile();

    service = module.get<ShadowArmyService>(ShadowArmyService);
  });

  it('findAll returns all soldiers', () => {
    const soldiers = [makeSoldier()];
    mockRepo.findAll.mockReturnValue(soldiers);
    expect(service.findAll()).toBe(soldiers);
  });

  describe('findById', () => {
    it('returns soldier when found', () => {
      const s = makeSoldier();
      mockRepo.findById.mockReturnValue(s);
      expect(service.findById('soldier-1')).toBe(s);
    });

    it('throws NotFoundException when not found', () => {
      mockRepo.findById.mockReturnValue(undefined);
      expect(() => service.findById('missing')).toThrow(NotFoundException);
    });
  });

  describe('findByRank', () => {
    it('filters by rank when rank is provided', () => {
      const soldiers = [
        makeSoldier({ rank: 'Knight' }),
        makeSoldier({ id: 's2', rank: 'Normal' }),
      ];
      mockRepo.findAll.mockReturnValue(soldiers);
      const result = service.findByRank('Knight') as ShadowSoldier[];
      expect(result).toHaveLength(1);
      expect(result[0].rank).toBe('Knight');
    });

    it('groups by rank when no rank provided', () => {
      const soldiers = [
        makeSoldier({ rank: 'Knight', id: 's1' }),
        makeSoldier({ rank: 'Normal', id: 's2' }),
        makeSoldier({ rank: 'Knight', id: 's3' }),
      ];
      mockRepo.findAll.mockReturnValue(soldiers);
      const result = service.findByRank() as Record<string, ShadowSoldier[]>;
      expect(result['Knight']).toHaveLength(2);
      expect(result['Normal']).toHaveLength(1);
    });

    it('returns empty array for rank with no soldiers', () => {
      mockRepo.findAll.mockReturnValue([]);
      expect(service.findByRank('Elite')).toEqual([]);
    });
  });

  it('create builds soldier from DTO', () => {
    const dto = {
      name: 'Beru',
      rank: 'Grand Marshal' as const,
      originalMonster: 'Ant King',
      level: 100,
      attack: 18000,
      defense: 10000,
      speed: 12000,
    };
    const created = makeSoldier({ name: 'Beru' });
    mockRepo.create.mockReturnValue(created);
    const result = service.create(dto);
    expect(mockRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Beru', rank: 'Grand Marshal' }),
    );
    expect(result).toBe(created);
  });

  describe('extract', () => {
    const extractDto = {
      name: 'Greed',
      originalMonster: 'Ice Elf',
      rank: 'Commander' as const,
      gateId: 'gate-1',
    };

    it('extracts soldier with RANK_STATS for the given rank', () => {
      mockRepo.findByName.mockReturnValue(undefined);
      mockRepo.create.mockImplementation((s) => s);

      const result = service.extract(extractDto);
      expect(result.level).toBe(70);
      expect(result.attack).toBe(5000);
      expect(result.defense).toBe(4000);
      expect(result.speed).toBe(2000);
      expect(result.extractedFrom).toBe('gate-1');
    });

    it('uses Normal stats for unknown rank', () => {
      mockRepo.findByName.mockReturnValue(undefined);
      mockRepo.create.mockImplementation((s) => s);
      const result = service.extract({ ...extractDto, rank: 'Normal' as const });
      expect(result.level).toBe(10);
      expect(result.attack).toBe(100);
    });

    it('extracts Elite with correct stats', () => {
      mockRepo.findByName.mockReturnValue(undefined);
      mockRepo.create.mockImplementation((s) => s);
      const result = service.extract({ ...extractDto, rank: 'Elite' as const });
      expect(result.level).toBe(30);
      expect(result.attack).toBe(500);
    });

    it('extracts Grand Marshal with correct stats', () => {
      mockRepo.findByName.mockReturnValue(undefined);
      mockRepo.create.mockImplementation((s) => s);
      const result = service.extract({ ...extractDto, rank: 'Grand Marshal' as const });
      expect(result.level).toBe(100);
      expect(result.attack).toBe(15000);
    });

    it('throws ConflictException for duplicate name', () => {
      mockRepo.findByName.mockReturnValue(makeSoldier({ name: 'Greed' }));
      expect(() => service.extract(extractDto)).toThrow(ConflictException);
    });
  });

  describe('update', () => {
    it('returns updated soldier', () => {
      const updated = makeSoldier({ level: 200 });
      mockRepo.findById.mockReturnValue(makeSoldier());
      mockRepo.update.mockReturnValue(updated);
      expect(service.update('soldier-1', { level: 200 } as any)).toBe(updated);
    });

    it('throws NotFoundException when not found', () => {
      mockRepo.findById.mockReturnValue(undefined);
      expect(() => service.update('missing', {})).toThrow(NotFoundException);
    });
  });

  describe('delete', () => {
    it('deletes existing soldier', () => {
      mockRepo.findById.mockReturnValue(makeSoldier());
      mockRepo.delete.mockReturnValue(true);
      expect(() => service.delete('soldier-1')).not.toThrow();
    });

    it('throws NotFoundException when not found', () => {
      mockRepo.findById.mockReturnValue(undefined);
      expect(() => service.delete('missing')).toThrow(NotFoundException);
    });
  });
});
