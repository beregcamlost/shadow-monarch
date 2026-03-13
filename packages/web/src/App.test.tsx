import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';

// Mock all page components to keep tests fast and focused on routing
vi.mock('./pages/Dashboard', () => ({
  Dashboard: () => <div data-testid="dashboard-page">Dashboard</div>,
}));
vi.mock('./pages/HunterRegistry', () => ({
  HunterRegistry: () => <div data-testid="hunters-page">Hunter Registry</div>,
}));
vi.mock('./pages/GateMonitor', () => ({
  GateMonitor: () => <div data-testid="gates-page">Gate Monitor</div>,
}));
vi.mock('./pages/GuildHall', () => ({
  default: () => <div data-testid="guilds-page">Guild Hall</div>,
}));
vi.mock('./pages/ShadowArmy', () => ({
  default: () => <div data-testid="shadow-army-page">Shadow Army</div>,
}));
vi.mock('./pages/NotFound', () => ({
  default: () => <div data-testid="not-found-page">Not Found</div>,
}));
vi.mock('./hooks/useTheme', () => ({
  useTheme: () => ({ theme: 'dark', toggleTheme: vi.fn() }),
}));

// Import the actual lazy imports needed
import { Dashboard } from './pages/Dashboard';
import { HunterRegistry } from './pages/HunterRegistry';
import { GateMonitor } from './pages/GateMonitor';
import GuildHall from './pages/GuildHall';
import ShadowArmy from './pages/ShadowArmy';
import NotFound from './pages/NotFound';
import { Navbar } from './components/Navbar';
import App from './App';

// Reproduce the route structure of App.tsx using MemoryRouter for test isolation
const makeRouter = (initialPath: string) =>
  createMemoryRouter(
    [
      {
        path: '/',
        element: (
          <>
            <Navbar />
            <Dashboard />
          </>
        ),
      },
      { path: '/hunters', element: <HunterRegistry /> },
      { path: '/gates', element: <GateMonitor /> },
      { path: '/guilds', element: <GuildHall /> },
      { path: '/shadow-army', element: <ShadowArmy /> },
      { path: '*', element: <NotFound /> },
    ],
    { initialEntries: [initialPath] },
  );

it('renders App with BrowserRouter on root', () => {
  render(<App />);
  expect(screen.getByTestId('dashboard-page')).toBeInTheDocument();
});

describe('App routing', () => {
  it('renders Dashboard on /', () => {
    render(<RouterProvider router={makeRouter('/')} />);
    expect(screen.getByTestId('dashboard-page')).toBeInTheDocument();
  });

  it('renders HunterRegistry on /hunters', () => {
    render(<RouterProvider router={makeRouter('/hunters')} />);
    expect(screen.getByTestId('hunters-page')).toBeInTheDocument();
  });

  it('renders GateMonitor on /gates', () => {
    render(<RouterProvider router={makeRouter('/gates')} />);
    expect(screen.getByTestId('gates-page')).toBeInTheDocument();
  });

  it('renders GuildHall on /guilds', () => {
    render(<RouterProvider router={makeRouter('/guilds')} />);
    expect(screen.getByTestId('guilds-page')).toBeInTheDocument();
  });

  it('renders ShadowArmy on /shadow-army', () => {
    render(<RouterProvider router={makeRouter('/shadow-army')} />);
    expect(screen.getByTestId('shadow-army-page')).toBeInTheDocument();
  });

  it('renders NotFound on unknown route', () => {
    render(<RouterProvider router={makeRouter('/some/unknown/path')} />);
    expect(screen.getByTestId('not-found-page')).toBeInTheDocument();
  });

  it('renders Navbar on the root route', () => {
    render(<RouterProvider router={makeRouter('/')} />);
    expect(screen.getByText('◈ Shadow Monarch')).toBeInTheDocument();
  });
});
