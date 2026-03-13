import { Guild } from './guild.entity';
import { CreateGuildDto } from './dto/create-guild.dto';
import { UpdateGuildDto } from './dto/update-guild.dto';

export interface IGuildsRepository {
  findAll(): Guild[];
  findById(id: string): Guild | undefined;
  create(dto: CreateGuildDto): Guild;
  update(id: string, dto: UpdateGuildDto): Guild | undefined;
  delete(id: string): boolean;
  findLeaderboard(): Guild[];
}

export class InMemoryGuildsRepository implements IGuildsRepository {
  private readonly store = new Map<string, Guild>();

  findAll(): Guild[] {
    return Array.from(this.store.values());
  }

  findById(id: string): Guild | undefined {
    return this.store.get(id);
  }

  create(dto: CreateGuildDto): Guild {
    const guild: Guild = {
      id: crypto.randomUUID(),
      ...dto,
      createdAt: new Date().toISOString(),
    };
    this.store.set(guild.id, guild);
    return guild;
  }

  update(id: string, dto: UpdateGuildDto): Guild | undefined {
    const existing = this.store.get(id);
    if (!existing) return undefined;
    const updated: Guild = { ...existing, ...dto };
    this.store.set(id, updated);
    return updated;
  }

  delete(id: string): boolean {
    return this.store.delete(id);
  }

  findLeaderboard(): Guild[] {
    return Array.from(this.store.values()).sort(
      (a, b) => b.totalGatesCleared - a.totalGatesCleared,
    );
  }
}
