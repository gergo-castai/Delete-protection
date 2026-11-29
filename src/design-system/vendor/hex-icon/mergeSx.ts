import type { SxProps, Theme } from '@mui/material';

type AnySx = SxProps<Theme>;

/** Port of the design-system `mergeSx` utility. */
export const mergeSx = (
  ...sxProps: (AnySx | undefined | false | null)[]
): AnySx | undefined => {
  const sxs: AnySx[] = [];
  sxProps.forEach((sx) => {
    if (sx) {
      if (Array.isArray(sx)) {
        sxs.push(...(sx as AnySx[]));
      } else {
        sxs.push(sx as AnySx);
      }
    }
  });
  if (sxs.length === 0) {
    return;
  }
  if (sxs.length === 1) {
    return sxs[0];
  }
  return sxs as unknown as AnySx;
};
