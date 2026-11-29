import { Box } from '@mui/material';

import { Icons, Tooltip, Typography, tokens } from '@/design-system';
import type { CastNode } from '@/api/types';

import { DELETE_PROTECTION_COPY } from '../constants';
import { MultilineTooltip } from './MultilineTooltip';

type Props = {
  node: CastNode;
  variant?: 'list' | 'details';
  size?: number;
};

/**
 * Lock marker + tooltip that communicates delete protection.
 *
 * - `list` uses the compact dark tooltip from the node table design.
 * - `details` uses the light multiline tooltip with a caret tip from the
 *   node-details header design (Figma: "Multiline tooltip with caret tip").
 *
 * Rendered as a focusable element so keyboard users can reach the tooltip;
 * the accessible name carries the same information for screen readers.
 */
export const DeleteProtectionLock = ({
  node,
  variant = 'list',
  size = 16,
}: Props) => {
  if (!node.deleteProtection) {
    return null;
  }

  const isDetails = variant === 'details';
  const title = isDetails
    ? DELETE_PROTECTION_COPY.lockDetailsTooltip
    : DELETE_PROTECTION_COPY.lockListTooltip;
  const description = isDetails
    ? DELETE_PROTECTION_COPY.lockDetailsTooltipBody
    : undefined;

  return (
    <Tooltip
      title={
        isDetails ? (
          <MultilineTooltip
            title={title}
            testId="delete-protection-details-tooltip"
          >
            {description}
          </MultilineTooltip>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <Typography
              variant="P12M"
              component="span"
              sx={{ color: 'inherit' }}
            >
              {title}
            </Typography>
          </Box>
        )
      }
      slotProps={{
        tooltip: {
          sx: isDetails
            ? {
                backgroundColor: 'transparent',
                color: tokens.color.palette.grey700,
                padding: 0,
                maxWidth: 286,
                boxShadow: 'none',
              }
            : undefined,
        },
        arrow: {
          sx: isDetails ? { color: tokens.color.palette.grey200 } : undefined,
        },
      }}
      placement="bottom"
    >
      <Box
        component="span"
        tabIndex={0}
        role="img"
        aria-label={description ? `${title}. ${description}` : `${title}.`}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          color: tokens.color.fg.secondary,
          cursor: 'help',
          borderRadius: tokens.radius.xs,
        }}
      >
        <Icons.Lock size={size} weight="regular" aria-hidden="true" />
      </Box>
    </Tooltip>
  );
};
