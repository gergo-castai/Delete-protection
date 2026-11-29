import type { ReactNode } from 'react';

import { Box } from '@mui/material';

import { tokens } from '@/design-system';

export const AppShell = ({ children }: { children: ReactNode }) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      overflow: 'hidden',
      backgroundColor: tokens.color.bg.page,
    }}
  >
    <Box
      component="a"
      href="#main-content"
      sx={{
        position: 'absolute',
        left: 16,
        top: -48,
        zIndex: 1300,
        padding: '8px 12px',
        borderRadius: tokens.radius.sm,
        backgroundColor: tokens.color.bg.surface,
        border: `1px solid ${tokens.color.border.neutral}`,
        color: tokens.color.fg.primary,
        fontFamily: tokens.typography.fontFamilyBody,
        fontSize: '14px',
        textDecoration: 'none',
        transition: 'top 120ms ease-in-out',
        '&:focus': { top: 8 },
      }}
    >
      Skip to main content
    </Box>
    {children}
  </Box>
);

export const AppBody = ({ children }: { children: ReactNode }) => (
  <Box sx={{ display: 'flex', flexGrow: 1, minHeight: 0 }}>{children}</Box>
);

export const Page = ({
  children,
  breadcrumbs,
}: {
  children: ReactNode;
  breadcrumbs?: ReactNode;
}) => (
  <Box
    component="main"
    id="main-content"
    tabIndex={-1}
    sx={{
      flexGrow: 1,
      minWidth: 0,
      overflowY: 'auto',
      backgroundColor: tokens.color.bg.page,
    }}
  >
    <Box
      sx={{
        width: '100%',
        maxWidth: 1920,
        minWidth: 400,
        marginLeft: 'auto',
        marginRight: 'auto',
        padding: '26px 40px',
        display: 'flex',
        flexDirection: 'column',
        flex: '1 0 auto',
        minHeight: '100%',
        boxSizing: 'border-box',
      }}
    >
      {breadcrumbs}
      {children}
    </Box>
  </Box>
);

export const PageHeader = ({
  title,
  meta,
  actions,
}: {
  title: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
}) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: '16px',
      marginBottom: '24px',
      flexWrap: 'wrap',
    }}
  >
    <Box
      sx={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}
    >
      {title}
      {meta}
    </Box>
    {actions ? (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {actions}
      </Box>
    ) : null}
  </Box>
);
