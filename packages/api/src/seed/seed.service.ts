import { Inject, Injectable, Logger } from '@nestjs/common';
import { IHuntersRepository } from '../hunters/hunters.repository';
import { IGuildsRepository } from '../guilds/guilds.repository';
import { IGatesRepository } from '../gates/gates.repository';
import { IShadowArmyRepository } from '../shadow-army/shadow-army.repository';
import { Hunter } from '../hunters/hunter.entity';
import { Guild } from '../guilds/guild.entity';
import { Gate } from '../gates/gate.entity';
import { ShadowSoldier } from '../shadow-army/shadow-soldier.entity';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @Inject('IHuntersRepository')
    private readonly huntersRepo: IHuntersRepository,
    @Inject('IGuildsRepository')
    private readonly guildsRepo: IGuildsRepository,
    @Inject('IGatesRepository')
    private readonly gatesRepo: IGatesRepository,
    @Inject('IShadowArmyRepository')
    private readonly shadowRepo: IShadowArmyRepository,
  ) {}

  async seed(): Promise<{
    hunters: number;
    guilds: number;
    gates: number;
    soldiers: number;
  }> {
    if (this.huntersRepo.findAll().length > 0) {
      this.logger.log('Database already seeded — skipping');
      return { hunters: 0, guilds: 0, gates: 0, soldiers: 0 };
    }

    this.logger.log('Seeding Solo Leveling data…');

    const hunters = this.seedHunters();
    const guilds = this.seedGuilds(hunters);
    this.assignGuildIds(hunters, guilds);
    const gates = this.seedGates(guilds);
    const soldiers = this.seedShadowSoldiers();

    this.logger.log(
      `Seeded ${hunters.length} hunters, ${guilds.length} guilds, ` +
        `${gates.length} gates, ${soldiers.length} shadow soldiers`,
    );

    return {
      hunters: hunters.length,
      guilds: guilds.length,
      gates: gates.length,
      soldiers: soldiers.length,
    };
  }

  private seedHunters(): Hunter[] {
    const now = new Date().toISOString();
    const data: Omit<Hunter, 'id' | 'createdAt' | 'guildId'>[] = [
      { name: 'Sung Jinwoo', rank: 'National', class: 'Fighter', level: 100, hp: 99999, mp: 99999, attack: 99999, defense: 99999, agility: 99999, intelligence: 9999, sense: 9999, isAwakened: true },
      { name: 'Liu Zhigang', rank: 'National', class: 'Mage', level: 95, hp: 50000, mp: 80000, attack: 85000, defense: 40000, agility: 50000, intelligence: 95000, sense: 7000, isAwakened: true },
      { name: 'Thomas Andre', rank: 'National', class: 'Tank', level: 92, hp: 95000, mp: 20000, attack: 70000, defense: 95000, agility: 30000, intelligence: 5000, sense: 5000, isAwakened: true },
      { name: 'Christopher Reed', rank: 'National', class: 'Mage', level: 90, hp: 40000, mp: 90000, attack: 80000, defense: 35000, agility: 45000, intelligence: 90000, sense: 6000, isAwakened: true },
      { name: 'Lennart Niermann', rank: 'National', class: 'Fighter', level: 89, hp: 60000, mp: 30000, attack: 75000, defense: 60000, agility: 65000, intelligence: 4000, sense: 4000, isAwakened: true },
      { name: 'Goto Ryuji', rank: 'S', class: 'Fighter', level: 88, hp: 55000, mp: 25000, attack: 70000, defense: 55000, agility: 70000, intelligence: 3500, sense: 3500, isAwakened: true },
      { name: 'Cha Hae-In', rank: 'S', class: 'Fighter', level: 85, hp: 45000, mp: 35000, attack: 75000, defense: 45000, agility: 80000, intelligence: 4000, sense: 8000, isAwakened: true },
      { name: 'Baek Yoonho', rank: 'S', class: 'Fighter', level: 82, hp: 58000, mp: 20000, attack: 68000, defense: 58000, agility: 62000, intelligence: 3000, sense: 6000, isAwakened: true },
      { name: 'Choi Jong-In', rank: 'S', class: 'Mage', level: 80, hp: 30000, mp: 75000, attack: 72000, defense: 30000, agility: 40000, intelligence: 80000, sense: 5000, isAwakened: true },
      { name: 'Hwang Dongsoo', rank: 'S', class: 'Fighter', level: 75, hp: 50000, mp: 15000, attack: 65000, defense: 50000, agility: 55000, intelligence: 2000, sense: 3000, isAwakened: true },
      { name: 'Min Byung-Gu', rank: 'S', class: 'Healer', level: 78, hp: 40000, mp: 60000, attack: 20000, defense: 40000, agility: 35000, intelligence: 60000, sense: 8000, isAwakened: true },
      { name: 'Woo Jinchul', rank: 'A', class: 'Fighter', level: 62, hp: 25000, mp: 10000, attack: 30000, defense: 25000, agility: 28000, intelligence: 1500, sense: 2000, isAwakened: true },
      { name: 'Lim Tae-Gyu', rank: 'A', class: 'Ranger', level: 65, hp: 20000, mp: 15000, attack: 28000, defense: 20000, agility: 35000, intelligence: 2000, sense: 5000, isAwakened: true },
      { name: 'Park Heejin', rank: 'A', class: 'Assassin', level: 60, hp: 18000, mp: 12000, attack: 25000, defense: 18000, agility: 38000, intelligence: 1800, sense: 4000, isAwakened: true },
      { name: 'Yoo Jinho', rank: 'E', class: 'Tank', level: 10, hp: 1000, mp: 500, attack: 500, defense: 800, agility: 300, intelligence: 200, sense: 100, isAwakened: false },
    ];

    return data.map((d) => {
      const hunter: Hunter = {
        id: crypto.randomUUID(),
        ...d,
        createdAt: now,
      };
      return this.huntersRepo.create(hunter as Parameters<typeof this.huntersRepo.create>[0]);
    });
  }

  private seedGuilds(hunters: Hunter[]): Guild[] {
    const now = new Date().toISOString();
    const jinwoo = hunters.find((h) => h.name === 'Sung Jinwoo')!;
    const baekYoonho = hunters.find((h) => h.name === 'Baek Yoonho')!;
    const choiJongIn = hunters.find((h) => h.name === 'Choi Jong-In')!;
    const thomasAndre = hunters.find((h) => h.name === 'Thomas Andre')!;
    const gotoRyuji = hunters.find((h) => h.name === 'Goto Ryuji')!;

    const data: Omit<Guild, 'id' | 'createdAt'>[] = [
      { name: 'Ahjin Guild', masterId: jinwoo.id, totalGatesCleared: 150, reputation: 9999 },
      { name: 'Hunters Guild', masterId: baekYoonho.id, totalGatesCleared: 320, reputation: 8500 },
      { name: 'Fame Guild', masterId: choiJongIn.id, totalGatesCleared: 280, reputation: 8200 },
      { name: 'Scavenger Guild', masterId: thomasAndre.id, totalGatesCleared: 210, reputation: 7800 },
      { name: 'Knights Guild', masterId: gotoRyuji.id, totalGatesCleared: 180, reputation: 7500 },
    ];

    return data.map((d) => {
      const guild: Guild = {
        id: crypto.randomUUID(),
        ...d,
        createdAt: now,
      };
      return this.guildsRepo.create(guild as Parameters<typeof this.guildsRepo.create>[0]);
    });
  }

  private assignGuildIds(hunters: Hunter[], guilds: Guild[]): void {
    const ahjin = guilds.find((g) => g.name === 'Ahjin Guild')!;
    const hunters_ = guilds.find((g) => g.name === 'Hunters Guild')!;
    const fame = guilds.find((g) => g.name === 'Fame Guild')!;
    const scavenger = guilds.find((g) => g.name === 'Scavenger Guild')!;
    const knights = guilds.find((g) => g.name === 'Knights Guild')!;

    const assignments: Record<string, string> = {
      'Sung Jinwoo': ahjin.id,
      'Cha Hae-In': ahjin.id,
      'Yoo Jinho': ahjin.id,
      'Baek Yoonho': hunters_.id,
      'Woo Jinchul': hunters_.id,
      'Choi Jong-In': fame.id,
      'Lim Tae-Gyu': fame.id,
      'Thomas Andre': scavenger.id,
      'Goto Ryuji': knights.id,
    };

    for (const hunter of hunters) {
      const guildId = assignments[hunter.name];
      if (guildId) {
        this.huntersRepo.update(hunter.id, { guildId } as Parameters<typeof this.huntersRepo.update>[1]);
      }
    }
  }

  private seedGates(guilds: Guild[]): Gate[] {
    const now = new Date().toISOString();
    const huntersGuild = guilds.find((g) => g.name === 'Hunters Guild')!;
    const fameGuild = guilds.find((g) => g.name === 'Fame Guild')!;

    const data: Gate[] = [
      { id: crypto.randomUUID(), name: 'Jeju Island Gate', rank: 'S', type: 'Red', status: 'Active', location: 'Jeju, South Korea', assignedHunterIds: [], estimatedMonsters: 5000, createdAt: now },
      { id: crypto.randomUUID(), name: 'Seoul Double Dungeon', rank: 'S', type: 'Normal', status: 'Cleared', location: 'Seoul, South Korea', assignedHunterIds: [], clearedByGuildId: huntersGuild.id, estimatedMonsters: 1000, createdAt: now },
      { id: crypto.randomUUID(), name: 'Busan S-Rank Gate', rank: 'S', type: 'Normal', status: 'Active', location: 'Busan, South Korea', assignedHunterIds: [], estimatedMonsters: 800, createdAt: now },
      { id: crypto.randomUUID(), name: 'Tokyo Dungeon Break', rank: 'A', type: 'Dungeon Break', status: 'Active', location: 'Tokyo, Japan', assignedHunterIds: [], estimatedMonsters: 350, createdAt: now },
      { id: crypto.randomUUID(), name: 'New York Red Gate', rank: 'A', type: 'Red', status: 'Failed', location: 'New York, USA', assignedHunterIds: [], estimatedMonsters: 400, createdAt: now },
      { id: crypto.randomUUID(), name: 'Incheon B-Rank Gate', rank: 'B', type: 'Normal', status: 'Cleared', location: 'Incheon, South Korea', assignedHunterIds: [], clearedByGuildId: fameGuild.id, estimatedMonsters: 150, createdAt: now },
      { id: crypto.randomUUID(), name: 'Daegu Dungeon Break', rank: 'B', type: 'Dungeon Break', status: 'Active', location: 'Daegu, South Korea', assignedHunterIds: [], estimatedMonsters: 200, createdAt: now },
      { id: crypto.randomUUID(), name: 'Osaka C-Rank Gate', rank: 'C', type: 'Normal', status: 'Cleared', location: 'Osaka, Japan', assignedHunterIds: [], clearedByGuildId: huntersGuild.id, estimatedMonsters: 80, createdAt: now },
    ];

    return data.map((g) => this.gatesRepo.create(g));
  }

  private seedShadowSoldiers(): ShadowSoldier[] {
    const now = new Date().toISOString();
    const data: ShadowSoldier[] = [
      { id: crypto.randomUUID(), name: 'Igris', rank: 'Grand Marshal', originalMonster: 'Red Knight', level: 100, attack: 15000, defense: 12000, speed: 8000, extractedFrom: 'Jeju Island Gate', createdAt: now },
      { id: crypto.randomUUID(), name: 'Beru', rank: 'Grand Marshal', originalMonster: 'Ant King', level: 100, attack: 18000, defense: 10000, speed: 12000, extractedFrom: 'Jeju Island Gate', createdAt: now },
      { id: crypto.randomUUID(), name: 'Greed', rank: 'Commander', originalMonster: 'Ice Elf', level: 70, attack: 5500, defense: 4200, speed: 2200, createdAt: now },
      { id: crypto.randomUUID(), name: 'Tank', rank: 'Commander', originalMonster: 'Iron Demon', level: 70, attack: 4800, defense: 6000, speed: 1800, createdAt: now },
      { id: crypto.randomUUID(), name: 'Iron', rank: 'Knight', originalMonster: 'Steel Golem', level: 50, attack: 1600, defense: 2000, speed: 700, createdAt: now },
      { id: crypto.randomUUID(), name: 'Tusk', rank: 'Knight', originalMonster: 'Orc Warrior', level: 50, attack: 1800, defense: 1500, speed: 800, createdAt: now },
      { id: crypto.randomUUID(), name: 'Kaisel', rank: 'Elite', originalMonster: 'Dragon Knight', level: 30, attack: 600, defense: 500, speed: 250, extractedFrom: 'Busan S-Rank Gate', createdAt: now },
      { id: crypto.randomUUID(), name: 'Jima', rank: 'Normal', originalMonster: 'Goblin Shaman', level: 10, attack: 120, defense: 90, speed: 60, createdAt: now },
    ];

    return data.map((s) => this.shadowRepo.create(s));
  }
}
