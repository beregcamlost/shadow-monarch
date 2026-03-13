import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { GateMonitor } from './GateMonitor';
import { gatesApi, huntersApi } from '../services/api';

vi.mock('../services/api', () => ({
  gatesApi: {
    getAll: vi.fn(),
    clear: vi.fn(),
    assign: vi.fn(),
  },
  huntersApi: { getAll: vi.fn() },
}));

const mockGates = [
  {
    id: 'g1',
    name: 'Seoul Gate A',
    rank: 'A' as const,
    location: 'Seoul',
    type: 'NORMAL' as const,
    status: 'ACTIVE' as const,
    monsterCount: 30,
    assignedHunters: [],
  },
  {
    id: 'g2',
    name: 'Jeju Red Gate',
    rank: 'S' as const,
    location: 'Jeju',
    type: 'RED' as const,
    status: 'ACTIVE' as const,
    monsterCount: 80,
    assignedHunters: [],
  },
  {
    id: 'g3',
    name: 'Busan Break',
    rank: 'B' as const,
    location: 'Busan',
    type: 'DUNGEON_BREAK' as const,
    status: 'BREAK' as const,
    monsterCount: 15,
    assignedHunters: [],
  },
];

const mockHunters = [
  {
    id: 'h1',
    name: 'Sung Jin-Woo',
    rank: 'National' as const,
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
];

const renderPage = () =>
  render(
    <MemoryRouter>
      <GateMonitor />
    </MemoryRouter>,
  );

describe('GateMonitor', () => {
  beforeEach(() => {
    vi.mocked(gatesApi.getAll).mockResolvedValue({ data: mockGates } as any);
    vi.mocked(huntersApi.getAll).mockResolvedValue({ data: mockHunters } as any);
  });

  it('renders page title', async () => {
    renderPage();
    await waitFor(() => expect(screen.getByText('Gate Monitor')).toBeInTheDocument());
  });

  it('renders gate cards', async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText('Seoul Gate A')).toBeInTheDocument();
      expect(screen.getByText('Jeju Red Gate')).toBeInTheDocument();
      expect(screen.getByText('Busan Break')).toBeInTheDocument();
    });
  });

  it('shows dungeon break indicator', async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText('⚠ BREAK')).toBeInTheDocument();
    });
  });

  it('shows active gate count in subtitle', async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText(/2 active/)).toBeInTheDocument();
    });
  });

  it('shows dungeon breaks count', async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText(/1 breaks/)).toBeInTheDocument();
    });
  });

  it('clicking a gate shows detail panel', async () => {
    renderPage();
    await waitFor(() => expect(screen.getByText('Seoul Gate A')).toBeInTheDocument());

    await userEvent.click(screen.getByText('Seoul Gate A'));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /clear gate/i })).toBeInTheDocument();
    });
  });

  it('clear gate button calls gatesApi.clear', async () => {
    vi.mocked(gatesApi.clear).mockResolvedValue({ data: {} } as any);
    vi.mocked(gatesApi.getAll).mockResolvedValue({ data: mockGates } as any);

    renderPage();
    await waitFor(() => expect(screen.getByText('Seoul Gate A')).toBeInTheDocument());
    await userEvent.click(screen.getByText('Seoul Gate A'));

    await waitFor(() =>
      expect(screen.getByRole('button', { name: /clear gate/i })).toBeInTheDocument(),
    );
    await userEvent.click(screen.getByRole('button', { name: /clear gate/i }));

    await waitFor(() => expect(gatesApi.clear).toHaveBeenCalledWith('g1'));
  });

  it('shows "No gates found" when empty', async () => {
    vi.mocked(gatesApi.getAll).mockResolvedValue({ data: [] } as any);
    renderPage();
    await waitFor(() => expect(screen.getByText('No gates found')).toBeInTheDocument());
  });

  it('shows error message on failure', async () => {
    vi.mocked(gatesApi.getAll).mockRejectedValue(new Error('Network fail'));
    renderPage();
    await waitFor(() =>
      expect(screen.getByText(/Failed to load gates/i)).toBeInTheDocument(),
    );
  });

  it('shows assign hunters button in detail panel', async () => {
    renderPage();
    await waitFor(() => expect(screen.getByText('Seoul Gate A')).toBeInTheDocument());
    await userEvent.click(screen.getByText('Seoul Gate A'));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /assign hunters/i })).toBeInTheDocument(),
    );
  });
});
