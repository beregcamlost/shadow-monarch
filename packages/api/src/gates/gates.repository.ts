import { Gate } from './gate.entity';

export interface IGatesRepository {
  findAll(): Gate[];
  findById(id: string): Gate | undefined;
  create(gate: Gate): Gate;
  update(id: string, data: Partial<Gate>): Gate | undefined;
  delete(id: string): boolean;
}

export class InMemoryGatesRepository implements IGatesRepository {
  private readonly store = new Map<string, Gate>();

  findAll(): Gate[] {
    return Array.from(this.store.values());
  }

  findById(id: string): Gate | undefined {
    return this.store.get(id);
  }

  create(gate: Gate): Gate {
    this.store.set(gate.id, gate);
    return gate;
  }

  update(id: string, data: Partial<Gate>): Gate | undefined {
    const existing = this.store.get(id);
    if (!existing) return undefined;
    const updated: Gate = { ...existing, ...data };
    this.store.set(id, updated);
    return updated;
  }

  delete(id: string): boolean {
    return this.store.delete(id);
  }
}
