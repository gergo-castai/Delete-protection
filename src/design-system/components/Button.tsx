import { forwardRef } from 'react';
import type { ReactNode } from 'react';

import { ButtonBase, CircularProgress } from '@mui/material';
import type { ButtonBaseProps } from '@mui/material';

import { tokens } from '../tokens';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'text';
export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonProps = Omit<ButtonBaseProps, 'children'> & {
  children?: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  fullWidth?: boolean;
  testId?: string;
};

const sizeStyles: Record<
  ButtonSize,
  { height: number; padding: string; fontSize: string; gap: number }
> = {
  sm: { height: 24, padding: '0 8px', fontSize: '12px', gap: 4 },
  md: { height: 32, padding: '0 12px', fontSize: '14px', gap: 6 },
  lg: { height: 40, padding: '0 16px', fontSize: '16px', gap: 8 },
};

const variantStyles: Record<
  ButtonVariant,
  {
    backgroundColor: string;
    color: string;
    hoverBackgroundColor: string;
    activeBackgroundColor: string;
  }
> = {
  primary: {
    backgroundColor: tokens.color.action.primary,
    color: tokens.color.fg.onPrimary,
    hoverBackgroundColor: tokens.color.action.primaryHover,
    activeBackgroundColor: tokens.color.action.primaryActive,
  },
  secondary: {
    backgroundColor: tokens.color.action.secondary,
    color: tokens.color.fg.onSecondary,
    hoverBackgroundColor: tokens.color.action.secondaryHover,
    activeBackgroundColor: tokens.color.action.secondaryHover,
  },
  ghost: {
    backgroundColor: 'transparent',
    color: tokens.color.fg.onSecondary,
    hoverBackgroundColor: tokens.color.action.ghostHover,
    activeBackgroundColor: tokens.color.action.ghostHover,
  },
  danger: {
    backgroundColor: tokens.color.action.danger,
    color: tokens.color.fg.onDanger,
    hoverBackgroundColor: tokens.color.action.dangerHover,
    activeBackgroundColor: tokens.color.action.dangerActive,
  },
  text: {
    backgroundColor: 'transparent',
    color: tokens.color.fg.link,
    hoverBackgroundColor: 'transparent',
    activeBackgroundColor: 'transparent',
  },
};

/**
 * Mirrors `@cast/design-system` Button: ButtonBase + Cast variants
 * (`primary | secondary | ghost | danger | text`) and sizes.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'secondary',
      size = 'md',
      loading = false,
      startIcon,
      endIcon,
      fullWidth,
      disabled,
      children,
      sx,
      testId,
      ...props
    },
    ref
  ) => {
    const sizeStyle = sizeStyles[size];
    const variantStyle = variantStyles[variant];
    const isDisabled = disabled || loading;

    return (
      <ButtonBase
        {...props}
        ref={ref}
        disabled={isDisabled}
        data-testid={testId}
        aria-busy={loading || undefined}
        sx={[
          {
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: `${sizeStyle.gap}px`,
            height: sizeStyle.height,
            padding: sizeStyle.padding,
            borderRadius: tokens.radius.sm,
            fontFamily: tokens.typography.fontFamilyBody,
            fontWeight: 600,
            fontSize: sizeStyle.fontSize,
            lineHeight: 1.2,
            whiteSpace: 'nowrap',
            width: fullWidth ? '100%' : undefined,
            transition: 'background-color 120ms ease-in-out',
            color: isDisabled ? tokens.color.fg.disabled : variantStyle.color,
            backgroundColor: isDisabled
              ? variant === 'text'
                ? 'transparent'
                : tokens.color.action.disabled
              : variantStyle.backgroundColor,
            '&:hover': {
              backgroundColor: isDisabled
                ? variant === 'text'
                  ? 'transparent'
                  : tokens.color.action.disabled
                : variantStyle.hoverBackgroundColor,
            },
            '&:active': {
              backgroundColor: isDisabled
                ? variant === 'text'
                  ? 'transparent'
                  : tokens.color.action.disabled
                : variantStyle.activeBackgroundColor,
            },
            '&.Mui-disabled': {
              cursor: 'not-allowed',
            },
            '&:focus-visible': {
              outline: `2px solid ${tokens.color.border.focus}`,
              outlineOffset: 2,
            },
            '& .DsButton-startIcon, & .DsButton-endIcon': {
              display: 'inline-flex',
              alignItems: 'center',
            },
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        {startIcon ? (
          <span className="DsButton-startIcon" aria-hidden="true">
            {startIcon}
          </span>
        ) : null}
        {children}
        {endIcon ? (
          <span className="DsButton-endIcon" aria-hidden="true">
            {endIcon}
          </span>
        ) : null}
        {loading ? (
          <CircularProgress
            size={size === 'sm' ? 10 : 14}
            thickness={5}
            sx={{ color: 'inherit', ml: 0.5 }}
            aria-hidden="true"
          />
        ) : null}
      </ButtonBase>
    );
  }
);

Button.displayName = 'Button';
