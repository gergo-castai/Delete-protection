import { useState } from 'react';
import type { FormEvent, KeyboardEvent, MouseEvent } from 'react';

import { useLocation, useNavigate } from 'react-router-dom';

import { Box, Menu, MenuItem } from '@mui/material';

import {
  Button,
  Divider,
  IconButton,
  Icons,
  Typography,
  notify,
  tokens,
} from '@/design-system';
import { CLUSTER } from '@/api/fixtures';

import logo from '@/assets/brand/logo-small.svg';
import { themeModeStore, useThemeMode } from './useThemeMode';

const SwitcherButton = ({
  label,
  onClick,
  ariaLabel,
}: {
  label: string;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  ariaLabel: string;
}) => (
  <Button
    variant="ghost"
    size="sm"
    onClick={onClick}
    aria-label={ariaLabel}
    aria-haspopup="menu"
    testId={`header-${ariaLabel.toLowerCase().replace(/\s+/g, '-')}`}
    sx={{
      border: `1px solid ${tokens.color.border.neutral}`,
      padding: '0 8px',
      gap: '6px',
      fontSize: '12px',
      fontWeight: 500,
      color: tokens.color.fg.primary,
    }}
  >
    {label}
    <Icons.CaretDown size={10} weight="bold" aria-hidden="true" />
  </Button>
);

export const Header = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const mode = useThemeMode();
  const [query, setQuery] = useState('');
  const [orgAnchor, setOrgAnchor] = useState<HTMLElement | null>(null);
  const [clusterAnchor, setClusterAnchor] = useState<HTMLElement | null>(null);

  const isAuditPage = pathname.includes('/audit-log');

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    navigate(
      `/clusters/${CLUSTER.id}/nodes${
        term ? `?search=${encodeURIComponent(term)}` : ''
      }`
    );
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setQuery('');
    }
  };

  return (
    <Box
      component="header"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        height: 56,
        flexShrink: 0,
        padding: '0 16px',
        backgroundColor: tokens.color.bg.surface,
        borderBottom: `1px solid ${tokens.color.border.neutral}`,
      }}
    >
      <Box
        component="img"
        src={logo}
        alt="CAST AI"
        width={20}
        height={26}
        sx={{ display: 'block', flexShrink: 0 }}
      />

      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          alignItems: 'center',
          gap: '6px',
        }}
      >
        <SwitcherButton
          label={CLUSTER.organization}
          ariaLabel="Switch organization"
          onClick={(event) => setOrgAnchor(event.currentTarget)}
        />
        <SwitcherButton
          label={CLUSTER.name}
          ariaLabel="Switch cluster"
          onClick={(event) => setClusterAnchor(event.currentTarget)}
        />
      </Box>

      <Divider orientation="vertical" flexItem sx={{ my: 1.5 }} />

      <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <Icons.Cloud
          size={16}
          aria-hidden="true"
          style={{ color: tokens.color.fg.secondary }}
        />
        <Typography variant="P12R" sx={{ color: tokens.color.fg.secondary }}>
          {CLUSTER.provider}
        </Typography>
        <Typography
          variant="P12M"
          aria-current={isAuditPage ? undefined : 'page'}
          sx={{ color: tokens.color.fg.primary }}
        >
          {isAuditPage ? 'Audit log' : 'Nodes'}
        </Typography>
      </Box>

      <Box
        sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: '4px' }}
      >
        <Box
          component="form"
          role="search"
          onSubmit={submitSearch}
          sx={{ display: { xs: 'none', md: 'block' } }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              width: 200,
              height: 30,
              padding: '0 8px',
              border: `1px solid ${tokens.color.border.neutral}`,
              borderRadius: tokens.radius.sm,
              backgroundColor: tokens.color.bg.surface,
              '&:focus-within': {
                borderColor: tokens.color.border.neutralStrong,
              },
            }}
          >
            <Icons.MagnifyingGlass
              size={14}
              aria-hidden="true"
              style={{ color: tokens.color.fg.secondary }}
            />
            <Box
              component="input"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search"
              aria-label="Search nodes"
              sx={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                width: '100%',
                fontFamily: tokens.typography.fontFamilyBody,
                fontSize: '12px',
                color: tokens.color.fg.primary,
              }}
            />
          </Box>
        </Box>

        <Button
          variant="ghost"
          size="sm"
          startIcon={<Icons.Sparkle size={14} weight="bold" />}
          onClick={() =>
            notify.info('OpsPilot is outside the scope of this prototype.')
          }
          testId="opspilot-button"
          sx={{
            border: `1px solid ${tokens.color.border.neutral}`,
            fontSize: '12px',
            fontWeight: 500,
            color: tokens.color.fg.link,
            display: { xs: 'none', lg: 'inline-flex' },
          }}
        >
          OpsPilot
        </Button>

        <IconButton
          size="sm"
          aria-label={
            mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
          }
          onClick={() => themeModeStore.toggle()}
          testId="theme-toggle"
        >
          <Icons.Moon size={16} />
        </IconButton>
        <IconButton
          size="sm"
          aria-label="Notifications"
          onClick={() => notify.info('You have no new notifications.')}
        >
          <Icons.Bell size={16} />
        </IconButton>
        <IconButton
          size="sm"
          aria-label="Help"
          onClick={() => notify.info('Help center is outside this prototype.')}
        >
          <Icons.Question size={16} />
        </IconButton>
        <IconButton size="sm" aria-label="Your profile" testId="profile-button">
          <Icons.UserCircle size={20} />
        </IconButton>
      </Box>

      <Menu
        anchorEl={orgAnchor}
        open={Boolean(orgAnchor)}
        onClose={() => setOrgAnchor(null)}
        MenuListProps={{ 'aria-label': 'Organizations' }}
      >
        <MenuItem selected onClick={() => setOrgAnchor(null)}>
          {CLUSTER.organization}
        </MenuItem>
        <MenuItem disabled>EU organization (not in demo)</MenuItem>
      </Menu>

      <Menu
        anchorEl={clusterAnchor}
        open={Boolean(clusterAnchor)}
        onClose={() => setClusterAnchor(null)}
        MenuListProps={{ 'aria-label': 'Clusters' }}
      >
        <MenuItem
          selected
          onClick={() => {
            setClusterAnchor(null);
            navigate(`/clusters/${CLUSTER.id}/nodes`);
          }}
        >
          {CLUSTER.name} · {CLUSTER.provider}
        </MenuItem>
        <MenuItem disabled>staging · gcp (not in demo)</MenuItem>
      </Menu>
    </Box>
  );
};
