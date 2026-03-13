import { Hunter } from './hunter.entity';
import { CreateHunterDto } from './dto/create-hunter.dto';
import { UpdateHunterDto } from './dto/update-hunter.dto';

export interface IHuntersRepository {
  findAll(): Hunter[];
  findById(id: string): Hunter | undefined;
  create(dto: CreateHunterDto): Hunter;
  update(id: string, dto: UpdateHunterDto): Hunter | undefined;
  delete(id: string): boolean;
  findByRank(rank: string): Hunter[];
  findRankings(): Hunter[];
}

export class InMemoryHuntersRepository implements IHuntersRepository {
  private readonly store = new Map<string, Hunter>();

  findAll(): Hunter[] {
    return Array.from(this.store.values());
  }

  findById(id: string): Hunter | undefined {
    return this.store.get(id);
  }

  create(dto: CreateHunterDto): Hunter {
    const hunter: Hunter = {
      id: crypto.randomUUID(),
      ...dto,
      createdAt: new Date().toISOString(),
    };
    this.store.set(hunter.id, hunter);
    return hunter;
  }

  update(id: string, dto: UpdateHunterDto): Hunter | undefined {
    const existing = this.store.get(id);
    if (!existing) return undefined;
    const updated: Hunter = { ...existing, ...dto };
    this.store.set(id, updated);
    return updated;
  }

  delete(id: string): boolean {
    return this.store.delete(id);
  }

  findByRank(rank: string): Hunter[] {
    return Array.from(this.store.values()).filter((h) => h.rank === rank);
  }

  findRankings(): Hunter[] {
    return Array.from(this.store.values()).sort((a, b) => b.level - a.level);
  }
}
