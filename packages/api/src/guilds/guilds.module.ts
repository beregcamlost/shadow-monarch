import { Module } from '@nestjs/common';
import { GuildsController } from './guilds.controller';
import { GuildsService } from './guilds.service';
import { InMemoryGuildsRepository } from './guilds.repository';
import { HuntersModule } from '../hunters/hunters.module';

export const GUILDS_REPOSITORY_PROVIDER = {
  provide: 'IGuildsRepository',
  useClass: InMemoryGuildsRepository,
};

@Module({
  imports: [HuntersModule],
  controllers: [GuildsController],
  providers: [GuildsService, GUILDS_REPOSITORY_PROVIDER],
  exports: [GUILDS_REPOSITORY_PROVIDER],
})
export class GuildsModule {}
