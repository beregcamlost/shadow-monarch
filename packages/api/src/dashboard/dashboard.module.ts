import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { HuntersModule } from '../hunters/hunters.module';
import { GuildsModule } from '../guilds/guilds.module';
import { GatesModule } from '../gates/gates.module';
import { ShadowArmyModule } from '../shadow-army/shadow-army.module';

@Module({
  imports: [HuntersModule, GuildsModule, GatesModule, ShadowArmyModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
