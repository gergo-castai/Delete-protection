import type { ChangeEvent } from 'react';

import { Box } from '@mui/material';

import { Icons } from './icons';
import { tokens } from '../tokens';

export type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel: string;
  testId?: string;
  width?: number | string;
};

/**
 * Search field used in filter toolbars, matching the console table toolbar:
 * 32px tall, 5px radius, white surface, 1px neutral stroke, 16px icon.
 */
export const SearchInput = ({
  value,
  onChange,
  placeholder = 'Search',
  ariaLabel,
  testId,
  width = '100%',
}: SearchInputProps) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      width,
      height: 32,
      padding: '0 12px',
      backgroundColor: tokens.color.bg.surface,
      border: `1px solid ${tokens.color.border.neutral}`,
      borderRadius: '5px',
      '&:hover': {
        borderColor: tokens.color.border.neutralStrong,
      },
      '&:focus-within': {
        borderColor: tokens.color.action.primary,
      },
    }}
  >
    <Icons.MagnifyingGlass
      size={16}
      aria-hidden="true"
      style={{ color: tokens.color.fg.secondary }}
    />
    <Box
      component="input"
      type="search"
      value={value}
      onChange={(event: ChangeEvent<HTMLInputElement>) =>
        onChange(event.target.value)
      }
      placeholder={placeholder}
      aria-label={ariaLabel}
      data-testid={testId}
      sx={{
        border: 'none',
        outline: 'none',
        background: 'transparent',
        width: '100%',
        fontFamily: tokens.typography.fontFamilyBody,
        fontSize: '12px',
        lineHeight: '18px',
        color: tokens.color.fg.primary,
        '&::placeholder': { color: tokens.color.fg.secondary },
      }}
    />
  </Box>
);
