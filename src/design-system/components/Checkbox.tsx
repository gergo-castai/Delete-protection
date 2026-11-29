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

// Mirrors the design-system checkbox body: surface fill, 1px control border,
// 4px radius and 1em (20px at font-size 20) sizing.
const boxSx = {
  width: 20,
  height: 20,
  boxSizing: 'border-box',
  borderRadius: tokens.radius.sm,
  border: '1px solid var(--theme-border-action-control)',
  backgroundColor: tokens.color.bg.surface,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
} as const;

const checkedBoxSx = {
  ...boxSx,
  border: 'none',
  backgroundColor: 'var(--theme-bg-selection-primary)',
  color: 'var(--theme-fg-selection-on-primary)',
} as const;

/**
 * Checkbox matching the Cast design-system controls:
 * white body with a grey-300 control border, 4px radius, blue-500 fill when
 * checked (blue-600 on hover) and a white check/dash.
 */
export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(
  ({ label, testId, sx, ...props }, ref) => (
    <MuiCheckbox
      {...props}
      ref={ref}
      data-testid={testId}
      disableRipple
      sx={[
        {
          padding: 0,
          marginRight: 0,
          '& .MuiSvgIcon-root': { display: 'none' },
          '&:hover .DsCheckbox-box:not(.DsCheckbox-checked)': {
            borderColor: 'var(--theme-border-action-control-hover)',
          },
          '&:hover .DsCheckbox-checked': {
            backgroundColor: 'var(--theme-bg-selection-primary-hover)',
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
          className="DsCheckbox-box DsCheckbox-checked"
          sx={checkedBoxSx}
        >
          <Icons.Check size={14} weight="bold" />
        </Box>
      }
      indeterminateIcon={
        <Box
          component="span"
          className="DsCheckbox-box DsCheckbox-checked"
          sx={checkedBoxSx}
        >
          <Box
            component="span"
            sx={{
              width: 8,
              height: 2,
              borderRadius: '1px',
              backgroundColor: 'currentColor',
            }}
          />
        </Box>
      }
      inputProps={{
        'aria-label': typeof label === 'string' ? label : undefined,
      }}
    />
  )
);

Checkbox.displayName = 'Checkbox';
