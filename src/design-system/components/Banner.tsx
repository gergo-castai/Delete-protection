import type { ReactNode } from 'react';

import { Box } from '@mui/material';

import { Icons } from './icons';
import { Typography } from './Typography';
import { tokens } from '../tokens';

export type BannerVariant = 'warning' | 'info' | 'success' | 'error';

const bannerPalette: Record<
  BannerVariant,
  { background: string; border: string; color: string }
> = {
  warning: {
    background: tokens.color.bg.warningSubtle,
    border: tokens.color.border.warningSubtle,
    color: tokens.color.fg.onWarningSubtle,
  },
  info: {
    background: tokens.color.bg.infoSubtle,
    border: tokens.color.border.infoSubtle,
    color: tokens.color.fg.onInfoSubtle,
  },
  success: {
    background: tokens.color.bg.successSubtle,
    border: tokens.color.border.successSubtle,
    color: tokens.color.fg.onSuccessSubtle,
  },
  error: {
    background: tokens.color.bg.errorSubtle,
    border: tokens.color.border.errorSubtle,
    color: tokens.color.fg.onErrorSubtle,
  },
};

const bannerIcon: Record<BannerVariant, ReactNode> = {
  warning: <Icons.Lock size={16} weight="regular" />,
  info: <Icons.LockKey size={16} weight="regular" />,
  success: <Icons.CheckCircle size={16} weight="regular" />,
  error: <Icons.WarningCircle size={16} weight="regular" />,
};

export type BannerProps = {
  variant?: BannerVariant;
  title: ReactNode;
  children?: ReactNode;
  icon?: ReactNode;
  testId?: string;
};

/**
 * Inline alert ("Alert V2" in the design system).
 *
 * Metrics from the design frames: 12px padding, 8px icon gap, 20px icon
 * column, 14/22 semibold title and 12/18 body with no extra gap between them.
 */
export const Banner = ({
  variant = 'info',
  title,
  children,
  icon,
  testId,
}: BannerProps) => {
  const palette = bannerPalette[variant];

  return (
    <Box
      role={variant === 'error' ? 'alert' : 'status'}
      data-testid={testId}
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '8px',
        padding: '12px',
        backgroundColor: palette.background,
        // Inset stroke keeps the visual border inside the 82px height, as in
        // the design frames (where strokes do not add to the frame size).
        boxShadow: `inset 0 0 0 1px ${palette.border}`,
        borderRadius: '6px',
        color: palette.color,
      }}
    >
      <Box
        component="span"
        sx={{
          display: 'inline-flex',
          justifyContent: 'center',
          width: 20,
          flexShrink: 0,
          paddingTop: '2px',
        }}
        aria-hidden="true"
      >
        {icon ?? bannerIcon[variant]}
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        <Typography variant="P14B" component="p" sx={{ color: 'inherit' }}>
          {title}
        </Typography>
        {children ? (
          <Typography variant="P12R" component="div" sx={{ color: 'inherit' }}>
            {children}
          </Typography>
        ) : null}
      </Box>
    </Box>
  );
};
