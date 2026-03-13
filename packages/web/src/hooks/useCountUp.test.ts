import { renderHook, act } from '@testing-library/react';
import { useCountUp } from './useCountUp';

describe('useCountUp', () => {
  beforeEach(() => {
    // Mock RAF so it doesn't actually animate
    vi.spyOn(globalThis, 'requestAnimationFrame').mockImplementation(cb => {
      // Don't call cb — freeze animation at initial frame
      return 1;
    });
    vi.spyOn(globalThis, 'cancelAnimationFrame').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('starts at 0', () => {
    const { result } = renderHook(() => useCountUp(100));
    expect(result.current).toBe(0);
  });

  it('immediately returns 0 for target 0', async () => {
    // Restore RAF so the effect runs
    vi.restoreAllMocks();
    const { result } = renderHook(() => useCountUp(0));
    await act(async () => {});
    expect(result.current).toBe(0);
  });

  it('returns a number', () => {
    const { result } = renderHook(() => useCountUp(500));
    expect(typeof result.current).toBe('number');
  });

  it('accepts a custom duration without throwing', () => {
    expect(() => renderHook(() => useCountUp(50, 2000))).not.toThrow();
  });

  it('calls requestAnimationFrame on mount for non-zero target', () => {
    renderHook(() => useCountUp(100));
    expect(requestAnimationFrame).toHaveBeenCalled();
  });

  it('cancels animation on unmount', () => {
    const { unmount } = renderHook(() => useCountUp(100));
    unmount();
    expect(cancelAnimationFrame).toHaveBeenCalled();
  });

  it('eventually reaches target with real RAF', async () => {
    vi.restoreAllMocks();

    let now = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => now);

    // Capture and manually drive RAF callbacks
    const callbacks: FrameRequestCallback[] = [];
    vi.spyOn(globalThis, 'requestAnimationFrame').mockImplementation(cb => {
      callbacks.push(cb);
      return callbacks.length;
    });

    const { result } = renderHook(() => useCountUp(100, 100));

    // Simulate time passing past duration
    now = 200; // 200ms > 100ms duration
    await act(async () => {
      // Fire the pending callback
      if (callbacks.length > 0) {
        callbacks[callbacks.length - 1](now);
      }
    });

    expect(result.current).toBe(100);

    vi.restoreAllMocks();
  });
});
