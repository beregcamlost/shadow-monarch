import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Unwrap the { success, data, timestamp } response envelope
apiClient.interceptors.response.use((res) => {
  if (res.data && typeof res.data === 'object' && 'success' in res.data && 'data' in res.data) {
    res.data = res.data.data;
  }
  return res;
});

// ─── Domain Types ─────────────────────────────────────────────────────────────

export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'National';
export type ShadowRank = 'Normal' | 'Elite' | 'Knight' | 'Commander' | 'Grand Marshal';
export type GateStatus = 'Active' | 'Cleared' | 'Failed';
export type GateType = 'Normal' | 'Red' | 'Dungeon Break';

export interface Hunter {
  id: string;
  name: string;
  rank: Rank;
  class: string;
  level: number;
  hp: number;
  mp: number;
  guildId?: string;
  attack: number;
  defense: number;
  agility: number;
  intelligence: number;
  sense: number;
  isAwakened: boolean;
  createdAt: string;
}

export interface Gate {
  id: string;
  name: string;
  rank: Rank;
  location: string;
  type: GateType;
  status: GateStatus;
  estimatedMonsters: number;
  assignedHunterIds: string[];
  createdAt: string;
}

export interface Guild {
  id: string;
  name: string;
  masterId: string;
  totalGatesCleared: number;
  reputation: number;
  createdAt: string;
}

export interface ShadowSoldier {
  id: string;
  name: string;
  rank: ShadowRank;
  originalMonster: string;
  level: number;
  attack: number;
  defense: number;
  speed: number;
  extractedFrom: string;
  createdAt: string;
}

export interface DashboardStats {
  totalHunters: number;
  totalGates: number;
  activeGates: number;
  dungeonBreaks: number;
  totalGuilds: number;
  totalShadowSoldiers: number;
  topHunters: Hunter[];
  recentGates: Gate[];
  guildLeaderboard: Guild[];
}

// ─── API Functions ─────────────────────────────────────────────────────────────

export const dashboardApi = {
  getStats: () => apiClient.get<DashboardStats>('/dashboard/stats'),
};

export const huntersApi = {
  getAll: () => apiClient.get<Hunter[]>('/hunters'),
  getById: (id: string) => apiClient.get<Hunter>(`/hunters/${id}`),
  create: (data: Partial<Hunter>) => apiClient.post<Hunter>('/hunters', data),
  update: (id: string, data: Partial<Hunter>) =>
    apiClient.put<Hunter>(`/hunters/${id}`, data),
  delete: (id: string) => apiClient.delete(`/hunters/${id}`),
  getRankings: () => apiClient.get<Hunter[]>('/hunters/rankings'),
  getByRank: (rank: Rank) => apiClient.get<Hunter[]>(`/hunters/rank/${rank}`),
};

export const gatesApi = {
  getAll: () => apiClient.get<Gate[]>('/gates'),
  getById: (id: string) => apiClient.get<Gate>(`/gates/${id}`),
  create: (data: Partial<Gate>) => apiClient.post<Gate>('/gates', data),
  update: (id: string, data: Partial<Gate>) =>
    apiClient.put<Gate>(`/gates/${id}`, data),
  delete: (id: string) => apiClient.delete(`/gates/${id}`),
  getActive: () => apiClient.get<Gate[]>('/gates/active'),
  getBreaks: () => apiClient.get<Gate[]>('/gates/breaks'),
  assign: (gateId: string, hunterIds: string[]) =>
    apiClient.post(`/gates/${gateId}/assign`, { hunterIds }),
  clear: (id: string) => apiClient.post(`/gates/${id}/clear`),
};

export const guildsApi = {
  getAll: () => apiClient.get<Guild[]>('/guilds'),
  getById: (id: string) => apiClient.get<Guild>(`/guilds/${id}`),
  create: (data: Partial<Guild>) => apiClient.post<Guild>('/guilds', data),
  update: (id: string, data: Partial<Guild>) =>
    apiClient.put<Guild>(`/guilds/${id}`, data),
  delete: (id: string) => apiClient.delete(`/guilds/${id}`),
  getMembers: (id: string) => apiClient.get<Hunter[]>(`/guilds/${id}/members`),
  getLeaderboard: () => apiClient.get<Guild[]>('/guilds/leaderboard'),
};

export const shadowArmyApi = {
  getAll: () => apiClient.get<ShadowSoldier[]>('/shadow-army'),
  getById: (id: string) => apiClient.get<ShadowSoldier>(`/shadow-army/${id}`),
  create: (data: Partial<ShadowSoldier>) =>
    apiClient.post<ShadowSoldier>('/shadow-army', data),
  update: (id: string, data: Partial<ShadowSoldier>) =>
    apiClient.put<ShadowSoldier>(`/shadow-army/${id}`, data),
  delete: (id: string) => apiClient.delete(`/shadow-army/${id}`),
  getByRank: (rank: ShadowRank) =>
    apiClient.get<ShadowSoldier[]>(`/shadow-army/rank/${rank}`),
  extract: (hunterId: string) =>
    apiClient.post<ShadowSoldier>(`/shadow-army/extract/${hunterId}`),
};

export const seedApi = {
  seed: () => apiClient.post('/seed'),
};
