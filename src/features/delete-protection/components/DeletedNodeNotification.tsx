import { Link as RouterLink } from 'react-router-dom';

import { Box, Typography } from '@mui/material';

import { tokens } from '@/design-system';

import { DELETE_PROTECTION_COPY } from '../constants';

/**
 * Snackbar message shown after a node is deleted. Points at the audit log,
 * where the deletion event is already tracked (per the design notes).
 */
export const DeletedNodeNotification = ({
  auditLogHref,
}: {
  auditLogHref: string;
}) => (
  <Box
    component="span"
    sx={{ display: 'inline-flex', alignItems: 'baseline', gap: '8px' }}
  >
    <span>{DELETE_PROTECTION_COPY.deletedSnackbar}</span>
    <Typography
      component={RouterLink}
      to={auditLogHref}
      variant="P14M"
      sx={{
        color: tokens.color.fg.onInverse,
        textDecorationColor: 'currentColor',
        textUnderlineOffset: '2px',
        '&:hover': { textDecoration: 'underline' },
        '&:focus-visible': {
          outline: `2px solid ${tokens.color.palette.blue300}`,
          outlineOffset: 2,
          borderRadius: '2px',
        },
      }}
    >
      {DELETE_PROTECTION_COPY.auditLogLink}
    </Typography>
  </Box>
);
