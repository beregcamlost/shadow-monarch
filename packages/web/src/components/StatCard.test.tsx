import { render, screen } from '@testing-library/react';
import { StatCard } from './StatCard';

// Avoid RAF issues in jsdom
vi.mock('../hooks/useCountUp', () => ({
  useCountUp: (target: number) => target,
}));

describe('StatCard', () => {
  it('renders label and value', () => {
    render(<StatCard icon={<span>🔥</span>} label="Total Hunters" value={42} />);
    expect(screen.getByText('Total Hunters')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  it('renders the icon', () => {
    render(<StatCard icon={<span data-testid="icon">★</span>} label="Test" value={0} />);
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('formats large numbers with locale separators', () => {
    render(<StatCard icon={<span />} label="Big" value={1000000} />);
    expect(screen.getByText('1,000,000')).toBeInTheDocument();
  });

  it('renders zero correctly', () => {
    render(<StatCard icon={<span />} label="Empty" value={0} />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('applies custom color as CSS variable', () => {
    const { container } = render(
      <StatCard icon={<span />} label="Colored" value={1} color="#FF1744" />,
    );
    const card = container.firstChild as HTMLElement;
    expect(card.style.getPropertyValue('--accent-color')).toBe('#FF1744');
  });
});
