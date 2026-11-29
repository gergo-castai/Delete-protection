import { Box, SvgIcon } from '@mui/material';

import { Icons } from './icons';
import { tokens } from '../tokens';

export type HexIconProps = {
  /** Width of the hexagon; the height follows the 34:40 design ratio. */
  size?: number;
  /** Hexagon fill. Defaults to blue-300. */
  hexColor?: string;
  /** Colour of the inner badge icon. Defaults to blue-500. */
  iconColor?: string;
  testId?: string;
};

const HEX_PATH =
  'M12.5241 22.3487C11.2729 23.0595 10.5 24.3876 10.5 25.8266L10.5 46.1718C10.5 47.6107 11.2728 48.9387 12.5238 49.6495L30.523 59.8771C31.7484 60.5734 33.2498 60.5735 34.4752 59.8772L52.476 49.6495C53.7271 48.9387 54.5 47.6106 54.5 46.1717L54.5 25.8267C54.5 24.3876 53.727 23.0595 52.4758 22.3487L34.475 12.1225C33.2497 11.4264 31.7485 11.4264 30.5232 12.1226L12.5241 22.3487Z';

/**
 * Design-system hex icon: a blue hexagon with a white badge and a check
 * glyph, used for empty resource and pricing states (34×40 in the design).
 */
export const HexIcon = ({
  size = 34,
  hexColor = tokens.color.palette.blue300,
  iconColor = tokens.color.palette.blue500,
  testId,
}: HexIconProps) => {
  const height = Math.round((size * 40) / 34);
  const badgeSize = Math.round(size * 0.41);
  const glyphSize = Math.round(size * 0.32);

  return (
    <Box
      data-testid={testId}
      aria-hidden="true"
      sx={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height,
        flexShrink: 0,
      }}
    >
      <SvgIcon
        viewBox="0 0 65 72"
        sx={{ width: size, height, color: hexColor }}
      >
        <path d={HEX_PATH} fill="currentColor" />
      </SvgIcon>
      <Box
        sx={{
          position: 'absolute',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: badgeSize,
          height: badgeSize,
          borderRadius: '50%',
          backgroundColor: tokens.color.palette.white,
          color: iconColor,
        }}
      >
        <Icons.Check size={glyphSize} weight="bold" />
      </Box>
    </Box>
  );
};
