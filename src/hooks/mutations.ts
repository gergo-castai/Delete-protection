import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/api/client';
import { queryKeys } from './queries';

/** Invalidate every server-state slice touched by node mutations. */
const useInvalidateNodeData = () => {
  const queryClient = useQueryClient();

  return (nodeId?: string) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.nodes });
    queryClient.invalidateQueries({ queryKey: queryKeys.auditEvents });
    if (nodeId) {
      queryClient.invalidateQueries({ queryKey: queryKeys.node(nodeId) });
    }
  };
};

export const useDeleteNodeMutation = () => {
  const invalidate = useInvalidateNodeData();

  return useMutation({
    mutationFn: ({
      nodeId,
      acknowledged,
    }: {
      nodeId: string;
      acknowledged: boolean;
    }) => api.deleteNode(nodeId, { acknowledged }),
    onSuccess: (node) => invalidate(node.id),
  });
};

export const useSetDeleteProtectionMutation = () => {
  const invalidate = useInvalidateNodeData();

  return useMutation({
    mutationFn: ({ nodeId, enabled }: { nodeId: string; enabled: boolean }) =>
      api.setDeleteProtection(nodeId, enabled),
    onSuccess: (node) => invalidate(node.id),
  });
};
