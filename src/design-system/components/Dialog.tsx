import { useId } from 'react';
import type { ReactNode, Ref } from 'react';

import { Box, Dialog as MuiDialog, DialogContent } from '@mui/material';

import { IconButton } from './IconButton';
import { Icons } from './icons';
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
    sx={{ position: 'absolute', top: 20, right: 20 }}
  >
    <Icons.X size={16} weight="bold" />
  </IconButton>
);

/**
 * Dialog shell mirroring `DialogV2` from the Cast design system:
 * header (title + metadata + close), scrollable body and a footer with
 * right-aligned actions.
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
          maxWidth: `calc(100vw - 32px)`,
          margin: '32px 16px',
          borderRadius: '10px',
          border: `1px solid ${tokens.color.border.neutral}`,
          backgroundColor: tokens.color.bg.surface,
          backgroundImage: 'none',
          boxShadow: tokens.shadow.dialog,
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
          gap: '4px',
          padding: '20px 24px 0',
        }}
      >
        <Box
          id={titleId}
          component="h2"
          sx={{
            margin: 0,
            paddingRight: '32px',
            fontFamily: tokens.typography.fontFamilyHeading,
            fontWeight: 900,
            fontSize: '24px',
            lineHeight: '32px',
            color: tokens.color.fg.primary,
          }}
        >
          {title}
        </Box>
        {metadata ? (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              color: tokens.color.fg.secondary,
            }}
          >
            {metadata}
          </Box>
        ) : null}
        <CloseDialogButton onClick={onClose} disabled={busy} />
      </Box>
      <DialogContent
        sx={{
          padding: '16px 24px 0',
          overflowY: 'visible',
        }}
      >
        {children}
      </DialogContent>
      {footer ? (
        <Box
          component="footer"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '16px',
            padding: '20px 24px 24px',
          }}
          ref={initialFocusRef}
        >
          {footer}
        </Box>
      ) : null}
    </MuiDialog>
  );
};
