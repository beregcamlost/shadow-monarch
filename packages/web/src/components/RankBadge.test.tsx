import { render, screen } from '@testing-library/react';
import { RankBadge } from './RankBadge';
import type { Rank } from '../services/api';

describe('RankBadge', () => {
  const cases: Array<[Rank, string]> = [
    ['E', 'E'],
    ['D', 'D'],
    ['C', 'C'],
    ['B', 'B'],
    ['A', 'A'],
    ['S', 'S'],
    ['National', 'NAT'],
  ];

  it.each(cases)('renders rank %s as "%s"', (rank, expected) => {
    render(<RankBadge rank={rank} />);
    expect(screen.getByText(expected)).toBeInTheDocument();
  });

  it('renders with sm size by default when specified', () => {
    const { container } = render(<RankBadge rank="S" size="sm" />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('renders with lg size', () => {
    const { container } = render(<RankBadge rank="A" size="lg" />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('renders with default md size', () => {
    render(<RankBadge rank="B" />);
    expect(screen.getByText('B')).toBeInTheDocument();
  });
});
