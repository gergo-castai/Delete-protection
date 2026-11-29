import { Box, MenuItem, Select } from '@mui/material';

import { tokens } from '../tokens';

export type SelectOption = { value: string; label: string };

export type SelectFieldProps = {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  ariaLabel: string;
  width?: number | string;
  testId?: string;
};

/**
 * Single-select used in filter toolbars, matching the console dropdown:
 * 32px tall, 5px radius, white surface, 1px neutral stroke, 12/18 label.
 */
export const SelectField = ({
  value,
  onChange,
  options,
  ariaLabel,
  width = 144,
  testId,
}: SelectFieldProps) => (
  <Select
    value={value}
    onChange={(event) => onChange(event.target.value)}
    displayEmpty
    inputProps={{ 'aria-label': ariaLabel }}
    SelectDisplayProps={{ 'aria-label': ariaLabel }}
    data-testid={testId}
    renderValue={(selected) =>
      options.find((option) => option.value === selected)?.label ?? ariaLabel
    }
    MenuProps={{ MenuListProps: { 'aria-label': `${ariaLabel} options` } }}
    sx={{
      width,
      height: 32,
      backgroundColor: tokens.color.bg.surface,
      borderRadius: '5px',
      fontSize: '12px',
      lineHeight: '18px',
      fontFamily: tokens.typography.fontFamilyBody,
      color: tokens.color.fg.primary,
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: tokens.color.border.neutral,
      },
      '&:hover .MuiOutlinedInput-notchedOutline': {
        borderColor: tokens.color.border.neutralStrong,
      },
      '& .MuiSelect-select': { padding: '0 32px 0 12px' },
      '& .MuiSelect-icon': {
        fontSize: 16,
        right: 8,
        color: tokens.color.fg.secondary,
      },
    }}
  >
    {options.map((option) => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </Select>
);

export const SelectFieldSpacer = () => <Box />;
