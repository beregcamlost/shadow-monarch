import { Inject, Injectable } from '@nestjs/common';
import { IHuntersRepository } from '../hunters/hunters.repository';
import { IGuildsRepository } from '../guilds/guilds.repository';
import { IGatesRepository } from '../gates/gates.repository';
import { IShadowArmyRepository } from '../shadow-army/shadow-army.repository';
import { DashboardStats } from './dashboard.types';

@Injectable()
export class DashboardService {
  constructor(
    @Inject('IHuntersRepository') private readonly huntersRepo: IHuntersRepository,
    @Inject('IGuildsRepository') private readonly guildsRepo: IGuildsRepository,
    @Inject('IGatesRepository') private readonly gatesRepo: IGatesRepository,
    @Inject('IShadowArmyRepository')
    private readonly shadowRepo: IShadowArmyRepository,
  ) {}

  getStats(): DashboardStats {
    const hunters = this.huntersRepo.findAll();
    const guilds = this.guildsRepo.findAll();
    const gates = this.gatesRepo.findAll();
    const soldiers = this.shadowRepo.findAll();

    const activeGates = gates.filter((g) => g.status === 'Active');
    const dungeonBreaks = gates.filter((g) => g.type === 'Dungeon Break');

    const topHunters = [...hunters]
      .sort((a, b) => b.level - a.level)
      .slice(0, 3);

    const recentGates = [...gates]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 5);

    const guildLeaderboard = [...guilds]
      .sort((a, b) => b.totalGatesCleared - a.totalGatesCleared)
      .slice(0, 5);

    return {
      totalHunters: hunters.length,
      totalGates: gates.length,
      activeGates: activeGates.length,
      dungeonBreaks: dungeonBreaks.length,
      totalGuilds: guilds.length,
      totalShadowSoldiers: soldiers.length,
      topHunters,
      recentGates,
      guildLeaderboard,
    };
  }
}
