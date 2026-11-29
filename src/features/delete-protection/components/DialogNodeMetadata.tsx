import { Box } from '@mui/material';

import { Icons, Typography, tokens } from '@/design-system';

export const DialogNodeMetadata = ({ nodeName }: { nodeName: string }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
    <Icons.Globe
      size={16}
      weight="regular"
      aria-hidden="true"
      style={{ color: tokens.color.fg.secondary }}
    />
    <Typography
      variant="P14M"
      component="span"
      sx={{ color: tokens.color.fg.secondary, fontWeight: 600 }}
    >
      {nodeName}
    </Typography>
  </Box>
);
