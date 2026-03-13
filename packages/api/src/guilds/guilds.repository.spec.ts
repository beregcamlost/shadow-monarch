import { InMemoryGuildsRepository } from './guilds.repository';
import { CreateGuildDto } from './dto/create-guild.dto';

const makeDto = (overrides?: Partial<CreateGuildDto>): CreateGuildDto => ({
  name: 'Ahjin Guild',
  masterId: 'hunter-1',
  totalGatesCleared: 150,
  reputation: 9999,
  ...overrides,
});

describe('InMemoryGuildsRepository', () => {
  let repo: InMemoryGuildsRepository;

  beforeEach(() => {
    repo = new InMemoryGuildsRepository();
  });

  it('findAll returns empty initially', () => {
    expect(repo.findAll()).toEqual([]);
  });

  it('create stores guild with id and createdAt', () => {
    const guild = repo.create(makeDto());
    expect(guild.id).toBeDefined();
    expect(guild.name).toBe('Ahjin Guild');
    expect(guild.createdAt).toBeDefined();
  });

  it('findById returns guild when it exists', () => {
    const g = repo.create(makeDto());
    expect(repo.findById(g.id)).toEqual(g);
  });

  it('findById returns undefined for missing id', () => {
    expect(repo.findById('missing')).toBeUndefined();
  });

  it('update merges fields', () => {
    const g = repo.create(makeDto());
    const updated = repo.update(g.id, { totalGatesCleared: 999 });
    expect(updated?.totalGatesCleared).toBe(999);
    expect(updated?.name).toBe('Ahjin Guild');
  });

  it('update returns undefined for missing id', () => {
    expect(repo.update('missing', {})).toBeUndefined();
  });

  it('delete removes and returns true', () => {
    const g = repo.create(makeDto());
    expect(repo.delete(g.id)).toBe(true);
    expect(repo.findById(g.id)).toBeUndefined();
  });

  it('delete returns false for missing id', () => {
    expect(repo.delete('missing')).toBe(false);
  });

  it('findLeaderboard sorts by totalGatesCleared descending', () => {
    repo.create(makeDto({ name: 'B', totalGatesCleared: 50 }));
    repo.create(makeDto({ name: 'A', totalGatesCleared: 320 }));
    repo.create(makeDto({ name: 'C', totalGatesCleared: 10 }));
    const board = repo.findLeaderboard();
    expect(board[0].totalGatesCleared).toBe(320);
    expect(board[1].totalGatesCleared).toBe(50);
    expect(board[2].totalGatesCleared).toBe(10);
  });
});
