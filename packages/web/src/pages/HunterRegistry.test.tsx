import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { HunterRegistry } from './HunterRegistry';
import { huntersApi } from '../services/api';

vi.mock('../services/api', () => ({
  huntersApi: { getAll: vi.fn() },
}));

const mockHunters = [
  {
    id: '1',
    name: 'Sung Jin-Woo',
    rank: 'National' as const,
    hunterClass: 'Necromancer',
    level: 150,
    guild: 'Ahjin Guild',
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
    rank: 'S' as const,
    hunterClass: 'Fighter',
    level: 120,
    guild: undefined,
    attack: 800,
    defense: 700,
    agility: 900,
    intelligence: 500,
    sense: 600,
    mana: 3000,
    maxMana: 3000,
    isAwakened: false,
  },
  {
    id: '3',
    name: 'Baek Yoonho',
    rank: 'A' as const,
    hunterClass: 'Tank',
    level: 95,
    guild: 'White Tiger Guild',
    attack: 600,
    defense: 800,
    agility: 400,
    intelligence: 300,
    sense: 350,
    mana: 2000,
    maxMana: 2000,
    isAwakened: false,
  },
];

const renderPage = () =>
  render(
    <MemoryRouter>
      <HunterRegistry />
    </MemoryRouter>,
  );

describe('HunterRegistry', () => {
  beforeEach(() => {
    vi.mocked(huntersApi.getAll).mockResolvedValue({ data: mockHunters } as any);
  });

  it('renders page title', async () => {
    renderPage();
    await waitFor(() => expect(screen.getByText('Hunter Registry')).toBeInTheDocument());
  });

  it('renders hunter rows in table', async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText('Sung Jin-Woo')).toBeInTheDocument();
      expect(screen.getByText('Cha Hae-In')).toBeInTheDocument();
      expect(screen.getByText('Baek Yoonho')).toBeInTheDocument();
    });
  });

  it('shows hunter count', async () => {
    renderPage();
    await waitFor(() => expect(screen.getByText('3 hunters found')).toBeInTheDocument());
  });

  it('shows skeleton while loading', () => {
    vi.mocked(huntersApi.getAll).mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(screen.queryByText('Sung Jin-Woo')).not.toBeInTheDocument();
  });

  it('shows error on API failure', async () => {
    vi.mocked(huntersApi.getAll).mockRejectedValue(new Error('fail'));
    renderPage();
    await waitFor(() =>
      expect(screen.getByText(/Failed to load hunters/i)).toBeInTheDocument(),
    );
  });

  it('filters by name search', async () => {
    renderPage();
    await waitFor(() => expect(screen.getByText('Sung Jin-Woo')).toBeInTheDocument());

    const search = screen.getByPlaceholderText('Search hunters...');
    await userEvent.type(search, 'Cha');

    expect(screen.queryByText('Sung Jin-Woo')).not.toBeInTheDocument();
    expect(screen.getByText('Cha Hae-In')).toBeInTheDocument();
  });

  it('filters by rank', async () => {
    renderPage();
    await waitFor(() => expect(screen.getByText('Sung Jin-Woo')).toBeInTheDocument());

    // Two selects exist: rank (index 0) and class (index 1)
    const selects = screen.getAllByRole('combobox');
    await userEvent.selectOptions(selects[0], 'S');

    await waitFor(() => {
      expect(screen.queryByText('Sung Jin-Woo')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Cha Hae-In')).toBeInTheDocument();
  });

  it('sort by name header click (ascending on second click)', async () => {
    renderPage();
    await waitFor(() => expect(screen.getByText('Sung Jin-Woo')).toBeInTheDocument());

    const nameHeader = screen.getByText(/^Name/);
    // First click: sort by name desc
    await userEvent.click(nameHeader);
    // Second click: sort by name asc → Baek Yoonho first
    await userEvent.click(nameHeader);

    await waitFor(() => {
      const rows = screen.getAllByRole('row').slice(1);
      expect(rows[0]).toHaveTextContent('Baek Yoonho');
    });
  });

  it('clicking a row opens detail modal', async () => {
    renderPage();
    await waitFor(() => expect(screen.getByText('Sung Jin-Woo')).toBeInTheDocument());

    await userEvent.click(screen.getAllByRole('row')[1]); // first data row

    // Modal should appear with hunter details
    await waitFor(() => {
      const modal = document.querySelector('.modal');
      expect(modal).toBeInTheDocument();
    });
  });

  it('shows "No hunters match" when search has no results', async () => {
    renderPage();
    await waitFor(() => expect(screen.getByText('Sung Jin-Woo')).toBeInTheDocument());

    const search = screen.getByPlaceholderText('Search hunters...');
    await userEvent.type(search, 'ZZZNONEXISTENT');

    expect(screen.getByText('No hunters match your filters')).toBeInTheDocument();
  });

  it('shows Awakened badge for awakened hunters', async () => {
    renderPage();
    await waitFor(() => {
      const badges = screen.getAllByText('✦');
      expect(badges.length).toBeGreaterThan(0);
    });
  });

  it('shows "—" for hunters without a guild', async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText('—')).toBeInTheDocument();
    });
  });
});
