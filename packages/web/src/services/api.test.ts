import axios from 'axios';
import {
  dashboardApi,
  huntersApi,
  gatesApi,
  guildsApi,
  shadowArmyApi,
  seedApi,
} from './api';

vi.mock('axios', () => {
  const mockGet = vi.fn().mockResolvedValue({ data: {} });
  const mockPost = vi.fn().mockResolvedValue({ data: {} });
  const mockPut = vi.fn().mockResolvedValue({ data: {} });
  const mockDelete = vi.fn().mockResolvedValue({ data: {} });

  const mockCreate = vi.fn().mockReturnValue({
    get: mockGet,
    post: mockPost,
    put: mockPut,
    delete: mockDelete,
  });

  return {
    default: { create: mockCreate },
    create: mockCreate,
  };
});

// Get the mocked axios instance
const mockAxios = axios.create();

describe('API Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('dashboardApi', () => {
    it('getStats calls GET /dashboard/stats', async () => {
      await dashboardApi.getStats();
      expect(mockAxios.get).toHaveBeenCalledWith('/dashboard/stats');
    });
  });

  describe('huntersApi', () => {
    it('getAll calls GET /hunters', async () => {
      await huntersApi.getAll();
      expect(mockAxios.get).toHaveBeenCalledWith('/hunters');
    });

    it('getById calls GET /hunters/:id', async () => {
      await huntersApi.getById('123');
      expect(mockAxios.get).toHaveBeenCalledWith('/hunters/123');
    });

    it('create calls POST /hunters', async () => {
      await huntersApi.create({ name: 'Test' });
      expect(mockAxios.post).toHaveBeenCalledWith('/hunters', { name: 'Test' });
    });

    it('update calls PUT /hunters/:id', async () => {
      await huntersApi.update('123', { level: 50 });
      expect(mockAxios.put).toHaveBeenCalledWith('/hunters/123', { level: 50 });
    });

    it('delete calls DELETE /hunters/:id', async () => {
      await huntersApi.delete('123');
      expect(mockAxios.delete).toHaveBeenCalledWith('/hunters/123');
    });

    it('getRankings calls GET /hunters/rankings', async () => {
      await huntersApi.getRankings();
      expect(mockAxios.get).toHaveBeenCalledWith('/hunters/rankings');
    });

    it('getByRank calls GET /hunters/rank/:rank', async () => {
      await huntersApi.getByRank('S');
      expect(mockAxios.get).toHaveBeenCalledWith('/hunters/rank/S');
    });
  });

  describe('gatesApi', () => {
    it('getAll calls GET /gates', async () => {
      await gatesApi.getAll();
      expect(mockAxios.get).toHaveBeenCalledWith('/gates');
    });

    it('getById calls GET /gates/:id', async () => {
      await gatesApi.getById('g1');
      expect(mockAxios.get).toHaveBeenCalledWith('/gates/g1');
    });

    it('getActive calls GET /gates/active', async () => {
      await gatesApi.getActive();
      expect(mockAxios.get).toHaveBeenCalledWith('/gates/active');
    });

    it('getBreaks calls GET /gates/breaks', async () => {
      await gatesApi.getBreaks();
      expect(mockAxios.get).toHaveBeenCalledWith('/gates/breaks');
    });

    it('assign calls POST /gates/:id/assign', async () => {
      await gatesApi.assign('g1', ['h1', 'h2']);
      expect(mockAxios.post).toHaveBeenCalledWith('/gates/g1/assign', { hunterIds: ['h1', 'h2'] });
    });

    it('clear calls POST /gates/:id/clear', async () => {
      await gatesApi.clear('g1');
      expect(mockAxios.post).toHaveBeenCalledWith('/gates/g1/clear');
    });
  });

  describe('guildsApi', () => {
    it('getAll calls GET /guilds', async () => {
      await guildsApi.getAll();
      expect(mockAxios.get).toHaveBeenCalledWith('/guilds');
    });

    it('getMembers calls GET /guilds/:id/members', async () => {
      await guildsApi.getMembers('guild1');
      expect(mockAxios.get).toHaveBeenCalledWith('/guilds/guild1/members');
    });

    it('getLeaderboard calls GET /guilds/leaderboard', async () => {
      await guildsApi.getLeaderboard();
      expect(mockAxios.get).toHaveBeenCalledWith('/guilds/leaderboard');
    });
  });

  describe('shadowArmyApi', () => {
    it('getAll calls GET /shadow-army', async () => {
      await shadowArmyApi.getAll();
      expect(mockAxios.get).toHaveBeenCalledWith('/shadow-army');
    });

    it('extract calls POST /shadow-army/extract/:hunterId', async () => {
      await shadowArmyApi.extract('h1');
      expect(mockAxios.post).toHaveBeenCalledWith('/shadow-army/extract/h1');
    });

    it('getByRank calls GET /shadow-army/rank/:rank', async () => {
      await shadowArmyApi.getByRank('S');
      expect(mockAxios.get).toHaveBeenCalledWith('/shadow-army/rank/S');
    });
  });

  describe('seedApi', () => {
    it('seed calls POST /seed', async () => {
      await seedApi.seed();
      expect(mockAxios.post).toHaveBeenCalledWith('/seed');
    });
  });
});
