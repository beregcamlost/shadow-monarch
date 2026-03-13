import { Hunter } from '../hunters/hunter.entity';
import { Guild } from '../guilds/guild.entity';
import { Gate } from '../gates/gate.entity';
import { ShadowSoldier } from '../shadow-army/shadow-soldier.entity';

export interface DashboardStats {
  totalHunters: number;
  totalGates: number;
  activeGates: number;
  dungeonBreaks: number;
  totalGuilds: number;
  totalShadowSoldiers: number;
  topHunters: Hunter[];
  recentGates: Gate[];
  guildLeaderboard: Guild[];
}

export type { Hunter, Guild, Gate, ShadowSoldier };
