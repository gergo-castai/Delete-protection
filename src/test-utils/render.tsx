import type { ReactElement } from 'react';

import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import { AppProviders, AppRuntimeProviders, createQueryClient } from '@/App';

export const renderWithProviders = (
  ui: ReactElement,
  { route = '/' }: { route?: string } = {}
) =>
  render(
    <AppProviders queryClient={createQueryClient()}>
      <MemoryRouter initialEntries={[route]}>
        <AppRuntimeProviders>{ui}</AppRuntimeProviders>
      </MemoryRouter>
    </AppProviders>
  );
