import { InMemoryHuntersRepository } from './hunters.repository';
import { CreateHunterDto } from './dto/create-hunter.dto';

const makeDto = (overrides?: Partial<CreateHunterDto>): CreateHunterDto => ({
  name: 'Sung Jinwoo',
  rank: 'S',
  class: 'Fighter',
  level: 100,
  hp: 99999,
  mp: 99999,
  attack: 99999,
  defense: 99999,
  agility: 99999,
  intelligence: 9999,
  sense: 9999,
  isAwakened: true,
  ...overrides,
});

describe('InMemoryHuntersRepository', () => {
  let repo: InMemoryHuntersRepository;

  beforeEach(() => {
    repo = new InMemoryHuntersRepository();
  });

  it('findAll returns empty initially', () => {
    expect(repo.findAll()).toEqual([]);
  });

  it('create stores and returns hunter with id and createdAt', () => {
    const hunter = repo.create(makeDto());
    expect(hunter.id).toBeDefined();
    expect(hunter.name).toBe('Sung Jinwoo');
    expect(hunter.createdAt).toBeDefined();
  });

  it('create generates unique IDs', () => {
    const h1 = repo.create(makeDto({ name: 'A' }));
    const h2 = repo.create(makeDto({ name: 'B' }));
    expect(h1.id).not.toBe(h2.id);
  });

  it('findAll returns all created hunters', () => {
    repo.create(makeDto({ name: 'A' }));
    repo.create(makeDto({ name: 'B' }));
    expect(repo.findAll()).toHaveLength(2);
  });

  it('findById returns hunter when it exists', () => {
    const h = repo.create(makeDto());
    expect(repo.findById(h.id)).toEqual(h);
  });

  it('findById returns undefined for missing id', () => {
    expect(repo.findById('no-such-id')).toBeUndefined();
  });

  it('update merges fields and returns updated hunter', () => {
    const h = repo.create(makeDto());
    const updated = repo.update(h.id, { level: 999 });
    expect(updated?.level).toBe(999);
    expect(updated?.name).toBe('Sung Jinwoo');
  });

  it('update returns undefined for missing id', () => {
    expect(repo.update('missing', { level: 1 })).toBeUndefined();
  });

  it('delete removes hunter and returns true', () => {
    const h = repo.create(makeDto());
    expect(repo.delete(h.id)).toBe(true);
    expect(repo.findById(h.id)).toBeUndefined();
  });

  it('delete returns false for missing id', () => {
    expect(repo.delete('missing')).toBe(false);
  });

  it('findByRank filters by rank', () => {
    repo.create(makeDto({ rank: 'S', name: 'A' }));
    repo.create(makeDto({ rank: 'A', name: 'B' }));
    repo.create(makeDto({ rank: 'S', name: 'C' }));
    const sRank = repo.findByRank('S');
    expect(sRank).toHaveLength(2);
    expect(sRank.every((h) => h.rank === 'S')).toBe(true);
  });

  it('findRankings sorts by level descending', () => {
    repo.create(makeDto({ level: 50, name: 'B' }));
    repo.create(makeDto({ level: 100, name: 'A' }));
    repo.create(makeDto({ level: 75, name: 'C' }));
    const rankings = repo.findRankings();
    expect(rankings[0].level).toBe(100);
    expect(rankings[1].level).toBe(75);
    expect(rankings[2].level).toBe(50);
  });
});
