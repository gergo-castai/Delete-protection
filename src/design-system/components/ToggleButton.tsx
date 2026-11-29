import type { ReactNode } from 'react';

import { ToggleButton as MuiToggleButton } from '@mui/material';
import type { ToggleButtonProps as MuiToggleButtonProps } from '@mui/material';

import { tokens } from '../tokens';

export type ToggleButtonProps = Omit<
  MuiToggleButtonProps,
  'color' | 'value'
> & {
  value: string;
  icon?: ReactNode;
  text?: string;
  testId?: string;
};

/**
 * Toggle button from the design system (`ToggleButton` in the console):
 * 24px tall, 5px radius, 12/18 semibold label.
 */
export const ToggleButton = ({
  icon,
  text,
  testId,
  ...props
}: ToggleButtonProps) => (
  <MuiToggleButton
    {...props}
    data-testid={testId}
    sx={{
      height: 24,
      minWidth: 0,
      padding: '0 10px',
      gap: '4px',
      border: 'none',
      borderRadius: '5px',
      backgroundColor: 'transparent',
      color: tokens.color.fg.secondary,
      fontFamily: tokens.typography.fontFamilyBody,
      fontSize: '12px',
      lineHeight: '18px',
      fontWeight: 600,
      textTransform: 'none',
      '&:hover': {
        backgroundColor: 'transparent',
        color: tokens.color.fg.primary,
      },
      '&.Mui-selected': {
        backgroundColor: tokens.color.bg.surface,
        color: tokens.color.fg.primary,
        '&:hover': { backgroundColor: tokens.color.bg.surface },
      },
    }}
  >
    {icon}
    {text ? <span>{text}</span> : null}
  </MuiToggleButton>
);
