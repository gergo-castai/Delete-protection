import { useSyncExternalStore } from 'react';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'cast-delete-protection-prototype/theme';
const listeners = new Set<() => void>();

const read = (): ThemeMode =>
  typeof window !== 'undefined' &&
  window.localStorage?.getItem(STORAGE_KEY) === 'dark'
    ? 'dark'
    : 'light';

let mode: ThemeMode = read();

const apply = (next: ThemeMode) => {
  mode = next;
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = next;
  }
  try {
    window.localStorage?.setItem(STORAGE_KEY, next);
  } catch {
    // ignore unavailable storage
  }
  listeners.forEach((listener) => listener());
};

// Sync the attribute on first import so tokens resolve correctly.
if (typeof document !== 'undefined') {
  document.documentElement.dataset.theme = mode;
}

export const themeModeStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => mode,
  toggle: () => apply(mode === 'dark' ? 'light' : 'dark'),
};

export const useThemeMode = () =>
  useSyncExternalStore(
    themeModeStore.subscribe,
    themeModeStore.getSnapshot,
    themeModeStore.getSnapshot
  );
