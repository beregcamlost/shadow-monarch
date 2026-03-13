import { InMemoryGatesRepository } from './gates.repository';
import { Gate } from './gate.entity';

const makeGate = (overrides?: Partial<Gate>): Gate => ({
  id: 'gate-1',
  name: 'Seoul Double Dungeon',
  rank: 'S',
  type: 'Normal',
  status: 'Active',
  location: 'Seoul, South Korea',
  assignedHunterIds: [],
  estimatedMonsters: 1000,
  createdAt: new Date().toISOString(),
  ...overrides,
});

describe('InMemoryGatesRepository', () => {
  let repo: InMemoryGatesRepository;

  beforeEach(() => {
    repo = new InMemoryGatesRepository();
  });

  it('findAll returns empty initially', () => {
    expect(repo.findAll()).toEqual([]);
  });

  it('create stores and returns gate', () => {
    const gate = makeGate();
    const result = repo.create(gate);
    expect(result).toEqual(gate);
  });

  it('findById returns gate when it exists', () => {
    const gate = repo.create(makeGate({ id: 'g1' }));
    expect(repo.findById('g1')).toEqual(gate);
  });

  it('findById returns undefined for missing id', () => {
    expect(repo.findById('missing')).toBeUndefined();
  });

  it('update merges fields', () => {
    repo.create(makeGate({ id: 'g1' }));
    const updated = repo.update('g1', { status: 'Cleared' });
    expect(updated?.status).toBe('Cleared');
    expect(updated?.name).toBe('Seoul Double Dungeon');
  });

  it('update returns undefined for missing id', () => {
    expect(repo.update('missing', { status: 'Cleared' })).toBeUndefined();
  });

  it('delete removes and returns true', () => {
    repo.create(makeGate({ id: 'g1' }));
    expect(repo.delete('g1')).toBe(true);
    expect(repo.findById('g1')).toBeUndefined();
  });

  it('delete returns false for missing id', () => {
    expect(repo.delete('missing')).toBe(false);
  });

  it('findAll returns multiple gates', () => {
    repo.create(makeGate({ id: 'g1', status: 'Active' }));
    repo.create(makeGate({ id: 'g2', status: 'Cleared', type: 'Dungeon Break' }));
    expect(repo.findAll()).toHaveLength(2);
  });
});
