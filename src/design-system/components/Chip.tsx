import type { ReactNode } from 'react';

import { Box } from '@mui/material';

import { tokens } from '../tokens';

export type ChipColor =
  | 'neutral'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'blue'
  | 'indigo';

type ChipPalette = {
  subtleBackground: string;
  subtleColor: string;
  subtleBorder: string;
  solidBackground: string;
  solidColor: string;
};

const chipPalettes: Record<ChipColor, ChipPalette> = {
  neutral: {
    subtleBackground: tokens.color.palette.grey175,
    subtleColor: tokens.color.fg.primary,
    subtleBorder: tokens.color.border.neutral,
    solidBackground: tokens.color.palette.grey700,
    solidColor: tokens.color.fg.onInverse,
  },
  success: {
    subtleBackground: tokens.color.palette.green50,
    subtleColor: tokens.color.palette.green800,
    subtleBorder: tokens.color.border.successSubtle,
    solidBackground: tokens.color.palette.green500,
    solidColor: tokens.color.palette.grey900,
  },
  warning: {
    subtleBackground: tokens.color.palette.yellow50,
    subtleColor: tokens.color.palette.yellow1000,
    subtleBorder: tokens.color.border.warningSubtle,
    solidBackground: tokens.color.palette.yellow1000,
    solidColor: tokens.color.palette.white,
  },
  error: {
    subtleBackground: tokens.color.palette.red50,
    subtleColor: tokens.color.palette.red900,
    subtleBorder: tokens.color.border.errorSubtle,
    solidBackground: tokens.color.palette.red500,
    solidColor: tokens.color.palette.white,
  },
  info: {
    subtleBackground: tokens.color.palette.blue50,
    subtleColor: tokens.color.palette.blue700,
    subtleBorder: tokens.color.border.infoSubtle,
    solidBackground: tokens.color.palette.blue500,
    solidColor: tokens.color.palette.white,
  },
  blue: {
    subtleBackground: tokens.color.palette.blue50,
    subtleColor: tokens.color.palette.blue700,
    subtleBorder: tokens.color.border.infoSubtle,
    solidBackground: tokens.color.palette.blue500,
    solidColor: tokens.color.palette.white,
  },
  indigo: {
    subtleBackground: tokens.color.palette.grey175,
    subtleColor: tokens.color.palette.indigo600,
    subtleBorder: tokens.color.border.neutral,
    solidBackground: tokens.color.palette.indigo800,
    solidColor: tokens.color.palette.white,
  },
};

export type ChipProps = {
  children: ReactNode;
  color?: ChipColor;
  variant?: 'subtle' | 'solid';
  size?: 'sm' | 'md';
  radius?: 'sm' | 'full';
  startIcon?: ReactNode;
  title?: string;
  testId?: string;
};

export const Chip = ({
  children,
  color = 'neutral',
  variant = 'subtle',
  size = 'sm',
  radius = 'sm',
  startIcon,
  title,
  testId,
}: ChipProps) => {
  const palette = chipPalettes[color];
  const isSolid = variant === 'solid';

  return (
    <Box
      component="span"
      title={title}
      data-testid={testId}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        height: size === 'sm' ? 20 : 24,
        padding: size === 'sm' ? '0 8px' : '0 10px',
        borderRadius: radius === 'full' ? tokens.radius.full : tokens.radius.sm,
        backgroundColor: isSolid
          ? palette.solidBackground
          : palette.subtleBackground,
        color: isSolid ? palette.solidColor : palette.subtleColor,
        border: isSolid ? 'none' : `1px solid ${palette.subtleBorder}`,
        fontFamily: tokens.typography.fontFamilyBody,
        fontSize: size === 'sm' ? '12px' : '14px',
        lineHeight: '18px',
        fontWeight: 500,
        whiteSpace: 'nowrap',
      }}
    >
      {startIcon ? (
        <Box
          component="span"
          sx={{ display: 'inline-flex', fontSize: '12px' }}
          aria-hidden="true"
        >
          {startIcon}
        </Box>
      ) : null}
      {children}
    </Box>
  );
};
