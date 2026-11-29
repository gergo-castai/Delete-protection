import type { CSSProperties } from 'react';

import { createTheme } from '@mui/material/styles';

import { dsPaletteTrees } from './paletteTrees';
import { tokens } from './tokens';

export type TypographyVariantName =
  | 'A1'
  | 'A2'
  | 'A3'
  | 'C12'
  | 'C14'
  | 'C16'
  | 'H1'
  | 'H2'
  | 'H3'
  | 'H4'
  | 'P20B'
  | 'P20M'
  | 'P20R'
  | 'P18B'
  | 'P18M'
  | 'P18R'
  | 'P16B'
  | 'P16M'
  | 'P16R'
  | 'P14B'
  | 'P14M'
  | 'P14R'
  | 'P12B'
  | 'P12M'
  | 'P12R'
  | 'P10B'
  | 'P10M'
  | 'P10R';

type VariantStyle = Pick<
  CSSProperties,
  'fontFamily' | 'fontSize' | 'fontWeight' | 'lineHeight' | 'letterSpacing'
>;

const body = tokens.typography.fontFamilyBody;
const headingFont = tokens.typography.fontFamilyHeading;
const code = tokens.typography.fontFamilyCode;

const headingVariant = (size: number, lineHeight: number): VariantStyle => ({
  fontFamily: headingFont,
  fontWeight: 900,
  fontSize: `${size}px`,
  lineHeight: `${lineHeight}px`,
  letterSpacing: 0,
});

const textVariant = (
  size: number,
  lineHeight: number,
  weight: number,
  family: string = body
): VariantStyle => ({
  fontFamily: family,
  fontWeight: weight,
  fontSize: `${size}px`,
  lineHeight: `${lineHeight}px`,
  letterSpacing: 0,
});

export const typographyVariants: Record<TypographyVariantName, VariantStyle> = {
  H1: headingVariant(40, 52),
  H2: headingVariant(36, 44),
  H3: headingVariant(28, 36),
  H4: headingVariant(24, 32),
  A1: headingVariant(14, 22),
  A2: headingVariant(12, 18),
  A3: headingVariant(10, 15),
  P20B: textVariant(20, 28, 700),
  P20M: textVariant(20, 28, 500),
  P20R: textVariant(20, 28, 400),
  P18B: textVariant(18, 26, 700),
  P18M: textVariant(18, 26, 500),
  P18R: textVariant(18, 26, 400),
  P16B: textVariant(16, 24, 700),
  P16M: textVariant(16, 24, 500),
  P16R: textVariant(16, 24, 400),
  P14B: textVariant(14, 22, 700),
  P14M: textVariant(14, 22, 500),
  P14R: textVariant(14, 22, 400),
  P12B: textVariant(12, 18, 700),
  P12M: textVariant(12, 18, 500),
  P12R: textVariant(12, 18, 400),
  P10B: textVariant(10, 16, 700),
  P10M: textVariant(10, 16, 500),
  P10R: textVariant(10, 16, 400),
  C16: textVariant(16, 24, 400, code),
  C14: textVariant(14, 20, 400, code),
  C12: textVariant(12, 18, 400, code),
};

declare module '@mui/material/styles' {
  // Module augmentation requires empty interface declarations.
  /* eslint-disable @typescript-eslint/no-empty-object-type */
  interface TypographyVariants
    extends Record<TypographyVariantName, CSSProperties> {}
  interface TypographyVariantsOptions
    extends Partial<Record<TypographyVariantName, CSSProperties>> {}
  /* eslint-enable @typescript-eslint/no-empty-object-type */
  interface TypeBackground {
    page: string;
    surfaceInverse: string;
  }
}

declare module '@mui/material/Typography' {
  // Module augmentation requires an empty interface declaration.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface TypographyPropsVariantOverrides
    extends Record<TypographyVariantName, true> {}
}

