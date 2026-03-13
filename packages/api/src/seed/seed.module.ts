import { Module } from '@nestjs/common';
import { SeedController } from './seed.controller';
import { SeedService } from './seed.service';
import { HuntersModule } from '../hunters/hunters.module';
import { GuildsModule } from '../guilds/guilds.module';
import { GatesModule } from '../gates/gates.module';
import { ShadowArmyModule } from '../shadow-army/shadow-army.module';

@Module({
  imports: [HuntersModule, GuildsModule, GatesModule, ShadowArmyModule],
  controllers: [SeedController],
  providers: [SeedService],
  exports: [SeedService],
})
export class SeedModule {}
