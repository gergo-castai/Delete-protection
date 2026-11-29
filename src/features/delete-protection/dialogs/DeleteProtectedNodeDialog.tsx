import { useState } from 'react';

import { Box } from '@mui/material';

import {
  Banner,
  Button,
  Checkbox,
  Dialog,
  notify,
  Typography,
  tokens,
} from '@/design-system';
import type { CastNode } from '@/api/types';
import { parseApiError } from '@/api/client';
import { useDeleteNodeMutation } from '@/hooks/mutations';

import { DELETE_PROTECTION_COPY } from '../constants';
import { DeletedNodeNotification } from '../components/DeletedNodeNotification';
import { DialogNodeMetadata } from '../components/DialogNodeMetadata';
import { ImpactCard } from '../components/ImpactCard';

export type DeleteProtectedNodeDialogProps = {
  node: CastNode;
  clusterId: string;
  onClose: () => void;
  onDeleted?: (node: CastNode) => void;
};

/**
 * Destructive confirmation for deleting a node that is delete protected.
 * The acknowledge checkbox gates the destructive button; Cancel holds focus
 * by default so a stray Enter never deletes a node.
 */
export const DeleteProtectedNodeDialog = ({
  node,
  clusterId,
  onClose,
  onDeleted,
}: DeleteProtectedNodeDialogProps) => {
  const [acknowledged, setAcknowledged] = useState(false);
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
      title={DELETE_PROTECTION_COPY.deleteTitle}
      metadata={<DialogNodeMetadata nodeName={node.name} />}
      testId="delete-protected-node-dialog"
      footer={
        <>
          <Button
            variant="secondary"
            size="md"
            onClick={onClose}
            disabled={isBusy}
            autoFocus
            testId="cancel-delete-protected-node"
          >
            {DELETE_PROTECTION_COPY.cancel}
          </Button>
          <Button
            variant="danger"
            size="md"
            onClick={handleDelete}
            disabled={!acknowledged}
            loading={isBusy}
            testId="confirm-delete-protected-node"
          >
            {DELETE_PROTECTION_COPY.deleteNode}
          </Button>
        </>
      }
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <Banner
          variant="warning"
          title={DELETE_PROTECTION_COPY.deleteBannerTitle}
          testId="delete-protection-banner"
        >
          {DELETE_PROTECTION_COPY.deleteBannerBody}
        </Banner>

        {error ? (
          <Banner
            variant="error"
            title={DELETE_PROTECTION_COPY.deleteErrorTitle}
          >
            {error}
          </Banner>
        ) : null}

        <ImpactCard
          heading={DELETE_PROTECTION_COPY.deleteImpactHeading}
          items={DELETE_PROTECTION_COPY.deleteImpactItems}
          testId="delete-impact-card"
        />

        <Box
          component="label"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            minHeight: 22,
            cursor: isBusy ? 'not-allowed' : 'pointer',
            color: tokens.color.fg.primary,
          }}
        >
          <Checkbox
            checked={acknowledged}
            onChange={(event) => setAcknowledged(event.target.checked)}
            disabled={isBusy}
            testId="acknowledge-delete-protection"
          />
          <Typography variant="P14R" component="span">
            {DELETE_PROTECTION_COPY.acknowledgeLabel}
          </Typography>
        </Box>
      </Box>
    </Dialog>
  );
};
