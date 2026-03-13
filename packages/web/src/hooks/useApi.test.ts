import { renderHook, act } from '@testing-library/react';
import { useApi } from './useApi';

describe('useApi', () => {
  it('starts with loading=true and data=null', () => {
    const mockFn = vi.fn(() => new Promise(() => {})); // never resolves
    const { result } = renderHook(() => useApi(mockFn));
    expect(result.current.loading).toBe(true);
    expect(result.current.data).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it('sets data and stops loading on success', async () => {
    const mockFn = vi.fn().mockResolvedValue({ data: [1, 2, 3] });
    const { result } = renderHook(() => useApi(mockFn));

    await act(async () => {});

    expect(result.current.loading).toBe(false);
    expect(result.current.data).toEqual([1, 2, 3]);
    expect(result.current.error).toBeNull();
  });

  it('sets error and stops loading on failure', async () => {
    const mockFn = vi.fn().mockRejectedValue(new Error('Network error'));
    const { result } = renderHook(() => useApi(mockFn));

    await act(async () => {});

    expect(result.current.loading).toBe(false);
    expect(result.current.data).toBeNull();
    expect(result.current.error).toBe('Network error');
  });

  it('handles non-Error rejections', async () => {
    const mockFn = vi.fn().mockRejectedValue('string error');
    const { result } = renderHook(() => useApi(mockFn));

    await act(async () => {});

    expect(result.current.error).toBe('An unexpected error occurred');
  });

  it('refetch triggers a new API call', async () => {
    const mockFn = vi.fn().mockResolvedValue({ data: 'initial' });
    const { result } = renderHook(() => useApi(mockFn));

    await act(async () => {});
    expect(mockFn).toHaveBeenCalledTimes(1);
    expect(result.current.data).toBe('initial');

    mockFn.mockResolvedValue({ data: 'updated' });
    act(() => result.current.refetch());

    await act(async () => {});
    expect(mockFn).toHaveBeenCalledTimes(2);
    expect(result.current.data).toBe('updated');
  });

  it('returns a refetch function', async () => {
    const mockFn = vi.fn().mockResolvedValue({ data: null });
    const { result } = renderHook(() => useApi(mockFn));
    await act(async () => {});
    expect(typeof result.current.refetch).toBe('function');
  });

  it('ignores result of cancelled request on unmount', async () => {
    let resolvePromise!: (v: any) => void;
    const mockFn = vi.fn(
      () => new Promise(res => { resolvePromise = res; }),
    );
    const { result, unmount } = renderHook(() => useApi(mockFn));
    unmount();
    // Should not throw when resolving after unmount
    await act(async () => { resolvePromise({ data: 'late' }); });
    // Data should still be null since component unmounted
    expect(result.current.data).toBeNull();
  });
});
