import { Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SeedService } from './seed.service';

@ApiTags('seed')
@Controller('seed')
export class SeedController {
  constructor(private readonly service: SeedService) {}

  @Post()
  @ApiOperation({ summary: 'Trigger manual data seeding' })
  @ApiResponse({ status: 201, description: 'Seed completed' })
  seed() {
    return this.service.seed();
  }
}
