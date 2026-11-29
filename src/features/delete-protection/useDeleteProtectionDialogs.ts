import { useRef } from 'react';

import { useModal } from 'mui-modal-provider';

import type { CastNode } from '@/api/types';

import { DeleteNodeDialog } from './dialogs/DeleteNodeDialog';
import { DeleteProtectedNodeDialog } from './dialogs/DeleteProtectedNodeDialog';
import { DisableDeleteProtectionDialog } from './dialogs/DisableDeleteProtectionDialog';
import { EnableDeleteProtectionDialog } from './dialogs/EnableDeleteProtectionDialog';

type ModalInstance = { destroy: () => void };

/**
 * Imperative dialog helpers, mirroring the console's `use*Dialog` hooks
 * (mui-modal-provider `showModal` + `useModal`).
 */
export const useDeleteProtectionDialogs = (clusterId: string) => {
  const { showModal } = useModal();
  const instanceRef = useRef<ModalInstance | null>(null);

  const openDeleteNodeDialog = (
    node: CastNode,
    onDeleted?: (deletedNode: CastNode) => void
  ) => {
    const DialogComponent = node.deleteProtection
      ? DeleteProtectedNodeDialog
      : DeleteNodeDialog;

    instanceRef.current = showModal(DialogComponent, {
      node,
      clusterId,
      onDeleted,
      onClose: () => instanceRef.current?.destroy(),
    });
  };

  const openEnableDialog = (node: CastNode) => {
    instanceRef.current = showModal(EnableDeleteProtectionDialog, {
      node,
      onClose: () => instanceRef.current?.destroy(),
    });
  };

  const openDisableDialog = (node: CastNode) => {
    instanceRef.current = showModal(DisableDeleteProtectionDialog, {
      node,
      onClose: () => instanceRef.current?.destroy(),
    });
  };

  return { openDeleteNodeDialog, openEnableDialog, openDisableDialog };
};
