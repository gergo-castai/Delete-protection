import { useState } from 'react';

import {
  CssBaseline,
  StyledEngineProvider,
  ThemeProvider,
} from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ModalProvider } from 'mui-modal-provider';
import { BrowserRouter } from 'react-router-dom';

import {
  SnackbarsProvider,
  SnackbarUtilsConfigurator,
  theme,
} from '@/design-system';

import { AppRoutes } from './routes';
import { DemoPanel } from './demo/DemoPanel';
import { AppBody, AppShell } from './main-layout/AppShell';
import { Header } from './main-layout/Header';
import { Sidebar } from './main-layout/Sidebar';

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 5_000,
        refetchOnWindowFocus: false,
      },
    },
  });

export const AppProviders = ({
  children,
  queryClient,
}: {
  children: React.ReactNode;
  queryClient: QueryClient;
}) => (
  <StyledEngineProvider injectFirst>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </QueryClientProvider>
  </StyledEngineProvider>
);

/**
 * Notification and dialog providers. Must sit inside the router because
 * snackbar and dialog content can contain router links (e.g. "View audit log").
 */
export const AppRuntimeProviders = ({
  children,
}: {
  children: React.ReactNode;
}) => (
  <SnackbarsProvider>
    <SnackbarUtilsConfigurator />
    <ModalProvider>{children}</ModalProvider>
  </SnackbarsProvider>
);

export const App = () => {
  const [queryClient] = useState(createQueryClient);

  return (
    <AppProviders queryClient={queryClient}>
      <BrowserRouter>
        <AppRuntimeProviders>
          <AppShell>
            <Header />
            <AppBody>
              <Sidebar />
              <AppRoutes />
            </AppBody>
            <DemoPanel />
          </AppShell>
        </AppRuntimeProviders>
      </BrowserRouter>
    </AppProviders>
  );
};
