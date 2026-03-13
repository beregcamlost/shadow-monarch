import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { IShadowArmyRepository } from './shadow-army.repository';
import { ShadowSoldier } from './shadow-soldier.entity';
import { CreateSoldierDto } from './dto/create-soldier.dto';
import { UpdateSoldierDto } from './dto/update-soldier.dto';
import { ExtractSoldierDto } from './dto/extract-soldier.dto';

const RANK_STATS: Record<
  string,
  { level: number; attack: number; defense: number; speed: number }
> = {
  Normal: { level: 10, attack: 100, defense: 80, speed: 50 },
  Elite: { level: 30, attack: 500, defense: 400, speed: 200 },
  Knight: { level: 50, attack: 1500, defense: 1200, speed: 600 },
  Commander: { level: 70, attack: 5000, defense: 4000, speed: 2000 },
  'Grand Marshal': { level: 100, attack: 15000, defense: 12000, speed: 8000 },
};

@Injectable()
export class ShadowArmyService {
  constructor(
    @Inject('IShadowArmyRepository')
    private readonly repo: IShadowArmyRepository,
  ) {}

  findAll(): ShadowSoldier[] {
    return this.repo.findAll();
  }

  findById(id: string): ShadowSoldier {
    const soldier = this.repo.findById(id);
    if (!soldier) throw new NotFoundException(`Shadow soldier ${id} not found`);
    return soldier;
  }

  findByRank(rank?: string): ShadowSoldier[] | Record<string, ShadowSoldier[]> {
    const all = this.repo.findAll();
    if (rank) {
      return all.filter((s) => s.rank === rank);
    }
    return all.reduce<Record<string, ShadowSoldier[]>>((groups, soldier) => {
      groups[soldier.rank] = [...(groups[soldier.rank] ?? []), soldier];
      return groups;
    }, {});
  }

  create(dto: CreateSoldierDto): ShadowSoldier {
    const soldier: ShadowSoldier = {
      id: crypto.randomUUID(),
      name: dto.name,
      rank: dto.rank,
      originalMonster: dto.originalMonster,
      level: dto.level,
      attack: dto.attack,
      defense: dto.defense,
      speed: dto.speed,
      extractedFrom: dto.extractedFrom,
      createdAt: new Date().toISOString(),
    };
    return this.repo.create(soldier);
  }

  extract(dto: ExtractSoldierDto): ShadowSoldier {
    const existing = this.repo.findByName(dto.name);
    if (existing) {
      throw new ConflictException(
        `Shadow soldier "${dto.name}" already exists`,
      );
    }
    const stats = RANK_STATS[dto.rank] ?? RANK_STATS['Normal'];
    const soldier: ShadowSoldier = {
      id: crypto.randomUUID(),
      name: dto.name,
      rank: dto.rank,
      originalMonster: dto.originalMonster,
      level: stats.level,
      attack: stats.attack,
      defense: stats.defense,
      speed: stats.speed,
      extractedFrom: dto.gateId,
      createdAt: new Date().toISOString(),
    };
    return this.repo.create(soldier);
  }

  update(id: string, dto: UpdateSoldierDto): ShadowSoldier {
    this.findById(id);
    const updated = this.repo.update(id, dto);
    if (!updated) throw new NotFoundException(`Shadow soldier ${id} not found`);
    return updated;
  }

  delete(id: string): void {
    this.findById(id);
    this.repo.delete(id);
  }
}
