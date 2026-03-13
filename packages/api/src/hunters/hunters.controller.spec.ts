import { Test, TestingModule } from '@nestjs/testing';
import { HuntersController } from './hunters.controller';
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

describe('HuntersController', () => {
  let controller: HuntersController;
  let mockService: Record<string, jest.Mock>;

  beforeEach(async () => {
    mockService = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findByRank: jest.fn(),
      findRankings: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HuntersController],
      providers: [{ provide: HuntersService, useValue: mockService }],
    }).compile();

    controller = module.get<HuntersController>(HuntersController);
  });

  it('findAll calls service.findAll', () => {
    const hunters = [makeHunter()];
    mockService.findAll.mockReturnValue(hunters);
    expect(controller.findAll()).toBe(hunters);
    expect(mockService.findAll).toHaveBeenCalledTimes(1);
  });

  it('getRankings calls service.findRankings', () => {
    const hunters = [makeHunter()];
    mockService.findRankings.mockReturnValue(hunters);
    expect(controller.getRankings()).toBe(hunters);
  });

  it('getByRank calls service.findByRank with rank param', () => {
    const hunters = [makeHunter({ rank: 'S' })];
    mockService.findByRank.mockReturnValue(hunters);
    expect(controller.getByRank('S')).toBe(hunters);
    expect(mockService.findByRank).toHaveBeenCalledWith('S');
  });

  it('findById calls service.findById with id param', () => {
    const h = makeHunter();
    mockService.findById.mockReturnValue(h);
    expect(controller.findById('hunter-1')).toBe(h);
    expect(mockService.findById).toHaveBeenCalledWith('hunter-1');
  });

  it('create calls service.create with dto', () => {
    const dto = { name: 'Sung Jinwoo', rank: 'S' } as any;
    const h = makeHunter();
    mockService.create.mockReturnValue(h);
    expect(controller.create(dto)).toBe(h);
    expect(mockService.create).toHaveBeenCalledWith(dto);
  });

  it('update calls service.update with id and dto', () => {
    const dto = { level: 200 } as any;
    const updated = makeHunter({ level: 200 });
    mockService.update.mockReturnValue(updated);
    expect(controller.update('hunter-1', dto)).toBe(updated);
    expect(mockService.update).toHaveBeenCalledWith('hunter-1', dto);
  });

  it('delete calls service.delete with id', () => {
    mockService.delete.mockReturnValue(undefined);
    controller.delete('hunter-1');
    expect(mockService.delete).toHaveBeenCalledWith('hunter-1');
  });
});
