import type { ReactNode } from 'react';

import { Box } from '@mui/material';

import { Typography } from './Typography';
import { tokens } from '../tokens';

export type SurfaceCardProps = {
  children: ReactNode;
  title?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  padding?: number | string;
  testId?: string;
  sx?: Record<string, unknown>;
};

/**
 * White content surface used across console pages (tables, resource cards,
 * pricing sections). Mirrors the Cast console paper surface: 1px neutral
 * border, 4px radius, no elevation.
 */
export const SurfaceCard = ({
  children,
  title,
  subtitle,
  action,
  padding = '16px 20px',
  testId,
  sx,
}: SurfaceCardProps) => (
  <Box
    data-testid={testId}
    sx={[
      {
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: tokens.color.bg.surface,
        border: `1px solid ${tokens.color.border.neutral}`,
        borderRadius: tokens.radius.lg,
        overflow: 'hidden',
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {title || action ? (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px 20px',
          borderBottom: `1px solid ${tokens.color.border.neutralSubtle}`,
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          {title ? (
            <Typography variant="P14B" component="h2">
              {title}
            </Typography>
          ) : null}
          {subtitle ? (
            <Typography
              variant="P12R"
              component="p"
              sx={{ color: tokens.color.fg.secondary }}
            >
              {subtitle}
            </Typography>
          ) : null}
        </Box>
        {action ? <Box sx={{ ml: 'auto' }}>{action}</Box> : null}
      </Box>
    ) : null}
    <Box sx={{ padding }}>{children}</Box>
  </Box>
);
