import { Module } from '@nestjs/common';
import { HuntersController } from './hunters.controller';
import { HuntersService } from './hunters.service';
import { InMemoryHuntersRepository } from './hunters.repository';

export const HUNTERS_REPOSITORY_PROVIDER = {
  provide: 'IHuntersRepository',
  useClass: InMemoryHuntersRepository,
};

@Module({
  controllers: [HuntersController],
  providers: [HuntersService, HUNTERS_REPOSITORY_PROVIDER],
  exports: [HUNTERS_REPOSITORY_PROVIDER],
})
export class HuntersModule {}
