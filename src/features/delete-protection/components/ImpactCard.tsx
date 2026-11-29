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
 *
 * Metrics from the design frames: 16px padding, 14/22 heading, 6px before the
 * list, 12/18 items with 6px between rows, 7px bullet column + 8px gap.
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
      borderRadius: '6px',
      boxShadow: `inset 0 0 0 1px ${tokens.color.border.neutral}`,
      padding: '16px',
      backgroundColor: tokens.color.bg.surface,
    }}
  >
    <Typography variant="P14B" component="p">
      {heading}
    </Typography>
    <Box
      component="ul"
      sx={{ margin: 0, marginTop: '6px', padding: 0, listStyle: 'none' }}
    >
      {items.map((item) => (
        <Box
          component="li"
          key={item}
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px',
            marginBottom: '6px',
            '&:last-of-type': { marginBottom: 0 },
          }}
        >
          <Box
            component="span"
            aria-hidden="true"
            sx={{
              width: 7,
              flexShrink: 0,
              fontFamily: tokens.typography.fontFamilyBody,
              fontSize: '12px',
              lineHeight: '18px',
              color: tokens.color.fg.secondary,
              textAlign: 'center',
            }}
          >
            •
          </Box>
          <Typography variant="P12R" sx={{ color: tokens.color.fg.secondary }}>
            {item}
          </Typography>
        </Box>
      ))}
    </Box>
    {children}
  </Box>
);
