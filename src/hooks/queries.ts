import { useQuery } from '@tanstack/react-query';

import { api } from '@/api/client';
import { useDemoSettings } from '@/api/demoStore';

export const queryKeys = {
  nodes: ['nodes'] as const,
  node: (nodeId: string) => ['nodes', nodeId] as const,
  auditEvents: ['audit-events'] as const,
};

export const useNodesQuery = () => {
  const { scenario } = useDemoSettings();

  return useQuery({
    queryKey: [...queryKeys.nodes, scenario],
    queryFn: api.getNodes,
  });
};

export const useNodeQuery = (nodeId: string | undefined) => {
  const { scenario } = useDemoSettings();

  return useQuery({
    queryKey: [...queryKeys.node(nodeId ?? ''), scenario],
    queryFn: () => api.getNode(nodeId ?? ''),
    enabled: Boolean(nodeId),
  });
};

export const useAuditEventsQuery = () =>
  useQuery({
    queryKey: queryKeys.auditEvents,
    queryFn: api.getAuditEvents,
  });
