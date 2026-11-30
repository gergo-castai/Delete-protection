import type { ReactNode } from 'react';

import { Box, CircularProgress, Stack } from '@mui/material';

import { Typography } from './Typography';
import { tokens } from '../tokens';

export type StatusChipColor =
  | 'success'
  | 'info'
  | 'neutral'
  | 'warning'
  | 'error';
export type StatusChipSize = 'small' | 'medium' | 'large';
export type StatusChipVariant = 'subtle' | 'strong';

export type StatusChipProps = {
  label?: string;
  color?: StatusChipColor;
  size?: StatusChipSize;
  variant?: StatusChipVariant;
  caption?: string;
  loading?: boolean;
  slots?: { icon?: ReactNode };
  testId?: string;
  sx?: Record<string, unknown>;
};

const colorMap: Record<
  StatusChipColor,
  {
    subtle: { bg: string; fg: string };
    strong: { bg: string; fg: string };
  }
> = {
  success: {
    subtle: {
      bg: 'var(--theme-bg-status-success-subtle)',
      fg: 'var(--theme-fg-status-on-success-subtle)',
    },
    strong: {
      bg: 'var(--theme-bg-status-success-strong)',
      fg: 'var(--theme-fg-status-on-success-strong)',
    },
  },
  info: {
    subtle: {
      bg: 'var(--theme-bg-status-info-subtle)',
      fg: 'var(--theme-fg-status-on-info-subtle)',
    },
    strong: {
      bg: 'var(--theme-bg-status-info-strong)',
      fg: 'var(--theme-fg-status-on-info-strong)',
    },
  },
  neutral: {
    subtle: {
      bg: 'var(--theme-bg-status-neutral-subtle)',
      fg: 'var(--theme-fg-status-on-neutral-subtle)',
    },
    strong: {
      bg: 'var(--theme-bg-status-neutral-strong)',
      fg: 'var(--theme-fg-status-on-neutral-strong-inverse)',
    },
  },
  warning: {
    subtle: {
      bg: 'var(--theme-bg-status-warning-subtle)',
      fg: 'var(--theme-fg-status-on-warning-subtle)',
    },
    strong: {
      bg: 'var(--theme-bg-status-warning-strong)',
      fg: 'var(--theme-fg-status-on-warning-strong)',
    },
  },
  error: {
    subtle: {
      bg: 'var(--theme-bg-status-error-subtle)',
      fg: 'var(--theme-fg-status-on-error-subtle)',
    },
    strong: {
      bg: 'var(--theme-bg-status-error-strong)',
      fg: 'var(--theme-fg-status-on-error-strong)',
    },
  },
};

const sizeMap = {
  small: {
    height: 20,
    px: 8,
    gap: 4,
    icon: 12,
    label: 'P10M',
  },
  medium: {
    height: 28,
    px: 8,
    gap: 6,
    icon: 16,
    label: 'P12M',
  },
  large: {
    height: 32,
    px: 10,
    gap: 4,
    icon: 20,
    label: 'P14M',
  },
} as const;

/**
 * Design-system StatusChip (v2/chips/StatusChip): 5 semantic colors,
 * subtle/strong variants, three sizes, optional icon/caption/loading.
 */
export const StatusChip = ({
  label,
  color = 'neutral',
  size = 'medium',
  variant = 'subtle',
  caption,
  loading = false,
  slots,
  testId,
  sx,
}: StatusChipProps) => {
  const palette = colorMap[color][variant];
  const config = sizeMap[size];

  return (
    <Stack
      direction="row"
      alignItems="center"
      data-testid={testId}
      gap={`${config.gap}px`}
      sx={[
        {
          display: 'inline-flex',
          height: config.height,
          px: `${config.px}px`,
          borderRadius: tokens.radius.sm,
          backgroundColor: palette.bg,
          color: palette.fg,
          flexShrink: 0,
          width: 'fit-content',
        },
        ...(sx ? [sx] : []),
      ]}
    >
      {slots?.icon || loading ? (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: config.icon,
            height: config.icon,
            flexShrink: 0,
            '& svg': { width: config.icon, height: config.icon },
          }}
        >
          {loading ? (
            <CircularProgress size={config.icon} color="inherit" />
          ) : (
            slots?.icon
          )}
        </Box>
      ) : null}
      {label || caption ? (
        <Stack>
          {label ? (
            <Typography variant={config.label} sx={{ color: 'inherit' }}>
              {label}
            </Typography>
          ) : null}
          {caption ? (
            <Typography variant="P10R" sx={{ color: 'inherit' }}>
              {caption}
            </Typography>
          ) : null}
        </Stack>
      ) : null}
    </Stack>
  );
};
