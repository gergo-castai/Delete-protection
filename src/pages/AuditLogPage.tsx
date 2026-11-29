import { Link as RouterLink, useParams } from 'react-router-dom';

import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@mui/material';

import {
  Chip,
  EmptyState,
  FailedToLoad,
  Icons,
  Skeleton,
  SurfaceCard,
  Typography,
  tokens,
} from '@/design-system';
import type { AuditEvent } from '@/api/types';
import { useAuditEventsQuery } from '@/hooks/queries';
import { Page, PageHeader } from '@/main-layout/AppShell';

const eventLabel: Record<AuditEvent['type'], string> = {
  'node.deleted': 'Node deleted',
  'node.delete_protection.enabled': 'Delete protection enabled',
  'node.delete_protection.disabled': 'Delete protection disabled',
};

const eventColor = (type: AuditEvent['type']) => {
  if (type === 'node.deleted') {
    return 'error' as const;
  }
  return type === 'node.delete_protection.enabled'
    ? ('success' as const)
    : ('warning' as const);
};

const formatTimestamp = (value: string) =>
  new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'medium',
    timeZone: 'UTC',
  }).format(new Date(value));

const AuditLogPage = () => {
  const { clusterId = 'prod-us' } = useParams();
  const { data, isLoading, isError, refetch } = useAuditEventsQuery();

  return (
    <Page>
      <PageHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Icons.ClockCounterClockwise
              size={24}
              aria-hidden="true"
              style={{ color: tokens.color.fg.secondary }}
            />
            <Typography variant="H3" component="h1">
              Audit log
            </Typography>
          </Box>
        }
        meta={
          <Typography variant="P12R" sx={{ color: 'text.secondary' }}>
            Delete protection changes and node deletions are recorded here.
          </Typography>
        }
        actions={
          <Box
            component={RouterLink}
            to={`/clusters/${clusterId}/nodes`}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              height: 32,
              padding: '0 12px',
              borderRadius: tokens.radius.sm,
              backgroundColor: tokens.color.action.secondary,
              color: tokens.color.fg.onSecondary,
              fontFamily: tokens.typography.fontFamilyBody,
              fontSize: '14px',
              fontWeight: 600,
              textDecoration: 'none',
              '&:hover': {
                backgroundColor: tokens.color.action.secondaryHover,
              },
            }}
          >
            Back to nodes
          </Box>
        }
      />

      <SurfaceCard padding="0" testId="audit-log-card">
        {isLoading ? (
          <Box
            sx={{
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <Skeleton height={20} />
            <Skeleton height={20} />
            <Skeleton height={20} />
          </Box>
        ) : isError ? (
          <FailedToLoad
            title="Failed to load the audit log"
            onRetry={() => void refetch()}
          />
        ) : !data || data.length === 0 ? (
          <EmptyState
            icon={<Icons.ClockCounterClockwise size={24} />}
            title="No audit events yet"
            description="Enable or disable delete protection, or delete a node, to see events here."
          />
        ) : (
          <Box sx={{ overflowX: 'auto' }}>
            <Table aria-label="Audit log events" sx={{ minWidth: 760 }}>
              <TableHead>
                <TableRow>
                  {['Timestamp', 'Event', 'Node', 'Actor', 'Details'].map(
                    (label) => (
                      <TableCell
                        key={label}
                        scope="col"
                        sx={{
                          height: 36,
                          padding: '0 16px',
                          borderBottom: `1px solid ${tokens.color.border.neutral}`,
                          color: tokens.color.fg.secondary,
                          fontSize: '10px',
                          fontWeight: 700,
                          letterSpacing: '0.04em',
                          textTransform: 'uppercase',
                          fontFamily: tokens.typography.fontFamilyBody,
                        }}
                      >
                        {label}
                      </TableCell>
                    )
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {data.map((event) => (
                  <TableRow key={event.id} hover>
                    <TableCell
                      sx={{
                        height: 44,
                        padding: '0 16px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <Typography variant="P12R">
                        {formatTimestamp(event.timestamp)}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ height: 44, padding: '0 16px' }}>
                      <Chip color={eventColor(event.type)}>
                        {eventLabel[event.type]}
                      </Chip>
                    </TableCell>
                    <TableCell sx={{ height: 44, padding: '0 16px' }}>
                      <Typography variant="P12M">{event.nodeName}</Typography>
                    </TableCell>
                    <TableCell sx={{ height: 44, padding: '0 16px' }}>
                      {event.actor}
                    </TableCell>
                    <TableCell sx={{ height: 44, padding: '0 16px' }}>
                      <Typography
                        variant="P12R"
                        sx={{ color: tokens.color.fg.secondary }}
                      >
                        {event.message}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        )}
      </SurfaceCard>
    </Page>
  );
};

export default AuditLogPage;
