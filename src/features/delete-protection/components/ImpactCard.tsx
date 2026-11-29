import type { ReactNode } from 'react';

import { Box } from '@mui/material';

import { Typography, tokens } from '@/design-system';

export type ImpactCardProps = {
  heading: string;
  items: readonly string[];
  testId?: string;
  children?: ReactNode;
};

/**
 * Bordered impact list used inside confirmation dialogs
 * ("Deleting this node will: …").
 */
export const ImpactCard = ({
  heading,
  items,
  testId,
  children,
}: ImpactCardProps) => (
  <Box
    data-testid={testId}
    sx={{
      border: `1px solid ${tokens.color.border.neutral}`,
      borderRadius: '6px',
      padding: '12px 16px',
      backgroundColor: tokens.color.bg.surface,
    }}
  >
    <Typography variant="P16B" component="p" sx={{ marginBottom: '4px' }}>
      {heading}
    </Typography>
    <Box component="ul" sx={{ margin: 0, padding: 0, listStyle: 'none' }}>
      {items.map((item) => (
        <Box
          component="li"
          key={item}
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            padding: '4px 0',
          }}
        >
          <Box
            component="span"
            aria-hidden="true"
            sx={{
              width: 4,
              height: 4,
              marginTop: '10px',
              borderRadius: '50%',
              backgroundColor: tokens.color.palette.grey400,
              flexShrink: 0,
            }}
          />
          <Typography variant="P14R" sx={{ color: tokens.color.fg.secondary }}>
            {item}
          </Typography>
        </Box>
      ))}
    </Box>
    {children}
  </Box>
);
