import { useState } from 'react';

import { Banner, Button, Dialog, notify } from '@/design-system';
import type { CastNode } from '@/api/types';
import { parseApiError } from '@/api/client';
import { useSetDeleteProtectionMutation } from '@/hooks/mutations';

import { DELETE_PROTECTION_COPY } from '../constants';
import { DialogNodeMetadata } from '../components/DialogNodeMetadata';
import { ImpactCard } from '../components/ImpactCard';

export type EnableDeleteProtectionDialogProps = {
  node: CastNode;
  onClose: () => void;
};

/**
 * Confirmation for enabling delete protection. Explains the autoscaler
 * impact before the setting is turned on (design decision v2).
 */
export const EnableDeleteProtectionDialog = ({
  node,
  onClose,
}: EnableDeleteProtectionDialogProps) => {
  const [error, setError] = useState<string | null>(null);
  const mutation = useSetDeleteProtectionMutation();
  const isBusy = mutation.isPending;

  const handleEnable = () => {
    setError(null);
    mutation.mutate(
      { nodeId: node.id, enabled: true },
      {
        onSuccess: () => {
          notify.success(DELETE_PROTECTION_COPY.enabledSnackbar);
          onClose();
        },
        onError: (mutationError) => {
          setError(
            parseApiError(
              mutationError,
              'Failed to enable delete protection. Try again.'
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
      title={DELETE_PROTECTION_COPY.enableTitle}
      metadata={<DialogNodeMetadata nodeName={node.name} />}
      testId="enable-delete-protection-dialog"
      footer={
        <>
          <Button
            variant="secondary"
            size="md"
            onClick={onClose}
            disabled={isBusy}
            autoFocus
            testId="cancel-enable-delete-protection"
          >
            {DELETE_PROTECTION_COPY.cancel}
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={handleEnable}
            loading={isBusy}
            testId="confirm-enable-delete-protection"
          >
            {DELETE_PROTECTION_COPY.enableConfirm}
          </Button>
        </>
      }
    >
      <Banner
        variant="info"
        title={DELETE_PROTECTION_COPY.enableBannerTitle}
        testId="enable-delete-protection-banner"
      >
        {DELETE_PROTECTION_COPY.enableBannerBody}
      </Banner>

      {error ? (
        <Banner variant="error" title={DELETE_PROTECTION_COPY.enableErrorTitle}>
          {error}
        </Banner>
      ) : null}

      <ImpactCard
        heading={DELETE_PROTECTION_COPY.enableImpactHeading}
        items={DELETE_PROTECTION_COPY.enableImpactItems}
        testId="enable-impact-card"
      />
    </Dialog>
  );
};
