import type { ReactElement } from 'react';

import { SvgIcon } from '@mui/material';
import {
  BellSimpleRinging,
  CheckCircle,
  CheckSquare,
  IconContext,
  Question,
  Sparkle,
  Warning,
  XCircle,
} from 'phosphor-react';

import { HexIconContainer } from './HexIconContainer';
import type { HexIconElementProps } from './_types';
import { useThemeColors } from './theme';
import type { HexIconProps, HexIconVariant } from './types';

type IconConfig = {
  icon?: ReactElement<HexIconElementProps>;
  hexColor?: string;
  iconColor?: string;
  testId?: string;
};

const variantConfig: Record<HexIconVariant, IconConfig> = {
  check: {
    icon: <CheckSquare />,
    hexColor: 'blue.300',
    iconColor: 'blue.500',
    testId: 'check-icon',
  },
  success: {
    icon: <CheckCircle />,
    hexColor: 'green.300',
    iconColor: 'green.500',
    testId: 'success-icon',
  },
  error: {
    icon: <XCircle />,
    hexColor: 'red.200',
    iconColor: 'red.500',
    testId: 'error-icon',
  },
  warning: {
    icon: <Warning />,
    hexColor: 'yellow.300',
    iconColor: 'yellow.500',
    testId: 'warning-icon',
  },
  notification: {
    icon: <BellSimpleRinging />,
    hexColor: 'grey.300',
    iconColor: 'grey.400',
    testId: 'notification-icon',
  },
  question: {
    icon: <Question />,
    hexColor: 'blue.300',
    iconColor: 'blue.500',
    testId: 'question-icon',
  },
  castPilotAssistant: {
    icon: <Sparkle />,
    hexColor: 'indigo.300',
    iconColor: 'indigo.500',
    testId: 'castpilot-assistant-icon',
  },
  castPilotAssistant2: {
    icon: <Sparkle />,
    hexColor: 'aqua.500',
    iconColor: 'aqua.700',
    testId: 'castpilot-assistant2-icon',
  },
};

const defaults = variantConfig.check as Required<Omit<IconConfig, 'testId'>>;

/**
 * Vendored verbatim from the Cast design system
 * (`libs/design-system/src/components/hex-icons/HexIcon.tsx`).
 * Only the icon imports come from `phosphor-react` directly (the design
 * system re-exports the same icons) and the theme helpers are local ports.
 */
export const HexIcon = ({
  color,
  hexColor: hexColorProp,
  icon: iconProp,
  iconColor: iconColorProp,
  iconWeight = 'fill',
  testId: testIdProp,
  variant,
  ...props
}: HexIconProps) => {
  const config = variant ? variantConfig[variant] : {};

  const [hexColor, iconColor] = useThemeColors(
    hexColorProp || color || config?.hexColor || defaults.hexColor,
    iconColorProp || config?.iconColor || defaults.iconColor
  );

  const icon = iconProp || config?.icon || defaults.icon;
  const testId = testIdProp || config?.testId;

  return (
    <IconContext.Provider
      value={{ color: iconColor, weight: iconWeight } as never}
    >
      <HexIconContainer
        color={hexColor ?? ''}
        icon={icon}
        testId={testId}
        {...props}
      >
        <SvgIcon viewBox="0 0 65 72" fill="none">
          <path
            d="M12.5241 22.3487C11.2729 23.0595 10.5 24.3876 10.5 25.8266L10.5 46.1718C10.5 47.6107 11.2728 48.9387 12.5238 49.6495L30.523 59.8771C31.7484 60.5734 33.2498 60.5735 34.4752 59.8772L52.476 49.6495C53.7271 48.9387 54.5 47.6106 54.5 46.1717L54.5 25.8267C54.5 24.3876 53.727 23.0595 52.4758 22.3487L34.475 12.1225C33.2497 11.4264 31.7485 11.4264 30.5232 12.1226L12.5241 22.3487Z"
            fill={hexColor}
          />
          <defs>
            <filter
              id="filter0_i_1869_33700"
              x="20.5"
              y="24"
              width="26"
              height="26"
              filterUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend
                mode="normal"
                in="SourceGraphic"
                in2="BackgroundImageFix"
                result="shape"
              />
              <feColorMatrix
                in="SourceAlpha"
                type="matrix"
                values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                result="hardAlpha"
              />
              <feOffset dx="2" dy="2" />
              <feGaussianBlur stdDeviation="2" />
              <feComposite
                in2="hardAlpha"
                operator="arithmetic"
                k2="-1"
                k3="1"
              />
              <feColorMatrix
                type="matrix"
                values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.3 0"
              />
              <feBlend
                mode="normal"
                in2="shape"
                result="effect1_innerShadow_1869_33700"
              />
            </filter>
          </defs>
        </SvgIcon>
      </HexIconContainer>
    </IconContext.Provider>
  );
};
