import { Box } from '@mui/material';

import { Typography, tokens } from '@/design-system';

type Props = {
  value: string;
  percentage?: number;
  testId?: string;
};

export const ResourceUsageCell = ({ value, percentage, testId }: Props) => (
  <Box
    data-testid={testId}
    sx={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 64 }}
  >
    <Box
      sx={{
        display: 'flex',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        gap: '8px',
      }}
    >
      <Typography variant="P12R" sx={{ color: tokens.color.fg.primary }}>
        {value}
      </Typography>
      {typeof percentage === 'number' ? (
        <Typography variant="P12R" sx={{ color: tokens.color.fg.secondary }}>
          {percentage}%
        </Typography>
      ) : null}
    </Box>
    {typeof percentage === 'number' ? (
      <Box
        role="presentation"
        sx={{
          height: 4,
          borderRadius: tokens.radius.full,
          backgroundColor: tokens.color.palette.grey175,
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            width: `${Math.min(Math.max(percentage, 0), 100)}%`,
            height: '100%',
            borderRadius: tokens.radius.full,
            backgroundColor: tokens.color.palette.blue300,
          }}
        />
      </Box>
    ) : null}
  </Box>
);
