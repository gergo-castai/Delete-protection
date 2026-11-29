import type { ReactElement } from 'react';

import type { BoxProps } from '@mui/material';

export type HexIconAnimation = 'blink' | 'pulsate' | 'pulsateSlow' | 'none';

export type HexIconElementProps = {
  width?: number;
  height?: number;
  size?: number;
};

export type HexIconContainerProps = Omit<BoxProps, 'children'> & {
  color: string;
  size?: number;
  opacity?: number;
  animationType?: HexIconAnimation;
  icon?: ReactElement<HexIconElementProps>;
  testId?: string;
  children: ReactElement<{ className?: string }>;
};
