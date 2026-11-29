import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

import { Box, Menu, MenuItem } from '@mui/material';

import { IconButton } from './IconButton';
import { Icons } from './icons';
import { Tooltip } from './Tooltip';
import { tokens } from '../tokens';

type EntityActionsContextValue = {
  close: () => void;
};

const EntityActionsContext = createContext<EntityActionsContextValue>({
  close: () => undefined,
});

export type EntityActionsProps = {
  children: ReactNode;
  triggerButtonProps?: {
    disabled?: boolean;
    'aria-label'?: string;
  };
  testId?: string;
};

/**
 * Row/card actions trigger (the `⋯` menu). Mirrors the Cast design-system
 * `EntityActions` component: a menu anchored to an icon button, opening with
 * keyboard support and closing on selection.
 */
export const EntityActions = ({
  children,
  triggerButtonProps,
  testId,
}: EntityActionsProps) => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const isOpen = Boolean(anchorEl);

  return (
    <>
      <IconButton
        size="sm"
        aria-label={triggerButtonProps?.['aria-label'] ?? 'Actions'}
        aria-haspopup="menu"
        aria-expanded={isOpen || undefined}
        disabled={triggerButtonProps?.disabled}
        onClick={(event) => setAnchorEl(event.currentTarget)}
        testId={testId}
        sx={{
          border: `1px solid ${
            isOpen ? tokens.color.border.neutral : 'transparent'
          }`,
          backgroundColor: isOpen
            ? tokens.color.palette.grey100
            : 'transparent',
          '&:hover': {
            borderColor: tokens.color.border.neutral,
          },
        }}
      >
        <Icons.DotsThree size={16} weight="bold" />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={isOpen}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        MenuListProps={{
          'aria-label': 'Actions menu',
          sx: { minWidth: 200, padding: '4px' },
        }}
      >
        <EntityActionsContext.Provider
          value={{ close: () => setAnchorEl(null) }}
        >
          {children}
        </EntityActionsContext.Provider>
      </Menu>
    </>
  );
};

export type EntityActionProps = {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  startAdornment?: ReactNode;
  disruptive?: boolean;
  tooltipProps?: {
    title: ReactNode;
    placement?: 'top' | 'bottom' | 'left' | 'right';
  };
  testId?: string;
};

export const EntityAction = ({
  children,
  onClick,
  disabled = false,
  startAdornment,
  disruptive = false,
  tooltipProps,
  testId,
}: EntityActionProps) => {
  const { close } = useContext(EntityActionsContext);

  const item = (
    <MenuItem
      disabled={disabled}
      data-testid={testId}
      onClick={() => {
        close();
        onClick?.();
      }}
      sx={{
        gap: '12px',
        color: disruptive ? tokens.color.palette.red500 : undefined,
        '&:hover': disruptive
          ? { backgroundColor: tokens.color.palette.red50 }
          : undefined,
      }}
    >
      {startAdornment ? (
        <Box
          component="span"
          sx={{ display: 'inline-flex', fontSize: '16px', flexShrink: 0 }}
          aria-hidden="true"
        >
          {startAdornment}
        </Box>
      ) : null}
      {children}
    </MenuItem>
  );

  if (!tooltipProps) {
    return item;
  }

  return (
    <Tooltip title={tooltipProps.title} placement={tooltipProps.placement}>
      <Box component="span" sx={{ display: 'block' }}>
        {item}
      </Box>
    </Tooltip>
  );
};
