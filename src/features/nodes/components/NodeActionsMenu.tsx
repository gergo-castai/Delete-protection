import { EntityAction, EntityActions, Icons, notify } from '@/design-system';
import type { CastNode } from '@/api/types';

import { DELETE_PROTECTION_COPY } from '@/features/delete-protection/constants';

type Props = {
  node: CastNode;
  onDelete: (node: CastNode) => void;
  onEnableProtection?: (node: CastNode) => void;
  onDisableProtection?: (node: CastNode) => void;
  /**
   * `list` mirrors the node table design: only Drain and Delete.
   * `details` adds the Enable/Disable delete protection entry.
   */
  variant?: 'list' | 'details';
};

/**
 * Actions menu for a node. Delete stays available for protected nodes — the
 * confirm dialog enforces the acknowledgment instead of hiding the action.
 * Delete protection itself is only managed from the node details menu.
 */
export const NodeActionsMenu = ({
  node,
  onDelete,
  onEnableProtection,
  onDisableProtection,
  variant = 'list',
}: Props) => {
  const showProtectionActions =
    variant === 'details' && (onEnableProtection || onDisableProtection);

  return (
    <EntityActions
      testId={`node-actions-${node.id}`}
      triggerButtonProps={{
        'aria-label': `Actions for ${node.name}`,
      }}
    >
      <EntityAction
        startAdornment={<Icons.HourglassSimpleLow size={16} />}
        onClick={() =>
          notify.info(`Draining ${node.name} is simulated in this prototype.`)
        }
        testId="node-drain-action"
      >
        {DELETE_PROTECTION_COPY.drainNode}
      </EntityAction>

      {showProtectionActions ? (
        node.deleteProtection ? (
          <EntityAction
            startAdornment={<Icons.LockKey size={16} />}
            onClick={() => onDisableProtection?.(node)}
            testId="node-disable-delete-protection-action"
          >
            {DELETE_PROTECTION_COPY.disableAction}
          </EntityAction>
        ) : (
          <EntityAction
            startAdornment={<Icons.Lock size={16} />}
            onClick={() => onEnableProtection?.(node)}
            testId="node-enable-delete-protection-action"
          >
            {DELETE_PROTECTION_COPY.enableAction}
          </EntityAction>
        )
      ) : null}

      <EntityAction
        startAdornment={<Icons.TrashSimple size={16} />}
        onClick={() => onDelete(node)}
        disruptive
        testId="node-delete-action"
      >
        {DELETE_PROTECTION_COPY.deleteNode}
      </EntityAction>
    </EntityActions>
  );
};
