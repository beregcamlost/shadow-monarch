import { Test, TestingModule } from '@nestjs/testing';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

describe('DashboardController', () => {
  let controller: DashboardController;
  let mockService: { getStats: jest.Mock };

  beforeEach(async () => {
    mockService = { getStats: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [DashboardController],
      providers: [{ provide: DashboardService, useValue: mockService }],
    }).compile();

    controller = module.get<DashboardController>(DashboardController);
  });

  it('getStats calls service.getStats and returns result', () => {
    const stats = {
      totalHunters: 15,
      totalGates: 8,
      activeGates: 4,
      dungeonBreaks: 2,
      totalGuilds: 5,
      totalShadowSoldiers: 8,
      topHunters: [],
      recentGates: [],
      guildLeaderboard: [],
    };
    mockService.getStats.mockReturnValue(stats);
    expect(controller.getStats()).toBe(stats);
    expect(mockService.getStats).toHaveBeenCalledTimes(1);
  });
});
