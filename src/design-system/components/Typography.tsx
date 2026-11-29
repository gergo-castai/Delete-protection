import { Typography as MuiTypography } from '@mui/material';
import type { TypographyProps as MuiTypographyProps } from '@mui/material';

export type TypographyProps = MuiTypographyProps & {
  testId?: string;
};

/**
 * Mirrors `@cast/design-system` Typography: the default variant is `P14R`
 * and the Cast type-scale variants (`P14R`, `H4`, `C12`, ...) are available
 * through MUI's typography variant registry (see `theme.ts`).
 */
export const Typography = ({
  variant = 'P14R',
  testId,
  ...props
}: TypographyProps) => (
  <MuiTypography {...props} variant={variant} data-testid={testId} />
);
