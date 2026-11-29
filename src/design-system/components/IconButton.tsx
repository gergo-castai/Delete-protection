import { forwardRef } from 'react';

import { ButtonBase } from '@mui/material';
import type { ButtonBaseProps } from '@mui/material';

import { tokens } from '../tokens';

export type IconButtonProps = Omit<ButtonBaseProps, 'children'> & {
  children: React.ReactNode;
  size?: 'sm' | 'md';
  testId?: string;
};

const dimensions = { sm: 24, md: 32 } as const;

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ size = 'md', children, sx, testId, ...props }, ref) => (
    <ButtonBase
      {...props}
      ref={ref}
      data-testid={testId}
      sx={[
        {
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: dimensions[size],
          height: dimensions[size],
          borderRadius: tokens.radius.sm,
          color: tokens.color.fg.secondary,
          transition:
            'background-color 120ms ease-in-out, color 120ms ease-in-out',
          '&:hover': {
            backgroundColor: tokens.color.action.ghostHover,
            color: tokens.color.fg.primary,
          },
          '&:focus-visible': {
            outline: `2px solid ${tokens.color.border.focus}`,
            outlineOffset: 2,
          },
          '&.Mui-disabled': {
            color: tokens.color.fg.disabled,
            cursor: 'not-allowed',
          },
          '&:hover .DsIconButton-icon': {
            color: tokens.color.fg.primary,
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {children}
    </ButtonBase>
  )
);

IconButton.displayName = 'IconButton';
