import { Chip, StatusChip } from '@/design-system';
import type { NodeStatus, ResourceOffering } from '@/api/types';

export const NodeStatusChip = ({ status }: { status: NodeStatus }) => {
  if (status === 'ready') {
    return (
      <StatusChip
        label="Ready"
        color="success"
        size="small"
        testId="node-status-ready"
      />
    );
  }
  if (status === 'draining') {
    return (
      <StatusChip
        label="Draining"
        color="warning"
        size="small"
        testId="node-status-draining"
      />
    );
  }
  return (
    <StatusChip
      label="Not ready"
      color="error"
      size="small"
      testId="node-status-not-ready"
    />
  );
};

export const ResourceOfferingChip = ({
  offering,
}: {
  offering: ResourceOffering;
}) =>
  offering === 'spot' ? (
    <Chip color="indigo" variant="solid" radius="full" testId="offering-spot">
      SPOT
    </Chip>
  ) : (
    <Chip
      color="blue"
      variant="solid"
      radius="full"
      testId="offering-on-demand"
    >
      ON-DEMAND
    </Chip>
  );
