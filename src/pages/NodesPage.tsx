import { useMemo, useState } from 'react';

import { useSearchParams } from 'react-router-dom';

import { Box, MenuItem, Popover, Select } from '@mui/material';

import {
  Button,
  EmptyState,
  Icons,
  SurfaceCard,
  Typography,
  notify,
  tokens,
} from '@/design-system';
import type { CastNode } from '@/api/types';
import { CLUSTER } from '@/api/fixtures';
import { useNodesQuery } from '@/hooks/queries';
import { NodesTable } from '@/features/nodes/NodesTable';
import { useDeleteProtectionDialogs } from '@/features/delete-protection/useDeleteProtectionDialogs';
import { Page, PageHeader } from '@/main-layout/AppShell';

type TabId = 'dashboard' | 'list' | 'topology';

const TABS: { id: TabId; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'list', label: 'List' },
  { id: 'topology', label: 'Network topology' },
];

type ProtectionFilter = 'all' | 'protected' | 'unprotected';

const FilterSelect = ({
  value,
  onChange,
  options,
  label,
  testId,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  label: string;
  testId: string;
}) => (
  <Select
    value={value}
    onChange={(event) => onChange(event.target.value)}
    displayEmpty
    size="small"
    inputProps={{ 'aria-label': label }}
    SelectDisplayProps={{ 'aria-label': label }}
    data-testid={testId}
    renderValue={(selected) =>
      options.find((option) => option.value === selected)?.label ?? label
    }
    MenuProps={{ MenuListProps: { 'aria-label': `${label} options` } }}
    sx={{
      height: 30,
      minWidth: 120,
      backgroundColor: tokens.color.bg.surface,
      fontSize: '12px',
      fontFamily: tokens.typography.fontFamilyBody,
      color: tokens.color.fg.primary,
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: tokens.color.border.neutral,
      },
      '&:hover .MuiOutlinedInput-notchedOutline': {
        borderColor: tokens.color.border.neutralStrong,
      },
      '& .MuiSelect-select': { padding: '4px 28px 4px 10px' },
      '& .MuiSelect-icon': { fontSize: 16, color: tokens.color.fg.secondary },
    }}
  >
    {options.map((option) => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </Select>
);

const SummaryStat = ({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) => (
  <SurfaceCard padding="16px 20px">
    <Typography variant="P12R" sx={{ color: tokens.color.fg.secondary }}>
      {label}
    </Typography>
    <Typography variant="H3" component="p" sx={{ mt: '4px' }}>
      {value}
    </Typography>
    {hint ? (
      <Typography variant="P12R" sx={{ color: tokens.color.fg.secondary }}>
        {hint}
      </Typography>
    ) : null}
  </SurfaceCard>
);

const NodesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data, isLoading, isError, refetch } = useNodesQuery();
  const { openDeleteNodeDialog } = useDeleteProtectionDialogs(CLUSTER.id);

  const [activeTab, setActiveTab] = useState<TabId>('list');
  const [workload, setWorkload] = useState('all');
  const [managedBy, setManagedBy] = useState('all');
  const [status, setStatus] = useState('all');
  const [protection, setProtection] = useState<ProtectionFilter>('all');
  const [filterAnchor, setFilterAnchor] = useState<HTMLElement | null>(null);

  const search = searchParams.get('search') ?? '';

  const nodes = useMemo(() => data ?? [], [data]);

  const filteredNodes = useMemo(
    () =>
      nodes.filter((node) => {
        const term = search.trim().toLowerCase();
        if (
          term &&
          !`${node.name} ${node.id} ${node.instanceType}`
            .toLowerCase()
            .includes(term)
        ) {
          return false;
        }
        if (workload !== 'all' && node.workload !== workload) {
          return false;
        }
        if (managedBy !== 'all' && node.managedBy !== managedBy) {
          return false;
        }
        if (status !== 'all' && node.status !== status) {
          return false;
        }
        if (protection === 'protected' && !node.deleteProtection) {
          return false;
        }
        if (protection === 'unprotected' && node.deleteProtection) {
          return false;
        }
        return true;
      }),
    [nodes, search, workload, managedBy, status, protection]
  );

  const isFiltered =
    Boolean(search) ||
    workload !== 'all' ||
    managedBy !== 'all' ||
    status !== 'all' ||
    protection !== 'all';

  const clearFilters = () => {
    setWorkload('all');
    setManagedBy('all');
    setStatus('all');
    setProtection('all');
    setSearchParams({}, { replace: true });
  };

  const handleSearch = (value: string) => {
    setSearchParams(value ? { search: value } : {}, { replace: true });
  };

  const handleDelete = (node: CastNode) => {
    openDeleteNodeDialog(node);
  };

  const protectedCount = nodes.filter((node) => node.deleteProtection).length;

  return (
    <Page>
      <PageHeader
        title={
          <Typography variant="H3" component="h1">
            Nodes
          </Typography>
        }
        actions={
          <Button
            variant="secondary"
            size="md"
            onClick={() =>
              notify.info(
                'Provisioning edge nodes is outside the scope of this prototype.'
              )
            }
            testId="provision-edge-nodes"
          >
            Provision edge nodes
          </Button>
        }
      />

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          flexWrap: 'wrap',
          marginBottom: '16px',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            height: 30,
            width: { xs: '100%', md: 320 },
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
            value={search}
            onChange={(event) => handleSearch(event.target.value)}
            placeholder="Search nodes"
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

        <FilterSelect
          label="Workload"
          value={workload}
          onChange={setWorkload}
          testId="workload-filter"
          options={[
            { value: 'all', label: 'Workload' },
            { value: 'default', label: 'default' },
            { value: 'kube-system', label: 'kube-system' },
          ]}
        />
        <FilterSelect
          label="Managed by"
          value={managedBy}
          onChange={setManagedBy}
          testId="managed-by-filter"
          options={[
            { value: 'all', label: 'Managed by' },
            { value: 'cast-ai', label: 'CAST AI' },
            { value: 'self-managed', label: 'Self-managed' },
          ]}
        />
        <FilterSelect
          label="Status"
          value={status}
          onChange={setStatus}
          testId="status-filter"
          options={[
            { value: 'all', label: 'Status' },
            { value: 'ready', label: 'Ready' },
            { value: 'not-ready', label: 'Not ready' },
            { value: 'draining', label: 'Draining' },
          ]}
        />

        <Button
          variant="ghost"
          size="md"
          startIcon={<Icons.FunnelSimple size={14} weight="bold" />}
          aria-haspopup="dialog"
          aria-expanded={Boolean(filterAnchor)}
          onClick={(event) =>
            setFilterAnchor(
              filterAnchor ? null : (event.currentTarget as HTMLElement)
            )
          }
          testId="open-filters"
          sx={{
            border: `1px solid ${
              protection !== 'all'
                ? tokens.color.action.primary
                : tokens.color.border.neutral
            }`,
            backgroundColor:
              protection !== 'all'
                ? tokens.color.bg.selection
                : tokens.color.bg.surface,
            fontSize: '12px',
          }}
        >
          Filter
          {protection !== 'all' ? ` (1)` : ''}
        </Button>
      </Box>

      <Popover
        open={Boolean(filterAnchor)}
        anchorEl={filterAnchor}
        onClose={() => setFilterAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              width: 280,
              padding: '16px',
              border: `1px solid ${tokens.color.border.neutral}`,
              borderRadius: tokens.radius.lg,
              boxShadow: tokens.shadow.dropdown,
            },
          },
        }}
      >
        <Typography variant="P12B" component="p" sx={{ mb: 1 }}>
          Delete protection
        </Typography>
        <Box
          role="radiogroup"
          aria-label="Delete protection filter"
          sx={{ display: 'flex', flexDirection: 'column', gap: '4px' }}
        >
          {(
            [
              { value: 'all', label: 'All nodes' },
              { value: 'protected', label: 'Protected only' },
              { value: 'unprotected', label: 'Unprotected only' },
            ] as { value: ProtectionFilter; label: string }[]
          ).map((option) => (
            <Box
              key={option.value}
              component="label"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '12px',
                fontFamily: tokens.typography.fontFamilyBody,
                color: tokens.color.fg.primary,
                cursor: 'pointer',
                padding: '4px 0',
              }}
            >
              <Box
                component="input"
                type="radio"
                name="delete-protection-filter"
                value={option.value}
                checked={protection === option.value}
                onChange={() => setProtection(option.value)}
                sx={{ accentColor: tokens.color.action.primary }}
              />
              {option.label}
            </Box>
          ))}
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
          <Button variant="text" size="sm" onClick={clearFilters}>
            Clear all
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setFilterAnchor(null)}
          >
            Done
          </Button>
        </Box>
      </Popover>

      <Box
        role="tablist"
        aria-label="Node views"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          borderBottom: `1px solid ${tokens.color.border.neutral}`,
          marginBottom: '16px',
        }}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <Box
              key={tab.id}
              component="button"
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`tabpanel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(event) => {
                if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') {
                  return;
                }
                event.preventDefault();
                const index = TABS.findIndex((item) => item.id === activeTab);
                const nextIndex =
                  event.key === 'ArrowRight'
                    ? (index + 1) % TABS.length
                    : (index - 1 + TABS.length) % TABS.length;
                setActiveTab(TABS[nextIndex].id);
              }}
              sx={{
                position: 'relative',
                height: 36,
                padding: '0 12px',
                border: 'none',
                background: 'transparent',
                color: isActive
                  ? tokens.color.fg.primary
                  : tokens.color.fg.secondary,
                fontFamily: tokens.typography.fontFamilyBody,
                fontSize: '12px',
                fontWeight: isActive ? 600 : 400,
                cursor: 'pointer',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  left: 8,
                  right: 8,
                  bottom: -1,
                  height: 2,
                  borderRadius: 2,
                  backgroundColor: isActive
                    ? tokens.color.action.primary
                    : 'transparent',
                },
                '&:hover': {
                  color: tokens.color.fg.primary,
                },
                '&:focus-visible': {
                  outline: `2px solid ${tokens.color.border.focus}`,
                  outlineOffset: -2,
                },
              }}
            >
              {tab.label}
            </Box>
          );
        })}
      </Box>

      {activeTab === 'list' ? (
        <Box
          role="tabpanel"
          id="tabpanel-list"
          aria-labelledby="tab-list"
          tabIndex={0}
        >
          <NodesTable
            nodes={filteredNodes}
            totalNodes={nodes.length}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => void refetch()}
            onDelete={handleDelete}
            isFiltered={isFiltered}
            onClearFilters={clearFilters}
          />
        </Box>
      ) : null}

      {activeTab === 'dashboard' ? (
        <Box
          role="tabpanel"
          id="tabpanel-dashboard"
          aria-labelledby="tab-dashboard"
          tabIndex={0}
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
          }}
        >
          <SummaryStat label="Nodes" value={String(nodes.length)} />
          <SummaryStat
            label="Delete protected"
            value={String(protectedCount)}
            hint="Not removed by the autoscaler"
          />
          <SummaryStat
            label="Unprotected"
            value={String(nodes.length - protectedCount)}
            hint="May be removed by the autoscaler"
          />
        </Box>
      ) : null}

      {activeTab === 'topology' ? (
        <SurfaceCard padding="0">
          <EmptyState
            icon={<Icons.SquaresFour size={24} />}
            title="Network topology isn’t part of this prototype"
            description="This demo focuses on delete protection flows in the node list and node details pages."
            action={
              <Button variant="secondary" onClick={() => setActiveTab('list')}>
                Back to list
              </Button>
            }
          />
        </SurfaceCard>
      ) : null}
    </Page>
  );
};

export default NodesPage;
