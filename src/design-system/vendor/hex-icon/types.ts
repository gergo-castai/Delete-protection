import type { ReactElement } from 'react';

import type { BoxProps } from '@mui/material';
import type { IconProps } from 'phosphor-react';

import type { HexIconAnimation, HexIconElementProps } from './_types';

export type HexIconVariant =
  | 'check'
  | 'success'
  | 'error'
  | 'warning'
  | 'notification'
  | 'question'
  | 'castPilotAssistant'
  | 'castPilotAssistant2';

export type HexIconProps = Omit<BoxProps, 'children' | 'color'> & {
  size?: number;
  /**
   * Alias for `hexColor`
   * @deprecated use `hexColor` instead
   */
  color?: string;
  hexColor?: string;
  animationType?: HexIconAnimation;
  icon?: ReactElement<HexIconElementProps>;
  iconColor?: string;
  iconWeight?: IconProps['weight'];
  variant?: HexIconVariant;
  testId?: string;
};
