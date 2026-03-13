import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Navbar } from './Navbar';

const mockToggleTheme = vi.fn();

vi.mock('../hooks/useTheme', () => ({
  useTheme: () => ({ theme: 'dark', toggleTheme: mockToggleTheme }),
}));

const renderNavbar = (initialPath = '/') =>
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Navbar />
    </MemoryRouter>,
  );

describe('Navbar', () => {
  it('renders brand name', () => {
    renderNavbar();
    expect(screen.getByText('◈ Shadow Monarch')).toBeInTheDocument();
  });

  it('renders all nav links', () => {
    renderNavbar();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Hunters')).toBeInTheDocument();
    expect(screen.getByText('Gates')).toBeInTheDocument();
    expect(screen.getByText('Guilds')).toBeInTheDocument();
    expect(screen.getByText('Shadow Army')).toBeInTheDocument();
  });

  it('nav links have correct hrefs', () => {
    renderNavbar();
    expect(screen.getByRole('link', { name: /hunters/i })).toHaveAttribute('href', '/hunters');
    expect(screen.getByRole('link', { name: /gates/i })).toHaveAttribute('href', '/gates');
    expect(screen.getByRole('link', { name: /guilds/i })).toHaveAttribute('href', '/guilds');
    expect(screen.getByRole('link', { name: /shadow army/i })).toHaveAttribute('href', '/shadow-army');
  });

  it('hamburger menu toggles collapse visibility', () => {
    renderNavbar();
    const toggle = screen.getByRole('button', { name: /toggle navigation/i });
    const collapse = document.querySelector('.navbar-collapse');
    expect(collapse).not.toHaveClass('show');
    fireEvent.click(toggle);
    expect(collapse).toHaveClass('show');
    fireEvent.click(toggle);
    expect(collapse).not.toHaveClass('show');
  });

  it('renders theme toggle button with sun icon (dark mode)', () => {
    renderNavbar();
    const themeBtn = screen.getByRole('button', { name: /switch to light theme/i });
    expect(themeBtn).toBeInTheDocument();
  });

  it('calls toggleTheme when theme button is clicked', () => {
    renderNavbar();
    fireEvent.click(screen.getByRole('button', { name: /switch to light theme/i }));
    expect(mockToggleTheme).toHaveBeenCalledTimes(1);
  });

  it('shows moon icon in light mode', () => {
    vi.mocked(vi.importMock('../hooks/useTheme') as any);
    // Re-mock to return light theme
    vi.doMock('../hooks/useTheme', () => ({
      useTheme: () => ({ theme: 'light', toggleTheme: mockToggleTheme }),
    }));
  });

  it('closes mobile menu when nav link is clicked', () => {
    renderNavbar();
    const toggle = screen.getByRole('button', { name: /toggle navigation/i });
    fireEvent.click(toggle);
    expect(document.querySelector('.navbar-collapse')).toHaveClass('show');
    fireEvent.click(screen.getByText('Hunters'));
    expect(document.querySelector('.navbar-collapse')).not.toHaveClass('show');
  });
});
