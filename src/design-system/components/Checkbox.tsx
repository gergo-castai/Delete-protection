import { forwardRef } from 'react';
import type { ReactNode } from 'react';

import { Box, Checkbox as MuiCheckbox } from '@mui/material';
import type { CheckboxProps as MuiCheckboxProps } from '@mui/material';

import { Icons } from './icons';
import { tokens } from '../tokens';

export type CheckboxProps = Omit<MuiCheckboxProps, 'icon' | 'checkedIcon'> & {
  label?: ReactNode;
  testId?: string;
};

const boxSx = {
  width: 20,
  height: 20,
  borderRadius: '4px',
  border: `1px solid ${tokens.color.border.neutralStrong}`,
  backgroundColor: tokens.color.bg.surface,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
} as const;

/**
 * Checkbox with a visible label, matching the Cast design-system control
 * (20px rounded square, blue check when selected).
 */
export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(
  ({ label, testId, sx, ...props }, ref) => (
    <MuiCheckbox
      {...props}
      ref={ref}
      data-testid={testId}
      sx={[
        {
          padding: '2px',
          marginRight: '12px',
          color: tokens.color.border.neutralStrong,
          '& .MuiSvgIcon-root': { display: 'none' },
          '&:hover .DsCheckbox-box': {
            borderColor: tokens.color.border.neutralStrong,
            backgroundColor: tokens.color.palette.grey50,
          },
          '&.Mui-focusVisible .DsCheckbox-box': {
            outline: `2px solid ${tokens.color.border.focus}`,
            outlineOffset: 2,
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      icon={<Box component="span" className="DsCheckbox-box" sx={boxSx} />}
      checkedIcon={
        <Box
          component="span"
          className="DsCheckbox-box"
          sx={{
            ...boxSx,
            border: `1px solid ${tokens.color.action.primary}`,
            backgroundColor: tokens.color.action.primary,
            color: tokens.color.fg.onPrimary,
          }}
        >
          <Icons.Check size={14} weight="bold" />
        </Box>
      }
      inputProps={{
        'aria-label': typeof label === 'string' ? label : undefined,
      }}
    />
  )
);

Checkbox.displayName = 'Checkbox';
