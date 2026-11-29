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
 * White content surface used across console pages (Resources, Pricing,
 * Workloads, audit log). Matches the design-system card: 10px radius, 46px
 * header (12/16 padding, 14/22 semibold title) and a 1px neutral divider.
 */
export const SurfaceCard = ({
  children,
  title,
  subtitle,
  action,
  padding = '16px',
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
        borderRadius: '10px',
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
          minHeight: 46,
          padding: '12px 16px',
          borderBottom: `1px solid ${tokens.color.border.neutral}`,
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          {title ? (
            <Typography
              variant="P14R"
              component="h2"
              sx={{ fontWeight: 600, color: tokens.color.fg.primary }}
            >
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
