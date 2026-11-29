import { useState } from 'react';

import { Banner, Button, Dialog, notify } from '@/design-system';
import type { CastNode } from '@/api/types';
import { parseApiError } from '@/api/client';
import { useSetDeleteProtectionMutation } from '@/hooks/mutations';

import { DELETE_PROTECTION_COPY } from '../constants';
import { DialogNodeMetadata } from '../components/DialogNodeMetadata';
import { ImpactCard } from '../components/ImpactCard';

export type DisableDeleteProtectionDialogProps = {
  node: CastNode;
  onClose: () => void;
};

/**
 * Confirmation for disabling delete protection, because the autoscaler may
 * then remove the node as part of its optimisation. Cancel keeps protection on.
 */
export const DisableDeleteProtectionDialog = ({
  node,
  onClose,
}: DisableDeleteProtectionDialogProps) => {
  const [error, setError] = useState<string | null>(null);
  const mutation = useSetDeleteProtectionMutation();
  const isBusy = mutation.isPending;

  const handleDisable = () => {
    setError(null);
    mutation.mutate(
      { nodeId: node.id, enabled: false },
      {
        onSuccess: () => {
          notify.success(DELETE_PROTECTION_COPY.disabledSnackbar);
          onClose();
        },
        onError: (mutationError) => {
          setError(
            parseApiError(
              mutationError,
              'Failed to disable delete protection. Try again.'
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
      title={DELETE_PROTECTION_COPY.disableTitle}
      metadata={<DialogNodeMetadata nodeName={node.name} />}
      testId="disable-delete-protection-dialog"
      footer={
        <>
          <Button
            variant="secondary"
            size="md"
            onClick={onClose}
            disabled={isBusy}
            autoFocus
            testId="cancel-disable-delete-protection"
          >
            {DELETE_PROTECTION_COPY.cancel}
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={handleDisable}
            loading={isBusy}
            testId="confirm-disable-delete-protection"
          >
            {DELETE_PROTECTION_COPY.disableConfirm}
          </Button>
        </>
      }
    >
      <Banner
        variant="warning"
        title={DELETE_PROTECTION_COPY.disableBannerTitle}
        testId="disable-delete-protection-banner"
      >
        {DELETE_PROTECTION_COPY.disableBannerBody}
      </Banner>

      {error ? (
        <Banner
          variant="error"
          title={DELETE_PROTECTION_COPY.disableErrorTitle}
        >
          {error}
        </Banner>
      ) : null}

      <ImpactCard
        heading={DELETE_PROTECTION_COPY.disableImpactHeading}
        items={DELETE_PROTECTION_COPY.deleteImpactItems}
        testId="disable-impact-card"
      />
    </Dialog>
  );
};
