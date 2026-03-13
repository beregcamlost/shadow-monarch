import { Module } from '@nestjs/common';
import { ShadowArmyController } from './shadow-army.controller';
import { ShadowArmyService } from './shadow-army.service';
import { InMemoryShadowArmyRepository } from './shadow-army.repository';

export const SHADOW_ARMY_REPOSITORY_PROVIDER = {
  provide: 'IShadowArmyRepository',
  useClass: InMemoryShadowArmyRepository,
};

@Module({
  controllers: [ShadowArmyController],
  providers: [ShadowArmyService, SHADOW_ARMY_REPOSITORY_PROVIDER],
  exports: [SHADOW_ARMY_REPOSITORY_PROVIDER],
})
export class ShadowArmyModule {}
