import { Module } from '@nestjs/common';
import { GatesController } from './gates.controller';
import { GatesService } from './gates.service';
import { InMemoryGatesRepository } from './gates.repository';

export const GATES_REPOSITORY_PROVIDER = {
  provide: 'IGatesRepository',
  useClass: InMemoryGatesRepository,
};

@Module({
  controllers: [GatesController],
  providers: [GatesService, GATES_REPOSITORY_PROVIDER],
  exports: [GATES_REPOSITORY_PROVIDER],
})
export class GatesModule {}
