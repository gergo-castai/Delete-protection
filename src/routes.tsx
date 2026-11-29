import { Navigate, Route, Routes } from 'react-router-dom';

import { Link as RouterLink } from 'react-router-dom';

import { Box } from '@mui/material';

import { EmptyState, Icons } from '@/design-system';
import { CLUSTER } from '@/api/fixtures';
import NodesPage from '@/pages/NodesPage';
import NodeDetailsPage from '@/pages/NodeDetailsPage';
import AuditLogPage from '@/pages/AuditLogPage';
import { Page } from '@/main-layout/AppShell';

const NotFoundPage = () => (
  <Page>
    <EmptyState
      icon={<Icons.WarningCircle size={24} />}
      title="Page not found"
      description="This route is not part of the Delete Protection prototype."
      action={
        <Box
          component={RouterLink}
          to={`/clusters/${CLUSTER.id}/nodes`}
          sx={{ color: 'primary.main', fontSize: '14px' }}
        >
          Go to nodes
        </Box>
      }
    />
  </Page>
);

export const AppRoutes = () => (
  <Routes>
    <Route
      path="/"
      element={<Navigate to={`/clusters/${CLUSTER.id}/nodes`} replace />}
    />
    <Route
      path="/clusters"
      element={<Navigate to={`/clusters/${CLUSTER.id}/nodes`} replace />}
    />
    <Route path="/clusters/:clusterId/nodes" element={<NodesPage />} />
    <Route
      path="/clusters/:clusterId/nodes/:nodeId"
      element={<NodeDetailsPage />}
    />
    <Route path="/clusters/:clusterId/audit-log" element={<AuditLogPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
);
