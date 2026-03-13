import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Dashboard } from './Dashboard';
import { dashboardApi } from '../services/api';

vi.mock('../services/api', () => ({
  dashboardApi: { getStats: vi.fn() },
}));

vi.mock('../hooks/useCountUp', () => ({
  useCountUp: (target: number) => target,
}));

const mockStats = {
  totalHunters: 150,
  activeGates: 8,
  dungeonBreaks: 2,
  totalGuilds: 12,
  shadowSoldiers: 30,
  topHunters: [
    {
      id: '1',
      name: 'Sung Jin-Woo',
      rank: 'National',
      hunterClass: 'Necromancer',
      level: 150,
      attack: 1000,
      defense: 900,
      agility: 800,
      intelligence: 700,
      sense: 600,
      mana: 5000,
      maxMana: 5000,
      isAwakened: true,
    },
    {
      id: '2',
      name: 'Cha Hae-In',
      rank: 'S',
      hunterClass: 'Fighter',
      level: 120,
      attack: 800,
      defense: 700,
      agility: 900,
      intelligence: 500,
      sense: 600,
      mana: 3000,
      maxMana: 3000,
      isAwakened: false,
    },
  ],
  recentGates: [
    {
      id: 'g1',
      name: 'Jeju Island Gate',
      rank: 'S',
      location: 'Jeju Island',
      type: 'RED',
      status: 'ACTIVE',
      monsterCount: 50,
      assignedHunters: [],
    },
  ],
};

const renderDashboard = () =>
  render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>,
  );

describe('Dashboard', () => {
  beforeEach(() => {
    vi.mocked(dashboardApi.getStats).mockResolvedValue({ data: mockStats } as any);
  });

  it('renders the page heading', async () => {
    renderDashboard();
    await waitFor(() => expect(screen.getByText('◈ Shadow Monarch System')).toBeInTheDocument());
  });

  it('renders stat cards after data loads', async () => {
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByText('Total Hunters')).toBeInTheDocument();
      expect(screen.getByText('Active Gates')).toBeInTheDocument();
      expect(screen.getByText('Dungeon Breaks')).toBeInTheDocument();
      expect(screen.getByText('Total Guilds')).toBeInTheDocument();
      expect(screen.getByText('Shadow Soldiers')).toBeInTheDocument();
    });
  });

  it('renders top hunters in podium', async () => {
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByText('Sung Jin-Woo')).toBeInTheDocument();
      expect(screen.getByText('Cha Hae-In')).toBeInTheDocument();
    });
  });

  it('renders recent gates', async () => {
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByText('Jeju Island Gate')).toBeInTheDocument();
    });
  });

  it('shows threat gauge section', async () => {
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByText('Threat Level')).toBeInTheDocument();
    });
  });

  it('shows error message on API failure', async () => {
    vi.mocked(dashboardApi.getStats).mockRejectedValue(new Error('Server error'));
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByText(/Failed to load dashboard data/i)).toBeInTheDocument();
    });
  });

  it('shows skeleton loaders while loading', () => {
    vi.mocked(dashboardApi.getStats).mockReturnValue(new Promise(() => {}));
    renderDashboard();
    // No stat labels visible while loading
    expect(screen.queryByText('Total Hunters')).not.toBeInTheDocument();
  });

  it('shows "No hunters found" when topHunters is empty', async () => {
    vi.mocked(dashboardApi.getStats).mockResolvedValue({
      data: { ...mockStats, topHunters: [] },
    } as any);
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByText('No hunters found')).toBeInTheDocument();
    });
  });

  it('shows "No recent gates" when recentGates is empty', async () => {
    vi.mocked(dashboardApi.getStats).mockResolvedValue({
      data: { ...mockStats, recentGates: [] },
    } as any);
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByText('No recent gates')).toBeInTheDocument();
    });
  });

  it('calls dashboardApi.getStats on mount', async () => {
    renderDashboard();
    await waitFor(() => expect(dashboardApi.getStats).toHaveBeenCalledTimes(1));
  });
});
