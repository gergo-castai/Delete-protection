import { IconButton, Icons, notify } from '@/design-system';

type Props = {
  value: string;
  label: string;
};

/**
 * Copy-to-clipboard affordance used next to node names in the list and the
 * details header (same behaviour as the console's NodeNameCell).
 */
export const CopyButton = ({ value, label }: Props) => {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      notify.success(`${label} copied`);
    } catch {
      notify.error(`Couldn’t copy the ${label.toLowerCase()}`);
    }
  };

  return (
    <IconButton
      size="sm"
      aria-label={`Copy ${label.toLowerCase()}`}
      onClick={copy}
      testId={`copy-${label.toLowerCase().replace(/\s+/g, '-')}`}
      sx={{ color: 'text.secondary' }}
    >
      <Icons.Copy size={14} />
    </IconButton>
  );
};
