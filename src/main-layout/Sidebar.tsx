import { useState } from 'react';
import type { ReactNode } from 'react';

import { Link as RouterLink, useLocation } from 'react-router-dom';

import { Box, Divider, Stack } from '@mui/material';

import { Icons, Tooltip, Typography, tokens } from '@/design-system';
import type { IconComponent } from '@/design-system/components/icons';
import { CLUSTER } from '@/api/fixtures';

const NAV_SECTIONS: {
  id: string;
  label: string;
  items: { label: string; to?: string; icon: IconComponent }[];
}[] = [
  {
    id: 'cluster',
    label: 'Cluster',
    items: [
      { label: 'Dashboard', icon: Icons.SquaresFour },
      { label: 'Placeholder name', icon: Icons.List },
      { label: 'Logs', icon: Icons.ChartLine },
    ],
  },
  {
    id: 'inventory',
    label: 'Inventory',
    items: [
      { label: 'Nodes', to: 'nodes', icon: Icons.Cube },
      { label: 'Workloads', icon: Icons.Database },
      { label: 'Pods', icon: Icons.HardDrives },
      { label: 'Namespaces', icon: Icons.Stack },
      { label: 'Allocation groups', icon: Icons.Hexagon },
    ],
  },
  {
    id: 'automation',
    label: 'Automation',
    items: [
      { label: 'Overview', icon: Icons.ShieldCheck },
      { label: 'Workload Autoscaler', icon: Icons.Cpu },
      { label: 'Node autoscaler', icon: Icons.Cpu },
      { label: 'Evictor', icon: Icons.HourglassSimpleLow },
      { label: 'Rebalancer', icon: Icons.ChartLine },
      { label: 'Pod Mutator', icon: Icons.Gear },
    ],
  },
];

export const Sidebar = () => {
  const { pathname } = useLocation();
  const [isCollapsed, setCollapsed] = useState(false);
  const clusterBase = `/clusters/${CLUSTER.id}`;

  return (
    <Box
      component="nav"
      aria-label="Main navigation"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        width: isCollapsed ? 0 : 200,
        flexShrink: 0,
        backgroundColor: tokens.color.bg.surfaceSubtle,
        borderRight: `1px solid ${tokens.color.border.neutral}`,
        overflow: 'hidden',
        transition: 'width 160ms ease-in-out',
        '@media (max-width: 900px)': {
          display: 'none',
        },
      }}
    >
      <Box sx={{ padding: '12px 8px 8px' }}>
        <Box
          component={RouterLink}
          to="/clusters"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '6px 8px',
            borderRadius: tokens.radius.sm,
            color: tokens.color.fg.primary,
            textDecoration: 'none',
            fontFamily: tokens.typography.fontFamilyBody,
            fontSize: '12px',
            fontWeight: 500,
            '&:hover': { backgroundColor: tokens.color.palette.grey100 },
            '&:focus-visible': {
              outline: `2px solid ${tokens.color.border.focus}`,
              outlineOffset: 2,
            },
          }}
        >
          <Icons.CaretLeft size={12} weight="bold" aria-hidden="true" />
          Back to all clusters
        </Box>
      </Box>

      <Box sx={{ overflowY: 'auto', padding: '0 8px 16px' }}>
        {NAV_SECTIONS.map((section, index) => (
          <Box key={section.id} sx={{ mt: index === 0 ? 0 : 3 }}>
            <Typography
              variant="P10B"
              component="p"
              sx={{
                padding: '8px 8px 4px',
                color: tokens.color.fg.secondary,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}
            >
              {section.label}
            </Typography>
            <Stack
              component="ul"
              sx={{ listStyle: 'none', margin: 0, padding: 0, gap: '2px' }}
            >
              {section.items.map((item) => {
                const isActive = item.to
                  ? pathname.includes(`/${item.to}`)
                  : false;
                const content: ReactNode = (
                  <>
                    <Box
                      component="span"
                      aria-hidden="true"
                      sx={{ display: 'inline-flex', fontSize: '16px' }}
                    >
                      <item.icon
                        size={16}
                        weight={isActive ? 'fill' : 'regular'}
                      />
                    </Box>
                    <span>{item.label}</span>
                  </>
                );

                const baseSx = {
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  minHeight: 32,
                  padding: '6px 8px',
                  borderRadius: tokens.radius.sm,
                  fontFamily: tokens.typography.fontFamilyBody,
                  fontSize: '12px',
                  lineHeight: '18px',
                  fontWeight: isActive ? 600 : 400,
                  color: tokens.color.fg.primary,
                  textDecoration: 'none',
                  backgroundColor: isActive
                    ? tokens.color.bg.surface
                    : 'transparent',
                  border: isActive
                    ? `1px solid ${tokens.color.border.neutral}`
                    : '1px solid transparent',
                  '&:hover': {
                    backgroundColor: isActive
                      ? tokens.color.bg.surface
                      : tokens.color.palette.grey100,
                  },
                  '&:focus-visible': {
                    outline: `2px solid ${tokens.color.border.focus}`,
                    outlineOffset: 2,
                  },
                } as const;

                return (
                  <Box component="li" key={item.label}>
                    {item.to ? (
                      <Box
                        component={RouterLink}
                        to={`${clusterBase}/${item.to}`}
                        aria-current={isActive ? 'page' : undefined}
                        sx={baseSx}
                      >
                        {content}
                      </Box>
                    ) : (
                      <Tooltip
                        title="Not part of this prototype"
                        placement="right"
                      >
                        <Box
                          component="span"
                          tabIndex={0}
                          aria-disabled="true"
                          sx={{
                            ...baseSx,
                            color: tokens.color.fg.secondary,
                            cursor: 'not-allowed',
                          }}
                        >
                          {content}
                        </Box>
                      </Tooltip>
                    )}
                  </Box>
                );
              })}
            </Stack>
          </Box>
        ))}
      </Box>

      <Box sx={{ mt: 'auto', padding: '8px' }}>
        <Divider />
        <Box
          component="button"
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          aria-pressed={isCollapsed}
          sx={{
            mt: 1,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            width: '100%',
            padding: '6px 8px',
            border: 'none',
            borderRadius: tokens.radius.sm,
            backgroundColor: 'transparent',
            color: tokens.color.fg.secondary,
            fontFamily: tokens.typography.fontFamilyBody,
            fontSize: '12px',
            cursor: 'pointer',
            '&:hover': { backgroundColor: tokens.color.palette.grey100 },
          }}
        >
          <Icons.SidebarSimple size={16} aria-hidden="true" />
          {isCollapsed ? 'Expand menu' : 'Collapse menu'}
        </Box>
      </Box>
    </Box>
  );
};
