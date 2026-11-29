import { useId } from 'react';
import type { ReactNode, Ref } from 'react';

import { Box, Dialog as MuiDialog, DialogContent } from '@mui/material';

import { IconButton } from './IconButton';
import { Icons } from './icons';
import { Typography } from './Typography';
import { tokens } from '../tokens';

export type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  metadata?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
  testId?: string;
  /** Prevents closing on backdrop click / Escape (used while a request runs). */
  busy?: boolean;
  initialFocusRef?: Ref<HTMLElement>;
};

export const CloseDialogButton = ({
  onClick,
  disabled,
}: {
  onClick: () => void;
  disabled?: boolean;
}) => (
  <IconButton
    size="sm"
    aria-label="Close dialog"
    onClick={onClick}
    disabled={disabled}
    testId="dialog-close-button"
    sx={{
      position: 'absolute',
      top: 16,
      right: 16,
      width: 28,
      height: 28,
    }}
  >
    <Icons.X size={16} weight="bold" />
  </IconButton>
);

/**
 * Dialog shell mirroring `DialogV2` from the Cast design system.
 *
 * Metrics follow the design frames: 560px wide, 10px radius, 84px header
 * (16/16/16/24 padding, 20/28 title + 24px metadata), content with 24px
 * horizontal padding and 16px gaps, and a 72px footer (20/24 padding,
 * 12px gap between actions).
 */
export const Dialog = ({
  open,
  onClose,
  title,
  metadata,
  children,
  footer,
  width = 560,
  testId,
  busy = false,
  initialFocusRef,
}: DialogProps) => {
  const titleId = useId();

  return (
    <MuiDialog
      open={open}
      onClose={(_, reason) => {
        if (busy) {
          return;
        }
        if (reason === 'backdropClick' || reason === 'escapeKeyDown') {
          onClose();
        }
      }}
      aria-labelledby={titleId}
      data-testid={testId}
      PaperProps={{
        sx: {
          width,
          maxWidth: 'calc(100vw - 32px)',
          margin: '32px 16px',
          borderRadius: '10px',
          backgroundColor: tokens.color.bg.surface,
          backgroundImage: 'none',
          boxShadow: `inset 0 0 0 1px ${tokens.color.border.neutral}, ${tokens.shadow.dialog}`,
          overflow: 'hidden',
        },
      }}
      slotProps={{
        backdrop: {
          sx: {
            backgroundColor: 'rgba(252, 252, 254, 0.82)',
            backdropFilter: 'blur(2px)',
          },
        },
      }}
    >
      <Box
        component="header"
        sx={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          padding: '16px 16px 16px 24px',
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Typography
            id={titleId}
            component="h2"
            variant="P20B"
            sx={{
              color: tokens.color.fg.primary,
              paddingRight: '32px',
              margin: 0,
            }}
          >
            {title}
          </Typography>
          {metadata ? (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                minHeight: 24,
                color: tokens.color.fg.secondary,
              }}
            >
              {metadata}
            </Box>
          ) : null}
        </Box>
        <CloseDialogButton onClick={onClose} disabled={busy} />
      </Box>
      <DialogContent sx={{ padding: '0 24px', overflowY: 'visible' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {children}
        </Box>
      </DialogContent>
      {footer ? (
        <Box
          component="footer"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '12px',
            padding: '20px 24px',
          }}
          ref={initialFocusRef}
        >
          {footer}
        </Box>
      ) : null}
    </MuiDialog>
  );
};
