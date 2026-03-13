import { renderHook, act } from '@testing-library/react';
import { useTheme } from './useTheme';

const store = new Map<string, string>();
const localStorageMock = {
  getItem: (key: string) => store.get(key) ?? null,
  setItem: (key: string, value: string) => store.set(key, value),
  removeItem: (key: string) => { store.delete(key); },
  clear: () => store.clear(),
  length: 0,
  key: (_i: number) => null,
};

beforeAll(() => {
  vi.stubGlobal('localStorage', localStorageMock);
});

describe('useTheme', () => {
  beforeEach(() => {
    store.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('defaults to dark theme when no localStorage value', () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('dark');
  });

  it('reads theme from localStorage', () => {
    localStorage.setItem('sl-theme', 'light');
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');
  });

  it('sets data-theme attribute on document root', () => {
    renderHook(() => useTheme());
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('toggleTheme switches from dark to light', () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('toggleTheme switches from light to dark', () => {
    localStorage.setItem('sl-theme', 'light');
    const { result } = renderHook(() => useTheme());
    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe('dark');
  });

  it('persists theme preference to localStorage', () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current.toggleTheme());
    expect(localStorage.getItem('sl-theme')).toBe('light');
  });
});
