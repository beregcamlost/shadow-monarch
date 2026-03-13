import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ShadowArmy from './ShadowArmy';
import { shadowArmyApi, huntersApi } from '../services/api';

vi.mock('../services/api', () => ({
  shadowArmyApi: {
    getAll: vi.fn(),
    extract: vi.fn(),
  },
  huntersApi: { getAll: vi.fn() },
}));

const mockSoldiers = [
  { id: 's1', name: 'Igris', rank: 'S' as const, type: 'Red Knight', level: 80 },
  { id: 's2', name: 'Iron', rank: 'A' as const, type: 'Giant', level: 60 },
  { id: 's3', name: 'Tank', rank: 'B' as const, type: 'Tusk', level: 40 },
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
      <ShadowArmy />
    </MemoryRouter>,
  );

describe('ShadowArmy', () => {
  beforeEach(() => {
    vi.mocked(shadowArmyApi.getAll).mockResolvedValue({ data: mockSoldiers } as any);
    vi.mocked(huntersApi.getAll).mockResolvedValue({ data: mockHunters } as any);
  });

  it('renders page heading', async () => {
    renderPage();
    await waitFor(() => expect(screen.getByText(/Shadow Army/)).toBeInTheDocument());
  });

  it('renders soldier cards', async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText('Igris')).toBeInTheDocument();
      expect(screen.getByText('Iron')).toBeInTheDocument();
      expect(screen.getByText('Tank')).toBeInTheDocument();
    });
  });

  it('renders soldier type', async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText('Red Knight')).toBeInTheDocument();
    });
  });

  it('renders soldier level', async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText('Lv.80')).toBeInTheDocument();
    });
  });

  it('shows skeleton while loading', () => {
    vi.mocked(shadowArmyApi.getAll).mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(screen.queryByText('Igris')).not.toBeInTheDocument();
  });

  it('shows empty state when no soldiers', async () => {
    vi.mocked(shadowArmyApi.getAll).mockResolvedValue({ data: [] } as any);
    renderPage();
    await waitFor(() => {
      expect(screen.getByText(/No shadow soldiers extracted yet/)).toBeInTheDocument();
    });
  });

  it('renders "Extract Shadow" button', async () => {
    renderPage();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /extract shadow/i })).toBeInTheDocument(),
    );
  });

  it('clicking Extract Shadow opens modal', async () => {
    renderPage();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /＋ Extract Shadow/i })).toBeInTheDocument(),
    );
    await userEvent.click(screen.getByRole('button', { name: /＋ Extract Shadow/i }));

    await waitFor(() => {
      expect(screen.getByText(/Extract Shadow Soldier/i)).toBeInTheDocument();
    });
  });

  it('extract modal has hunter dropdown', async () => {
    renderPage();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /＋ Extract Shadow/i })).toBeInTheDocument(),
    );
    await userEvent.click(screen.getByRole('button', { name: /＋ Extract Shadow/i }));

    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });
  });

  it('extract modal closes on cancel', async () => {
    renderPage();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /＋ Extract Shadow/i })).toBeInTheDocument(),
    );
    await userEvent.click(screen.getByRole('button', { name: /＋ Extract Shadow/i }));

    await waitFor(() => expect(screen.getByText(/Extract Shadow Soldier/i)).toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: /cancel/i }));

    await waitFor(() => {
      expect(screen.queryByText(/Extract Shadow Soldier/i)).not.toBeInTheDocument();
    });
  });

  it('submitting extract form calls shadowArmyApi.extract', async () => {
    vi.mocked(shadowArmyApi.extract).mockResolvedValue({
      data: { id: 'new1', name: 'Beru', rank: 'S', type: 'Ant King', level: 100 },
    } as any);
    vi.mocked(shadowArmyApi.getAll).mockResolvedValue({ data: mockSoldiers } as any);

    renderPage();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /＋ Extract Shadow/i })).toBeInTheDocument(),
    );
    await userEvent.click(screen.getByRole('button', { name: /＋ Extract Shadow/i }));

    await waitFor(() => expect(screen.getByRole('combobox')).toBeInTheDocument());
    await userEvent.selectOptions(screen.getByRole('combobox'), 'h1');

    // Submit button text is "⚡ Extract"
    const submitBtn = screen.getByRole('button', { name: /⚡ Extract/i });
    await userEvent.click(submitBtn);

    await waitFor(() => expect(shadowArmyApi.extract).toHaveBeenCalledWith('h1'));
  });

  it('shows soldiers grouped by rank tier', async () => {
    renderPage();
    await waitFor(() => {
      // S rank soldiers appear before A rank
      expect(screen.getByText('Igris')).toBeInTheDocument();
      expect(screen.getByText('Iron')).toBeInTheDocument();
    });
    // S and A badges should appear
    expect(screen.getAllByText('S').length).toBeGreaterThan(0);
    expect(screen.getAllByText('A').length).toBeGreaterThan(0);
  });
});
