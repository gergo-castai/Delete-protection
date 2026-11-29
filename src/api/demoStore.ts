import { useSyncExternalStore } from 'react';

export type DemoScenario = 'normal' | 'slow' | 'failure' | 'empty';

export type DemoSettings = {
  scenario: DemoScenario;
  /** Force the next delete request to fail (any scenario). */
  failDelete: boolean;
  /** Force the next delete-protection update to fail (any scenario). */
  failDeleteProtection: boolean;
};

const defaults: DemoSettings = {
  scenario: 'normal',
  failDelete: false,
  failDeleteProtection: false,
};

let settings: DemoSettings = { ...defaults };
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());

const setSettings = (next: Partial<DemoSettings>) => {
  settings = { ...settings, ...next };
  emit();
};

export const demoStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot(): DemoSettings {
    return settings;
  },
  setScenario(scenario: DemoScenario) {
    // Reset one-shot failures when the scenario changes so the demo panel
    // stays predictable between walkthroughs.
    setSettings({ scenario, failDelete: false, failDeleteProtection: false });
  },
  setFailDelete(failDelete: boolean) {
    setSettings({ failDelete });
  },
  setFailDeleteProtection(failDeleteProtection: boolean) {
    setSettings({ failDeleteProtection });
  },
  reset() {
    settings = { ...defaults };
    emit();
  },
};

export const useDemoSettings = () =>
  useSyncExternalStore(
    demoStore.subscribe,
    demoStore.getSnapshot,
    demoStore.getSnapshot
  );

export const scenarioLatency: Record<DemoScenario, number> = {
  normal: 450,
  slow: 2500,
  failure: 300,
  empty: 250,
};
