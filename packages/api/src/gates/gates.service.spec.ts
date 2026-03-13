import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { GatesService } from './gates.service';
import { Gate } from './gate.entity';

const makeGate = (overrides?: Partial<Gate>): Gate => ({
  id: 'gate-1',
  name: 'Seoul Double Dungeon',
  rank: 'S',
  type: 'Normal',
  status: 'Active',
  location: 'Seoul, South Korea',
  assignedHunterIds: [],
  estimatedMonsters: 1000,
  createdAt: '2024-01-01T00:00:00.000Z',
  ...overrides,
});

describe('GatesService', () => {
  let service: GatesService;
  let mockRepo: Record<string, jest.Mock>;

  beforeEach(async () => {
    mockRepo = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GatesService,
        { provide: 'IGatesRepository', useValue: mockRepo },
      ],
    }).compile();

    service = module.get<GatesService>(GatesService);
  });

  it('findAll returns all gates', () => {
    const gates = [makeGate()];
    mockRepo.findAll.mockReturnValue(gates);
    expect(service.findAll()).toBe(gates);
  });

  describe('findById', () => {
    it('returns gate when found', () => {
      const g = makeGate();
      mockRepo.findById.mockReturnValue(g);
      expect(service.findById('gate-1')).toBe(g);
    });

    it('throws NotFoundException when not found', () => {
      mockRepo.findById.mockReturnValue(undefined);
      expect(() => service.findById('missing')).toThrow(NotFoundException);
    });
  });

  it('findActive filters to Active status only', () => {
    mockRepo.findAll.mockReturnValue([
      makeGate({ status: 'Active' }),
      makeGate({ id: 'g2', status: 'Cleared' }),
      makeGate({ id: 'g3', status: 'Failed' }),
    ]);
    const active = service.findActive();
    expect(active).toHaveLength(1);
    expect(active[0].status).toBe('Active');
  });

  it('findDungeonBreaks filters to Dungeon Break type only', () => {
    mockRepo.findAll.mockReturnValue([
      makeGate({ type: 'Dungeon Break', id: 'g1' }),
      makeGate({ type: 'Normal', id: 'g2' }),
      makeGate({ type: 'Red', id: 'g3' }),
    ]);
    const breaks = service.findDungeonBreaks();
    expect(breaks).toHaveLength(1);
    expect(breaks[0].type).toBe('Dungeon Break');
  });

  it('create builds gate with Active status and delegates to repo', () => {
    const dto = {
      name: 'Jeju Gate',
      rank: 'S' as const,
      type: 'Red' as const,
      location: 'Jeju, South Korea',
      estimatedMonsters: 5000,
    };
    const created = makeGate({ name: 'Jeju Gate', status: 'Active' });
    mockRepo.create.mockReturnValue(created);

    const result = service.create(dto);
    expect(mockRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Jeju Gate', status: 'Active', assignedHunterIds: [] }),
    );
    expect(result).toBe(created);
  });

  it('create uses provided assignedHunterIds', () => {
    const dto = {
      name: 'Gate',
      rank: 'A' as const,
      type: 'Normal' as const,
      location: 'Seoul',
      estimatedMonsters: 100,
      assignedHunterIds: ['h1', 'h2'],
    };
    mockRepo.create.mockImplementation((g) => g);
    const result = service.create(dto);
    expect(result.assignedHunterIds).toEqual(['h1', 'h2']);
  });

  describe('update', () => {
    it('returns updated gate', () => {
      const updated = makeGate({ name: 'Updated' });
      mockRepo.findById.mockReturnValue(makeGate());
      mockRepo.update.mockReturnValue(updated);
      expect(service.update('gate-1', { name: 'Updated' } as any)).toBe(updated);
    });

    it('throws NotFoundException when gate not found', () => {
      mockRepo.findById.mockReturnValue(undefined);
      expect(() => service.update('missing', {})).toThrow(NotFoundException);
    });
  });

  describe('assign', () => {
    it('assigns hunters to gate', () => {
      const updated = makeGate({ assignedHunterIds: ['h1', 'h2'] });
      mockRepo.findById.mockReturnValue(makeGate());
      mockRepo.update.mockReturnValue(updated);
      const result = service.assign('gate-1', { hunterIds: ['h1', 'h2'] });
      expect(result.assignedHunterIds).toEqual(['h1', 'h2']);
      expect(mockRepo.update).toHaveBeenCalledWith('gate-1', { assignedHunterIds: ['h1', 'h2'] });
    });

    it('throws NotFoundException when gate not found', () => {
      mockRepo.findById.mockReturnValue(undefined);
      expect(() => service.assign('missing', { hunterIds: [] })).toThrow(NotFoundException);
    });
  });

  describe('clear', () => {
    it('clears an Active gate', () => {
      const activeGate = makeGate({ status: 'Active' });
      const clearedGate = makeGate({ status: 'Cleared', clearedByGuildId: 'guild-1' });
      mockRepo.findById.mockReturnValue(activeGate);
      mockRepo.update.mockReturnValue(clearedGate);

      const result = service.clear('gate-1', { guildId: 'guild-1' });
      expect(result.status).toBe('Cleared');
      expect(result.clearedByGuildId).toBe('guild-1');
      expect(mockRepo.update).toHaveBeenCalledWith('gate-1', {
        status: 'Cleared',
        clearedByGuildId: 'guild-1',
      });
    });

    it('throws BadRequestException when gate is already Cleared', () => {
      mockRepo.findById.mockReturnValue(makeGate({ status: 'Cleared' }));
      expect(() => service.clear('gate-1', { guildId: 'g1' })).toThrow(BadRequestException);
    });

    it('throws BadRequestException when gate is Failed', () => {
      mockRepo.findById.mockReturnValue(makeGate({ status: 'Failed' }));
      expect(() => service.clear('gate-1', { guildId: 'g1' })).toThrow(BadRequestException);
    });

    it('throws NotFoundException when gate not found', () => {
      mockRepo.findById.mockReturnValue(undefined);
      expect(() => service.clear('missing', { guildId: 'g1' })).toThrow(NotFoundException);
    });
  });

  describe('delete', () => {
    it('deletes existing gate', () => {
      mockRepo.findById.mockReturnValue(makeGate());
      mockRepo.delete.mockReturnValue(true);
      expect(() => service.delete('gate-1')).not.toThrow();
    });

    it('throws NotFoundException when gate not found', () => {
      mockRepo.findById.mockReturnValue(undefined);
      expect(() => service.delete('missing')).toThrow(NotFoundException);
    });
  });
});
