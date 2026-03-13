import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import GuildHall from './GuildHall';
import { guildsApi } from '../services/api';

vi.mock('../services/api', () => ({
  guildsApi: {
    getAll: vi.fn(),
    getLeaderboard: vi.fn(),
    getMembers: vi.fn(),
  },
}));

const mockGuilds = [
  { id: 'g1', name: 'Ahjin Guild', rank: 'S' as const, memberCount: 50, leader: 'Sung Jin-Woo' },
  { id: 'g2', name: 'White Tiger Guild', rank: 'A' as const, memberCount: 30, leader: 'Baek Yoonho' },
];

const mockMembers = [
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
  {
    id: 'h2',
    name: 'Yoo Jin-Ho',
    rank: 'D' as const,
    hunterClass: 'Supporter',
    level: 20,
    attack: 100,
    defense: 90,
    agility: 80,
    intelligence: 70,
    sense: 60,
    mana: 500,
    maxMana: 500,
    isAwakened: false,
  },
];

const renderPage = () =>
  render(
    <MemoryRouter>
      <GuildHall />
    </MemoryRouter>,
  );

describe('GuildHall', () => {
  beforeEach(() => {
    vi.mocked(guildsApi.getAll).mockResolvedValue({ data: mockGuilds } as any);
    vi.mocked(guildsApi.getLeaderboard).mockResolvedValue({ data: mockGuilds } as any);
    vi.mocked(guildsApi.getMembers).mockResolvedValue({ data: mockMembers } as any);
  });

  it('renders page heading', async () => {
    renderPage();
    await waitFor(() => expect(screen.getByText(/Guild Hall/)).toBeInTheDocument());
  });

  it('renders guild cards', async () => {
    renderPage();
    await waitFor(() => {
      // Name appears in both card and leaderboard
      expect(screen.getAllByText('Ahjin Guild').length).toBeGreaterThan(0);
      expect(screen.getAllByText('White Tiger Guild').length).toBeGreaterThan(0);
    });
  });

  it('renders guild leader name', async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText(/Leader: Sung Jin-Woo/)).toBeInTheDocument();
    });
  });

  it('renders leaderboard section', async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText(/Guild Leaderboard/)).toBeInTheDocument();
    });
  });

  it('shows skeleton loaders while loading', () => {
    vi.mocked(guildsApi.getAll).mockReturnValue(new Promise(() => {}));
    vi.mocked(guildsApi.getLeaderboard).mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(screen.queryByText('Ahjin Guild')).not.toBeInTheDocument();
  });

  it('clicking a guild card opens member modal', async () => {
    renderPage();
    // Wait for data to load, then click the first guild card (role=button)
    await waitFor(() => expect(screen.getAllByRole('button').length).toBeGreaterThan(0));
    const cards = document.querySelectorAll('[role="button"]');
    await userEvent.click(cards[0]);

    await waitFor(() => {
      expect(guildsApi.getMembers).toHaveBeenCalled();
    });
    await waitFor(() => {
      expect(screen.getByText('Yoo Jin-Ho')).toBeInTheDocument();
    });
  });

  it('highlights the guild leader in roster', async () => {
    renderPage();
    await waitFor(() => expect(document.querySelectorAll('[role="button"]').length).toBeGreaterThan(0));
    await userEvent.click(document.querySelectorAll('[role="button"]')[0]);

    await waitFor(() => {
      expect(screen.getByText('★ Leader')).toBeInTheDocument();
    });
  });

  it('modal closes when clicking X button', async () => {
    renderPage();
    await waitFor(() => expect(document.querySelectorAll('[role="button"]').length).toBeGreaterThan(0));
    await userEvent.click(document.querySelectorAll('[role="button"]')[0]);

    await waitFor(() => expect(screen.getByText('Yoo Jin-Ho')).toBeInTheDocument());

    const closeBtn = screen.getByRole('button', { name: /close/i });
    await userEvent.click(closeBtn);

    await waitFor(() => {
      expect(screen.queryByText('Yoo Jin-Ho')).not.toBeInTheDocument();
    });
  });

  it('shows "No members found" when empty roster', async () => {
    vi.mocked(guildsApi.getMembers).mockResolvedValue({ data: [] } as any);
    renderPage();
    await waitFor(() => expect(document.querySelectorAll('[role="button"]').length).toBeGreaterThan(0));
    await userEvent.click(document.querySelectorAll('[role="button"]')[0]);

    await waitFor(() => {
      expect(screen.getByText('No members found')).toBeInTheDocument();
    });
  });
});
