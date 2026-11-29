import { useTheme } from '@mui/material';

/**
 * Port of the design-system `fromThemeOrDefault`: resolves a dotted palette
 * path (e.g. `blue.300`) against the MUI palette, falling back to the literal
 * value when the path does not exist.
 */
const fromThemeOrDefault = (
  theme: Record<string, unknown>,
  path?: string | number | null
): unknown => {
  if (!path) {
    return path;
  }
  if (typeof path === 'number') {
    return path;
  }
  return (
    path.split('.').reduce<unknown>((value, key) => {
      if (value && typeof value === 'object' && key in (value as object)) {
        return (value as Record<string, unknown>)[key];
      }
      return undefined;
    }, theme) ?? path
  );
};

export const useThemeColor = (color?: string) => {
  const theme = useTheme();
  return fromThemeOrDefault(
    theme.palette as unknown as Record<string, unknown>,
    color
  ) as string | undefined;
};

export const useThemeColors = (...colors: (string | undefined | null)[]) => {
  const theme = useTheme();
  return colors.map(
    (color) =>
      fromThemeOrDefault(
        theme.palette as unknown as Record<string, unknown>,
        color
      ) as string | undefined
  );
};
