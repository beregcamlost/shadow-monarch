import { render, screen, fireEvent } from '@testing-library/react';
import { SystemToast } from './SystemToast';

describe('SystemToast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders [System] prefix', () => {
    render(<SystemToast message="Hello" onClose={vi.fn()} />);
    expect(screen.getByText('[System]')).toBeInTheDocument();
  });

  it('renders the message', () => {
    render(<SystemToast message="Soldier extracted!" onClose={vi.fn()} />);
    expect(screen.getByText('Soldier extracted!')).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn();
    render(<SystemToast message="Test" onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: /close notification/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('auto-dismisses after default 3000ms', () => {
    const onClose = vi.fn();
    render(<SystemToast message="Auto" onClose={onClose} />);
    vi.advanceTimersByTime(3001);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('auto-dismisses after custom duration', () => {
    const onClose = vi.fn();
    render(<SystemToast message="Quick" duration={500} onClose={onClose} />);
    vi.advanceTimersByTime(499);
    expect(onClose).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not dismiss before duration', () => {
    const onClose = vi.fn();
    render(<SystemToast message="Wait" duration={2000} onClose={onClose} />);
    vi.advanceTimersByTime(1999);
    expect(onClose).not.toHaveBeenCalled();
  });
});
