import { Test, TestingModule } from '@nestjs/testing';
import { SeedController } from './seed.controller';
import { SeedService } from './seed.service';

describe('SeedController', () => {
  let controller: SeedController;
  let mockService: { seed: jest.Mock };

  beforeEach(async () => {
    mockService = { seed: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [SeedController],
      providers: [{ provide: SeedService, useValue: mockService }],
    }).compile();

    controller = module.get<SeedController>(SeedController);
  });

  it('seed calls service.seed and returns result', async () => {
    const result = { hunters: 15, guilds: 5, gates: 8, soldiers: 8 };
    mockService.seed.mockResolvedValue(result);
    await expect(controller.seed()).resolves.toBe(result);
    expect(mockService.seed).toHaveBeenCalledTimes(1);
  });

  it('seed returns idempotency result when already seeded', async () => {
    const result = { hunters: 0, guilds: 0, gates: 0, soldiers: 0 };
    mockService.seed.mockResolvedValue(result);
    await expect(controller.seed()).resolves.toEqual(result);
  });
});
