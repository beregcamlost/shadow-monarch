import { InMemoryShadowArmyRepository } from './shadow-army.repository';
import { ShadowSoldier } from './shadow-soldier.entity';

const makeSoldier = (overrides?: Partial<ShadowSoldier>): ShadowSoldier => ({
  id: 'soldier-1',
  name: 'Igris',
  rank: 'Grand Marshal',
  originalMonster: 'Red Knight',
  level: 100,
  attack: 15000,
  defense: 12000,
  speed: 8000,
  createdAt: new Date().toISOString(),
  ...overrides,
});

describe('InMemoryShadowArmyRepository', () => {
  let repo: InMemoryShadowArmyRepository;

  beforeEach(() => {
    repo = new InMemoryShadowArmyRepository();
  });

  it('findAll returns empty initially', () => {
    expect(repo.findAll()).toEqual([]);
  });

  it('create stores and returns soldier', () => {
    const s = makeSoldier();
    expect(repo.create(s)).toEqual(s);
    expect(repo.findAll()).toHaveLength(1);
  });

  it('findById returns soldier when it exists', () => {
    const s = repo.create(makeSoldier({ id: 's1' }));
    expect(repo.findById('s1')).toEqual(s);
  });

  it('findById returns undefined for missing id', () => {
    expect(repo.findById('missing')).toBeUndefined();
  });

  it('findByName is case-insensitive', () => {
    repo.create(makeSoldier({ name: 'Igris' }));
    expect(repo.findByName('IGRIS')).toBeDefined();
    expect(repo.findByName('igris')).toBeDefined();
    expect(repo.findByName('beru')).toBeUndefined();
  });

  it('update merges fields', () => {
    repo.create(makeSoldier({ id: 's1' }));
    const updated = repo.update('s1', { level: 200 });
    expect(updated?.level).toBe(200);
    expect(updated?.name).toBe('Igris');
  });

  it('update returns undefined for missing id', () => {
    expect(repo.update('missing', {})).toBeUndefined();
  });

  it('delete removes and returns true', () => {
    repo.create(makeSoldier({ id: 's1' }));
    expect(repo.delete('s1')).toBe(true);
    expect(repo.findById('s1')).toBeUndefined();
  });

  it('delete returns false for missing id', () => {
    expect(repo.delete('missing')).toBe(false);
  });
});
