import '@testing-library/jest-dom/vitest';

import { afterEach, beforeEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

import { mockDb } from '@/api/mockDb';
import { demoStore } from '@/api/demoStore';

// MUI relies on matchMedia in jsdom.
if (!window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }),
  });
}

if (!window.ResizeObserver) {
  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  window.ResizeObserver =
    ResizeObserverMock as unknown as typeof ResizeObserver;
}

beforeEach(() => {
  window.localStorage?.clear();
  mockDb.reset();
  demoStore.reset();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
