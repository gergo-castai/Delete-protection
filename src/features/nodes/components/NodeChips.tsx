import { Chip } from '@/design-system';
import type { NodeStatus, ResourceOffering } from '@/api/types';

export const NodeStatusChip = ({ status }: { status: NodeStatus }) => {
  if (status === 'ready') {
    return (
      <Chip color="success" testId="node-status-ready">
        Ready
      </Chip>
    );
  }
  if (status === 'draining') {
    return (
      <Chip color="warning" testId="node-status-draining">
        Draining
      </Chip>
    );
  }
  return (
    <Chip color="error" testId="node-status-not-ready">
      Not ready
    </Chip>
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
