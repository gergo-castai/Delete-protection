import { forwardRef, useEffect } from 'react';
import type { ReactNode } from 'react';

import { Box } from '@mui/material';
import { SnackbarProvider, useSnackbar } from 'notistack';
import type { CustomContentProps, OptionsObject, VariantType } from 'notistack';

import { IconButton } from './IconButton';
import { Icons } from './icons';
import { Typography } from './Typography';
import { tokens } from '../tokens';

const variantAccent: Record<
  VariantType,
  { background: string; color: string; icon: ReactNode }
> = {
  success: {
    background: tokens.color.bg.successStrong,
    color: tokens.color.fg.onSuccessStrong,
    icon: <Icons.Check size={20} weight="bold" />,
  },
  warning: {
    background: tokens.color.bg.warningStrong,
    color: tokens.color.fg.onWarningStrong,
    icon: <Icons.Warning size={20} weight="bold" />,
  },
  error: {
    background: tokens.color.bg.errorStrong,
    color: tokens.color.fg.onErrorStrong,
    icon: <Icons.WarningCircle size={20} weight="bold" />,
  },
  info: {
    background: tokens.color.bg.infoStrong,
    color: tokens.color.fg.onInfoStrong,
    icon: <Icons.Info size={20} weight="bold" />,
  },
  default: {
    background: tokens.color.palette.grey600,
    color: tokens.color.fg.onInverse,
    icon: <Icons.Info size={20} weight="bold" />,
  },
};

const NotificationSnackbar = forwardRef<HTMLDivElement, CustomContentProps>(
  ({ id, message, variant, action }, ref) => {
    const { closeSnackbar } = useSnackbar();
    const accent = variantAccent[variant] ?? variantAccent.default;
    const actionNode = typeof action === 'function' ? action(id) : action;

    return (
      <Box
        ref={ref}
        sx={{
          display: 'flex',
          alignItems: 'center',
          width: '100%',
          minHeight: 56,
          backgroundColor: tokens.color.bg.surfaceInverse,
          color: tokens.color.fg.onInverse,
          borderRadius: tokens.radius.sm,
          boxShadow: tokens.shadow.dropdown,
          overflow: 'hidden',
          pointerEvents: 'auto',
        }}
      >
        <Box
          aria-hidden="true"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            alignSelf: 'stretch',
            width: 56,
            flexShrink: 0,
            backgroundColor: accent.background,
            color: accent.color,
          }}
        >
          {accent.icon}
        </Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            padding: '8px 12px 8px 16px',
            flexGrow: 1,
          }}
        >
          <Typography
            variant="P14R"
            component="div"
            sx={{ color: 'inherit', whiteSpace: 'pre-line' }}
          >
            {message}
          </Typography>
          {actionNode ? (
            <Box sx={{ display: 'flex', alignItems: 'center', ml: 'auto' }}>
              {actionNode}
            </Box>
          ) : null}
          <IconButton
            size="sm"
            aria-label="Dismiss notification"
            onClick={() => closeSnackbar(id)}
            testId="snackbar-close"
            sx={{
              ml: actionNode ? 0 : 'auto',
              color: tokens.color.fg.secondaryOnInverse,
              opacity: 0.7,
              '&:hover': {
                opacity: 1,
                backgroundColor: 'transparent',
                color: tokens.color.fg.onInverse,
              },
            }}
          >
            <Icons.X size={14} weight="bold" />
          </IconButton>
        </Box>
      </Box>
    );
  }
);

NotificationSnackbar.displayName = 'NotificationSnackbar';

export const SnackbarsProvider = ({ children }: { children: ReactNode }) => (
  <SnackbarProvider
    maxSnack={3}
    autoHideDuration={4000}
    preventDuplicate
    anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
    Components={{
      success: NotificationSnackbar,
      warning: NotificationSnackbar,
      error: NotificationSnackbar,
      info: NotificationSnackbar,
      default: NotificationSnackbar,
    }}
    style={{ pointerEvents: 'none' }}
  >
    {children}
  </SnackbarProvider>
);

let useSnackbarRef: ReturnType<typeof useSnackbar> | undefined;

/**
 * Captures the notistack context once, so non-React call sites (API error
 * handlers, mutation callbacks) can raise notifications like the Cast console
 * `notify` helper.
 */
export const SnackbarUtilsConfigurator = () => {
  const snackbar = useSnackbar();

  useEffect(() => {
    useSnackbarRef = snackbar;
  }, [snackbar]);

  return null;
};

const notification = (
  message: ReactNode,
  options: OptionsObject<VariantType> = {}
) => {
  useSnackbarRef?.enqueueSnackbar(message, {
    preventDuplicate: true,
    autoHideDuration: 4000,
    ...options,
  });
};

export const notify = {
  success(message: ReactNode, options?: OptionsObject<'success'>) {
    notification(message, { variant: 'success', ...options });
  },
  warning(message: ReactNode, options?: OptionsObject<'warning'>) {
    notification(message, { variant: 'warning', ...options });
  },
  info(message: ReactNode, options?: OptionsObject<'info'>) {
    notification(message, { variant: 'info', ...options });
  },
  error(message: ReactNode, options?: OptionsObject<'error'>) {
    notification(message, { variant: 'error', ...options });
  },
};
