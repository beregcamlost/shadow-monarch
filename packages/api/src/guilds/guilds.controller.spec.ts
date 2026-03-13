import { Test, TestingModule } from '@nestjs/testing';
import { GuildsController } from './guilds.controller';
import { GuildsService } from './guilds.service';
import { Guild } from './guild.entity';

const makeGuild = (overrides?: Partial<Guild>): Guild => ({
  id: 'guild-1',
  name: 'Ahjin Guild',
  masterId: 'hunter-1',
  totalGatesCleared: 150,
  reputation: 9999,
  createdAt: '2024-01-01T00:00:00.000Z',
  ...overrides,
});

describe('GuildsController', () => {
  let controller: GuildsController;
  let mockService: Record<string, jest.Mock>;

  beforeEach(async () => {
    mockService = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      getLeaderboard: jest.fn(),
      getMembers: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [GuildsController],
      providers: [{ provide: GuildsService, useValue: mockService }],
    }).compile();

    controller = module.get<GuildsController>(GuildsController);
  });

  it('findAll calls service.findAll', () => {
    const guilds = [makeGuild()];
    mockService.findAll.mockReturnValue(guilds);
    expect(controller.findAll()).toBe(guilds);
  });

  it('getLeaderboard calls service.getLeaderboard', () => {
    const guilds = [makeGuild()];
    mockService.getLeaderboard.mockReturnValue(guilds);
    expect(controller.getLeaderboard()).toBe(guilds);
  });

  it('findById calls service.findById with id', () => {
    const g = makeGuild();
    mockService.findById.mockReturnValue(g);
    expect(controller.findById('guild-1')).toBe(g);
    expect(mockService.findById).toHaveBeenCalledWith('guild-1');
  });

  it('getMembers calls service.getMembers with id', () => {
    const members = [{ id: 'h1' }] as any;
    mockService.getMembers.mockReturnValue(members);
    expect(controller.getMembers('guild-1')).toBe(members);
    expect(mockService.getMembers).toHaveBeenCalledWith('guild-1');
  });

  it('create calls service.create with dto', () => {
    const dto = { name: 'Ahjin', masterId: 'h1', totalGatesCleared: 0, reputation: 0 } as any;
    const g = makeGuild();
    mockService.create.mockReturnValue(g);
    expect(controller.create(dto)).toBe(g);
    expect(mockService.create).toHaveBeenCalledWith(dto);
  });

  it('update calls service.update with id and dto', () => {
    const dto = { reputation: 5000 } as any;
    const updated = makeGuild({ reputation: 5000 });
    mockService.update.mockReturnValue(updated);
    expect(controller.update('guild-1', dto)).toBe(updated);
    expect(mockService.update).toHaveBeenCalledWith('guild-1', dto);
  });

  it('delete calls service.delete with id', () => {
    mockService.delete.mockReturnValue(undefined);
    controller.delete('guild-1');
    expect(mockService.delete).toHaveBeenCalledWith('guild-1');
  });
});
