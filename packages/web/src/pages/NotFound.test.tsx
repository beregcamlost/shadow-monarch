import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import NotFound from './NotFound';

const renderPage = () =>
  render(
    <MemoryRouter>
      <NotFound />
    </MemoryRouter>,
  );

describe('NotFound', () => {
  it('renders the heading text', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('heading').textContent).toContain('Unknown Gate Detected');
  });

  it('renders the subtext', () => {
    renderPage();
    expect(
      screen.getByText(/The gate you're looking for doesn't exist in this dimension/i),
    ).toBeInTheDocument();
  });

  it('renders "Return to Base" link', () => {
    renderPage();
    const link = screen.getByRole('link', { name: /return to base/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/');
  });

  it('link navigates to dashboard (/)', () => {
    renderPage();
    expect(screen.getByRole('link', { name: /return to base/i })).toHaveAttribute('href', '/');
  });

  it('renders fog overlay elements', () => {
    const { container } = renderPage();
    // Fog layers have aria-hidden
    const fogLayers = container.querySelectorAll('[aria-hidden="true"]');
    expect(fogLayers.length).toBeGreaterThanOrEqual(2);
  });
});
