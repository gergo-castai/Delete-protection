import { useState } from 'react';

import { useQueryClient } from '@tanstack/react-query';
import { Box, Popover } from '@mui/material';

import {
  Button,
  IconButton,
  Icons,
  Typography,
  notify,
  tokens,
} from '@/design-system';
import type { DemoScenario } from '@/api/demoStore';
import { demoStore, useDemoSettings } from '@/api/demoStore';
import { api } from '@/api/client';
import { queryKeys } from '@/hooks/queries';

const SCENARIOS: { id: DemoScenario; label: string; hint: string }[] = [
  { id: 'normal', label: 'Normal', hint: 'Happy path with API latency' },
  { id: 'slow', label: 'Slow network', hint: '2.5s latency on every request' },
  { id: 'failure', label: 'API failure', hint: 'All requests fail with 503' },
  { id: 'empty', label: 'Empty cluster', hint: 'No nodes returned' },
];

/**
 * Prototype-only panel for demonstrating loading, error and empty states
 * without a backend.
 */
export const DemoPanel = () => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const settings = useDemoSettings();
  const queryClient = useQueryClient();

  const resetData = () => {
    api.resetDemoData();
    demoStore.reset();
    void queryClient.invalidateQueries({ queryKey: queryKeys.nodes });
    void queryClient.invalidateQueries({ queryKey: queryKeys.auditEvents });
    notify.success('Demo data reset');
  };

  return (
    <>
      <Box
        sx={{
          position: 'fixed',
          right: 20,
          bottom: 20,
          zIndex: 1200,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 6px 6px 12px',
          backgroundColor: tokens.color.bg.surface,
          border: `1px solid ${tokens.color.border.neutral}`,
          borderRadius: tokens.radius.full,
          boxShadow: tokens.shadow.dropdown,
        }}
      >
        <Typography variant="P12M" sx={{ color: 'text.secondary' }}>
          Demo
        </Typography>
        <IconButton
          size="sm"
          aria-label="Open demo controls"
          aria-haspopup="dialog"
          aria-expanded={Boolean(anchorEl)}
          onClick={(event) => setAnchorEl(event.currentTarget)}
          testId="open-demo-controls"
          sx={{
            backgroundColor: tokens.color.action.secondary,
            '&:hover': { backgroundColor: tokens.color.action.secondaryHover },
          }}
        >
          <Icons.Gear size={14} />
        </IconButton>
      </Box>

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              mb: 1,
              width: 300,
              padding: '16px',
              border: `1px solid ${tokens.color.border.neutral}`,
              borderRadius: tokens.radius.lg,
              boxShadow: tokens.shadow.dropdown,
            },
          },
        }}
      >
        <Box
          role="dialog"
          aria-label="Demo controls"
          sx={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <Box>
            <Typography variant="P14B" component="p">
              Prototype states
            </Typography>
            <Typography variant="P12R" sx={{ color: 'text.secondary' }}>
              No backend required — these controls drive the mock API.
            </Typography>
          </Box>

          <Box
            role="radiogroup"
            aria-label="Demo scenario"
            sx={{ display: 'flex', flexDirection: 'column', gap: '4px' }}
          >
            {SCENARIOS.map((scenario) => (
              <Box
                key={scenario.id}
                component="label"
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                  padding: '6px 8px',
                  borderRadius: tokens.radius.sm,
                  cursor: 'pointer',
                  backgroundColor:
                    settings.scenario === scenario.id
                      ? tokens.color.bg.selection
                      : 'transparent',
                  '&:hover': { backgroundColor: tokens.color.palette.grey100 },
                }}
              >
                <Box
                  component="input"
                  type="radio"
                  name="demo-scenario"
                  value={scenario.id}
                  checked={settings.scenario === scenario.id}
                  onChange={() => demoStore.setScenario(scenario.id)}
                  sx={{ mt: '3px', accentColor: tokens.color.action.primary }}
                />
                <Box>
                  <Typography variant="P12M" component="span">
                    {scenario.label}
                  </Typography>
                  <Typography
                    variant="P10R"
                    component="p"
                    sx={{ color: 'text.secondary' }}
                  >
                    {scenario.hint}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>

          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              borderTop: `1px solid ${tokens.color.border.neutralSubtle}`,
              paddingTop: '12px',
            }}
          >
            <Box
              component="label"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
              }}
            >
              <Box
                component="input"
                type="checkbox"
                checked={settings.failDelete}
                onChange={(event) =>
                  demoStore.setFailDelete(event.target.checked)
                }
                sx={{ accentColor: tokens.color.action.primary }}
              />
              <Typography variant="P12R">Fail delete requests</Typography>
            </Box>
            <Box
              component="label"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
              }}
            >
              <Box
                component="input"
                type="checkbox"
                checked={settings.failDeleteProtection}
                onChange={(event) =>
                  demoStore.setFailDeleteProtection(event.target.checked)
                }
                sx={{ accentColor: tokens.color.action.primary }}
              />
              <Typography variant="P12R">
                Fail delete protection updates
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <Button variant="text" size="sm" onClick={resetData}>
              Reset demo data
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setAnchorEl(null)}
            >
              Close
            </Button>
          </Box>
        </Box>
      </Popover>
    </>
  );
};
