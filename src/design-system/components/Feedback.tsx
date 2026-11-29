import type { ReactNode } from 'react';

import { Box, Skeleton as MuiSkeleton } from '@mui/material';

import { Button } from './Button';
import { Icons } from './icons';
import { Typography } from './Typography';
import { tokens } from '../tokens';

export const Skeleton = ({
  width = '100%',
  height = 16,
}: {
  width?: number | string;
  height?: number | string;
}) => <MuiSkeleton width={width} height={height} variant="rounded" />;

type EmptyStateProps = {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  testId?: string;
};

export const EmptyState = ({
  title,
  description,
  icon,
  action,
  testId,
}: EmptyStateProps) => (
  <Box
    data-testid={testId}
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      gap: '8px',
      padding: '48px 24px',
    }}
  >
    <Box
      aria-hidden="true"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 48,
        height: 48,
        borderRadius: '50%',
        backgroundColor: tokens.color.palette.grey100,
        color: tokens.color.fg.secondary,
        mb: '8px',
      }}
    >
      {icon ?? <Icons.Cube size={24} weight="regular" />}
    </Box>
    <Typography variant="P16B" component="p">
      {title}
    </Typography>
    {description ? (
      <Typography
        variant="P14R"
        component="div"
        sx={{ color: tokens.color.fg.secondary, maxWidth: 420 }}
      >
        {description}
      </Typography>
    ) : null}
    {action ? <Box sx={{ mt: '8px' }}>{action}</Box> : null}
  </Box>
);

export const FailedToLoad = ({
  title = 'Failed to load',
  description = 'Something went wrong. Check your connection and try again.',
  onRetry,
  testId = 'failed-to-load',
}: {
  title?: string;
  description?: ReactNode;
  onRetry?: () => void;
  testId?: string;
}) => (
  <EmptyState
    testId={testId}
    title={title}
    description={description}
    icon={<Icons.WarningCircle size={24} weight="regular" />}
    action={
      onRetry ? (
        <Button variant="secondary" size="md" onClick={onRetry}>
          Try again
        </Button>
      ) : undefined
    }
  />
);
