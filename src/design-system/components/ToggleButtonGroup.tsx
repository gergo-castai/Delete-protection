import type { ReactNode } from 'react';

import { ToggleButtonGroup as MuiToggleButtonGroup } from '@mui/material';
import type { ToggleButtonGroupProps as MuiToggleButtonGroupProps } from '@mui/material';

import { tokens } from '../tokens';

export type ToggleButtonGroupProps = Omit<MuiToggleButtonGroupProps, 'size'> & {
  children: ReactNode;
  testId?: string;
};

/**
 * Segmented control from the design system (`ToggleButtonGroup`):
 * grey-125 track, 5px radius, 2px padding and 2px gaps, white selected chip.
 */
export const ToggleButtonGroup = ({
  children,
  testId,
  sx,
  ...props
}: ToggleButtonGroupProps) => (
  <MuiToggleButtonGroup
    {...props}
    exclusive
    data-testid={testId}
    sx={[
      {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '2px',
        padding: '2px',
        borderRadius: '5px',
        backgroundColor: 'var(--primitives-colors-grey-125)',
        border: 'none',
        '& .MuiToggleButtonGroup-grouped': {
          margin: 0,
          border: 'none',
          borderRadius: '5px',
        },
        '& .MuiToggleButtonGroup-grouped:not(:first-of-type)': {
          marginLeft: 0,
          borderLeft: 'none',
        },
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {children}
  </MuiToggleButtonGroup>
);

export const toggleButtonGroupSx = {
  backgroundColor: tokens.color.bg.surface,
} as const;
