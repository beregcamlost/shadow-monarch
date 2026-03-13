import { ShadowSoldier } from './shadow-soldier.entity';

export interface IShadowArmyRepository {
  findAll(): ShadowSoldier[];
  findById(id: string): ShadowSoldier | undefined;
  findByName(name: string): ShadowSoldier | undefined;
  create(soldier: ShadowSoldier): ShadowSoldier;
  update(id: string, data: Partial<ShadowSoldier>): ShadowSoldier | undefined;
  delete(id: string): boolean;
}

export class InMemoryShadowArmyRepository implements IShadowArmyRepository {
  private readonly store = new Map<string, ShadowSoldier>();

  findAll(): ShadowSoldier[] {
    return Array.from(this.store.values());
  }

  findById(id: string): ShadowSoldier | undefined {
    return this.store.get(id);
  }

  findByName(name: string): ShadowSoldier | undefined {
    const lower = name.toLowerCase();
    for (const soldier of this.store.values()) {
      if (soldier.name.toLowerCase() === lower) return soldier;
    }
    return undefined;
  }

  create(soldier: ShadowSoldier): ShadowSoldier {
    this.store.set(soldier.id, soldier);
    return soldier;
  }

  update(id: string, data: Partial<ShadowSoldier>): ShadowSoldier | undefined {
    const existing = this.store.get(id);
    if (!existing) return undefined;
    const updated: ShadowSoldier = { ...existing, ...data };
    this.store.set(id, updated);
    return updated;
  }

  delete(id: string): boolean {
    return this.store.delete(id);
  }
}
