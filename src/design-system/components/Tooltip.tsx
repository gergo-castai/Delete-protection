import { forwardRef } from 'react';
import type { ReactNode } from 'react';

import { Tooltip as MuiTooltip } from '@mui/material';
import type { TooltipProps as MuiTooltipProps } from '@mui/material';

export type TooltipProps = Omit<MuiTooltipProps, 'children'> & {
  children: ReactNode;
};

/**
 * Wrapper over MUI Tooltip matching the Cast design-system defaults
 * (dark tooltip, arrow, 150ms enter delay) configured in `theme.ts`.
 *
 * Triggers must be focusable so keyboard users can reach the tooltip; the
 * tooltip content is announced via `role="tooltip"`.
 */
export const Tooltip = forwardRef<unknown, TooltipProps>(
  ({ children, ...props }, ref) => (
    <MuiTooltip {...props} ref={ref}>
      {children as React.ReactElement}
    </MuiTooltip>
  )
);

Tooltip.displayName = 'Tooltip';
