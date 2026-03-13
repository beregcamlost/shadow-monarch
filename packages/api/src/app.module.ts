import { Module } from '@nestjs/common';
import { HuntersModule } from './hunters/hunters.module';
import { GuildsModule } from './guilds/guilds.module';
import { GatesModule } from './gates/gates.module';
import { ShadowArmyModule } from './shadow-army/shadow-army.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { SeedModule } from './seed/seed.module';

@Module({
  imports: [
    HuntersModule,
    GuildsModule,
    GatesModule,
    ShadowArmyModule,
    DashboardModule,
    SeedModule,
  ],
})
export class AppModule {}