const shadows = Array.from({ length: 25 }, (_, index) => {
  if (index === 0) {
    return 'none';
  }
  if (index === 1) {
    return tokens.shadow.dropdown;
  }
  if (index === 2) {
    return tokens.shadow.tooltip;
  }
  if (index === 3) {
    return tokens.shadow.dialog;
  }
  return '0px 8px 24px rgba(5, 25, 34, 0.12)';
});

export const theme = createTheme({
  shape: {
    borderRadius: 4,
  },
  spacing: 4,
  palette: {
    mode: 'light',
    // MUI computes hover/disabled shades from these values, so the palette
    // uses the primitive hex values from tokens.css rather than var()
    // references. Components consume the semantic CSS variables directly.
    primary: {
      main: '#417AE9',
      light: '#5294F7',
      dark: '#2A5CBB',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#E1E7EA',
      light: '#F4F6F9',
      dark: '#BAC3C8',
      contrastText: '#051922',
    },
    error: {
      main: '#C93636',
      dark: '#BC2929',
      light: '#D97272',
      contrastText: '#FFFFFF',
    },
    warning: {
      main: '#F5B307',
      contrastText: '#051922',
    },
    success: {
      main: '#26BB74',
      dark: '#14864F',
    },
    info: {
      main: '#417AE9',
      dark: '#2A5CBB',
    },
    text: {
      primary: '#051922',
      secondary: '#5D6E75',
      disabled: '#839299',
    },
    background: {
      default: '#F4F6F9',
      paper: '#FFFFFF',
      page: '#F4F6F9',
      surfaceInverse: '#112934',
    },
    divider: '#E1E7EA',
    // Palette trees consumed by vendored design-system components.
    ...dsPaletteTrees,
  } as never,
  typography: {
    fontFamily: body,
    ...typographyVariants,
    // Keep MUI's structural variants usable for incidental markup.
    h1: typographyVariants.H1,
    h2: typographyVariants.H2,
    h3: typographyVariants.H3,
    h4: typographyVariants.H4,
    body1: typographyVariants.P16R,
    body2: typographyVariants.P14R,
    subtitle1: typographyVariants.P16M,
    subtitle2: typographyVariants.P14M,
    caption: typographyVariants.P12R,
    button: typographyVariants.P14B,
    overline: typographyVariants.P10B,
  },
  shadows: shadows as unknown as ReturnType<typeof createTheme>['shadows'],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '*': { boxSizing: 'border-box' },
        body: { backgroundColor: tokens.color.bg.page },
      },
    },
    MuiTooltip: {
      defaultProps: {
        arrow: true,
        enterDelay: 150,
        disableInteractive: false,
      },
      styleOverrides: {
        tooltip: {
          backgroundColor: tokens.color.palette.grey800,
          color: tokens.color.fg.onInverse,
          borderRadius: tokens.radius.sm,
          padding: '8px 10px',
          fontSize: '12px',
          lineHeight: '18px',
          fontFamily: body,
          fontWeight: 400,
          boxShadow: tokens.shadow.tooltip,
          maxWidth: 280,
        },
        arrow: {
          color: tokens.color.palette.grey800,
        },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(252, 252, 254, 0.82)',
          backdropFilter: 'blur(2px)',
        },
      },
    },
    MuiSkeleton: {
      styleOverrides: {
        root: {
          backgroundColor: tokens.color.palette.grey175,
          borderRadius: tokens.radius.sm,
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: tokens.radius.lg,
          border: `1px solid ${tokens.color.border.neutral}`,
          boxShadow: tokens.shadow.dropdown,
          marginTop: 4,
          minWidth: 180,
        },
        list: { padding: '4px' },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          minHeight: 36,
          gap: 12,
          padding: '6px 12px',
          borderRadius: tokens.radius.sm,
          fontFamily: body,
          fontSize: '14px',
          lineHeight: '22px',
          color: tokens.color.fg.primary,
          '&:hover': { backgroundColor: tokens.color.palette.grey100 },
          '&.Mui-focusVisible': {
            backgroundColor: tokens.color.palette.grey100,
          },
          '&.Mui-disabled': { color: tokens.color.fg.disabled },
        },
      },
    },
  },
});
