import type { ReactNode } from 'react';

import { Box } from '@mui/material';

import { Icons, Typography, tokens } from '@/design-system';

type Props = {
  title: string;
  children: ReactNode;
  icon?: ReactNode;
  testId?: string;
};

/**
 * Light multiline tooltip with a caret tip, matching the design-system
 * "Multiline tooltip with caret tip" used for the node-details header lock:
 * 254px wide, grey-200 surface, grey-700 text, 16px lock icon, 12px type.
 */
export const MultilineTooltip = ({ title, children, icon, testId }: Props) => (
  <Box
    data-testid={testId}
    sx={{
      width: 254,
      maxWidth: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      padding: '12px',
      borderRadius: '4px',
      backgroundColor: tokens.color.palette.grey200,
      color: tokens.color.palette.grey700,
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <Box
        component="span"
        aria-hidden="true"
        sx={{ display: 'inline-flex', flexShrink: 0 }}
      >
        {icon ?? <Icons.Lock size={16} weight="regular" />}
      </Box>
      <Typography
        variant="P12B"
        component="span"
        sx={{ color: 'inherit', lineHeight: '18px' }}
      >
        {title}
      </Typography>
    </Box>
    <Typography variant="P12R" component="div" sx={{ color: 'inherit' }}>
      {children}
    </Typography>
  </Box>
);
