import { Test, TestingModule } from '@nestjs/testing';
import { GatesController } from './gates.controller';
import { GatesService } from './gates.service';
import { Gate } from './gate.entity';

const makeGate = (overrides?: Partial<Gate>): Gate => ({
  id: 'gate-1',
  name: 'Seoul Double Dungeon',
  rank: 'S',
  type: 'Normal',
  status: 'Active',
  location: 'Seoul',
  assignedHunterIds: [],
  estimatedMonsters: 1000,
  createdAt: '2024-01-01T00:00:00.000Z',
  ...overrides,
});

describe('GatesController', () => {
  let controller: GatesController;
  let mockService: Record<string, jest.Mock>;

  beforeEach(async () => {
    mockService = {
      findAll: jest.fn(),
      findById: jest.fn(),
      findActive: jest.fn(),
      findDungeonBreaks: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      assign: jest.fn(),
      clear: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [GatesController],
      providers: [{ provide: GatesService, useValue: mockService }],
    }).compile();

    controller = module.get<GatesController>(GatesController);
  });

  it('findAll calls service.findAll', () => {
    const gates = [makeGate()];
    mockService.findAll.mockReturnValue(gates);
    expect(controller.findAll()).toBe(gates);
  });

  it('findActive calls service.findActive', () => {
    const active = [makeGate({ status: 'Active' })];
    mockService.findActive.mockReturnValue(active);
    expect(controller.findActive()).toBe(active);
  });

  it('findBreaks calls service.findDungeonBreaks', () => {
    const breaks = [makeGate({ type: 'Dungeon Break' })];
    mockService.findDungeonBreaks.mockReturnValue(breaks);
    expect(controller.findBreaks()).toBe(breaks);
  });

  it('findOne calls service.findById with id', () => {
    const g = makeGate();
    mockService.findById.mockReturnValue(g);
    expect(controller.findOne('gate-1')).toBe(g);
    expect(mockService.findById).toHaveBeenCalledWith('gate-1');
  });

  it('create calls service.create with dto', () => {
    const dto = { name: 'Jeju Gate', rank: 'S', type: 'Red', location: 'Jeju', estimatedMonsters: 5000 } as any;
    const g = makeGate();
    mockService.create.mockReturnValue(g);
    expect(controller.create(dto)).toBe(g);
    expect(mockService.create).toHaveBeenCalledWith(dto);
  });

  it('update calls service.update with id and dto', () => {
    const dto = { location: 'Busan' } as any;
    const updated = makeGate({ location: 'Busan' });
    mockService.update.mockReturnValue(updated);
    expect(controller.update('gate-1', dto)).toBe(updated);
    expect(mockService.update).toHaveBeenCalledWith('gate-1', dto);
  });

  it('assign calls service.assign with id and dto', () => {
    const dto = { hunterIds: ['h1', 'h2'] };
    const updated = makeGate({ assignedHunterIds: ['h1', 'h2'] });
    mockService.assign.mockReturnValue(updated);
    expect(controller.assign('gate-1', dto)).toBe(updated);
    expect(mockService.assign).toHaveBeenCalledWith('gate-1', dto);
  });

  it('clear calls service.clear with id and dto', () => {
    const dto = { guildId: 'guild-1' };
    const cleared = makeGate({ status: 'Cleared', clearedByGuildId: 'guild-1' });
    mockService.clear.mockReturnValue(cleared);
    expect(controller.clear('gate-1', dto)).toBe(cleared);
    expect(mockService.clear).toHaveBeenCalledWith('gate-1', dto);
  });

  it('delete calls service.delete with id', () => {
    mockService.delete.mockReturnValue(undefined);
    controller.delete('gate-1');
    expect(mockService.delete).toHaveBeenCalledWith('gate-1');
  });
});
