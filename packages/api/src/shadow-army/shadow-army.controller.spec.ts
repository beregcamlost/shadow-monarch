import { Test, TestingModule } from '@nestjs/testing';
import { ShadowArmyController } from './shadow-army.controller';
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

describe('ShadowArmyController', () => {
  let controller: ShadowArmyController;
  let mockService: Record<string, jest.Mock>;

  beforeEach(async () => {
    mockService = {
      findAll: jest.fn(),
      findById: jest.fn(),
      findByRank: jest.fn(),
      create: jest.fn(),
      extract: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ShadowArmyController],
      providers: [{ provide: ShadowArmyService, useValue: mockService }],
    }).compile();

    controller = module.get<ShadowArmyController>(ShadowArmyController);
  });

  it('findAll calls service.findAll', () => {
    const soldiers = [makeSoldier()];
    mockService.findAll.mockReturnValue(soldiers);
    expect(controller.findAll()).toBe(soldiers);
  });

  it('findByRank passes rank query param to service', () => {
    const soldiers = [makeSoldier({ rank: 'Knight' })];
    mockService.findByRank.mockReturnValue(soldiers);
    expect(controller.findByRank('Knight')).toBe(soldiers);
    expect(mockService.findByRank).toHaveBeenCalledWith('Knight');
  });

  it('findByRank with no rank passes undefined to service', () => {
    const grouped = { Knight: [makeSoldier()] };
    mockService.findByRank.mockReturnValue(grouped);
    expect(controller.findByRank(undefined)).toBe(grouped);
    expect(mockService.findByRank).toHaveBeenCalledWith(undefined);
  });

  it('findOne calls service.findById with id', () => {
    const s = makeSoldier();
    mockService.findById.mockReturnValue(s);
    expect(controller.findOne('soldier-1')).toBe(s);
    expect(mockService.findById).toHaveBeenCalledWith('soldier-1');
  });

  it('create calls service.create with dto', () => {
    const dto = { name: 'Beru', rank: 'Grand Marshal', originalMonster: 'Ant King', level: 100, attack: 18000, defense: 10000, speed: 12000 } as any;
    const s = makeSoldier({ name: 'Beru' });
    mockService.create.mockReturnValue(s);
    expect(controller.create(dto)).toBe(s);
    expect(mockService.create).toHaveBeenCalledWith(dto);
  });

  it('extract calls service.extract with dto', () => {
    const dto = { name: 'Iron', originalMonster: 'Golem', rank: 'Knight' as const };
    const s = makeSoldier({ name: 'Iron', rank: 'Knight' });
    mockService.extract.mockReturnValue(s);
    expect(controller.extract(dto)).toBe(s);
    expect(mockService.extract).toHaveBeenCalledWith(dto);
  });

  it('update calls service.update with id and dto', () => {
    const dto = { level: 200 } as any;
    const updated = makeSoldier({ level: 200 });
    mockService.update.mockReturnValue(updated);
    expect(controller.update('soldier-1', dto)).toBe(updated);
    expect(mockService.update).toHaveBeenCalledWith('soldier-1', dto);
  });

  it('delete calls service.delete with id', () => {
    mockService.delete.mockReturnValue(undefined);
    controller.delete('soldier-1');
    expect(mockService.delete).toHaveBeenCalledWith('soldier-1');
  });
});
