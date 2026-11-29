export const DELETE_PROTECTION_COPY = {
  cancel: 'Cancel',
  deleteNode: 'Delete node',
  drainNode: 'Drain node',
  enableAction: 'Enable delete protection',
  disableAction: 'Disable delete protection',

  deleteTitle: 'Delete protected node?',
  deleteBannerTitle: 'This node is protected from deletion',
  deleteBannerBody:
    'Delete protection is on to prevent accidental deletion. Continuing will override it and delete the node. This can’t be undone.',
  deleteImpactHeading: 'Deleting this node will:',
  deleteImpactItems: [
    'Drain the node and reschedule its workloads',
    'Permanently erase any data stored on the node',
    'Release its capacity (getting it back can take hours, e.g. ~4h on OCI)',
  ],
  acknowledgeLabel:
    'I understand this node is delete protected and want to delete it',
  deleteErrorTitle: 'Couldn’t delete the node',
  deletedSnackbar: 'Node deleted',
  auditLogLink: 'View audit log',

  enableTitle: 'Enable delete protection?',
  enableBannerTitle: 'The autoscaler won’t remove this node',
  enableBannerBody:
    'While delete protection is enabled, the autoscaler won’t try to remove this node as part of its optimization process.',
  enableImpactHeading: 'While delete protection is on:',
  enableImpactItems: [
    'Deleting it manually needs an extra acknowledgment',
    'You can disable protection at any time from the ⋯ menu',
  ],
  enableConfirm: 'Enable',
  enabledSnackbar: 'Delete protection enabled',
  enableErrorTitle: 'Couldn’t enable delete protection',

  disableTitle: 'Disable delete protection?',
  disableBannerTitle: 'The autoscaler may remove this node',
  disableBannerBody:
    'Without delete protection, the autoscaler can remove this node as part of its optimization process. Node removal can’t be undone.',
  disableImpactHeading: 'If the autoscaler removes this node, it will:',
  disableConfirm: 'Disable',
  disabledSnackbar: 'Delete protection disabled',
  disableErrorTitle: 'Couldn’t disable delete protection',

  standardDeleteTitle: 'Delete node?',
  standardDeleteBody:
    'The node will be drained and deleted. Depending on your application configuration, this action may cause downtime.',

  lockListTooltip: 'Delete protection is on',
  lockDetailsTooltip: 'Delete protection is enabled',
  lockDetailsTooltipBody:
    'This node cannot be deleted while protection is enabled. To change this setting, use the node actions menu.',
  unlockedTooltip: 'Delete protection is disabled',
  unlockedTooltipBody:
    'This node can be deleted. You can enable protection through the node actions menu.',
  extendedLabel: 'Extended',
} as const;
