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
  warning: <Icons.Lock size={20} weight="regular" />,
  info: <Icons.LockKey size={20} weight="regular" />,
  success: <Icons.CheckCircle size={20} weight="regular" />,
  error: <Icons.WarningCircle size={20} weight="regular" />,
};

export type BannerProps = {
  variant?: BannerVariant;
  title: ReactNode;
  children?: ReactNode;
  icon?: ReactNode;
  testId?: string;
};

/**
 * Inline alert ("Alert V2" in the design system): subtle status background,
 * status border, status icon and a bold title with supporting copy.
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
        gap: '12px',
        padding: '12px 16px',
        backgroundColor: palette.background,
        border: `1px solid ${palette.border}`,
        borderRadius: '6px',
        color: palette.color,
      }}
    >
      <Box
        component="span"
        sx={{
          display: 'inline-flex',
          flexShrink: 0,
          marginTop: '2px',
        }}
        aria-hidden="true"
      >
        {icon ?? bannerIcon[variant]}
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        <Typography variant="P16B" component="p" sx={{ color: 'inherit' }}>
          {title}
        </Typography>
        {children ? (
          <Typography variant="P14R" component="div" sx={{ color: 'inherit' }}>
            {children}
          </Typography>
        ) : null}
      </Box>
    </Box>
  );
};
