import { useState } from 'react';

import { Banner, Button, Dialog, notify, Typography } from '@/design-system';
import type { CastNode } from '@/api/types';
import { parseApiError } from '@/api/client';
import { useDeleteNodeMutation } from '@/hooks/mutations';

import { DELETE_PROTECTION_COPY } from '../constants';
import { DeletedNodeNotification } from '../components/DeletedNodeNotification';
import { DialogNodeMetadata } from '../components/DialogNodeMetadata';

export type DeleteNodeDialogProps = {
  node: CastNode;
  clusterId: string;
  onClose: () => void;
  onDeleted?: (node: CastNode) => void;
};

/**
 * Standard delete confirmation for unprotected nodes — unchanged from today's
 * console behaviour, as specified in the design notes.
 */
export const DeleteNodeDialog = ({
  node,
  clusterId,
  onClose,
  onDeleted,
}: DeleteNodeDialogProps) => {
  const [error, setError] = useState<string | null>(null);
  const deleteMutation = useDeleteNodeMutation();
  const isBusy = deleteMutation.isPending;

  const handleDelete = () => {
    setError(null);
    deleteMutation.mutate(
      { nodeId: node.id, acknowledged: true },
      {
        onSuccess: () => {
          notify.success(
            <DeletedNodeNotification
              auditLogHref={`/clusters/${clusterId}/audit-log`}
            />
          );
          onDeleted?.(node);
          onClose();
        },
        onError: (mutationError) => {
          setError(
            parseApiError(
              mutationError,
              'Failed to delete the node. Try again.'
            )
          );
        },
      }
    );
  };

  return (
    <Dialog
      open
      onClose={onClose}
      busy={isBusy}
      width={440}
      title={DELETE_PROTECTION_COPY.standardDeleteTitle}
      metadata={<DialogNodeMetadata nodeName={node.name} />}
      testId="delete-node-dialog"
      footer={
        <>
          <Button
            variant="secondary"
            size="md"
            onClick={onClose}
            disabled={isBusy}
            autoFocus
            testId="cancel-delete-node"
          >
            {DELETE_PROTECTION_COPY.cancel}
          </Button>
          <Button
            variant="danger"
            size="md"
            onClick={handleDelete}
            loading={isBusy}
            testId="confirm-delete-node"
          >
            {DELETE_PROTECTION_COPY.deleteNode}
          </Button>
        </>
      }
    >
      <Typography variant="P14R" sx={{ color: 'text.secondary' }}>
        {DELETE_PROTECTION_COPY.standardDeleteBody}
      </Typography>
      {error ? (
        <Banner variant="error" title="Couldn’t delete the node">
          {error}
        </Banner>
      ) : null}
    </Dialog>
  );
};
