import { useMemo, useState } from 'react';

import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';

import {
  Box,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@mui/material';

import {
  Button,
  Chip,
  EmptyState,
  FailedToLoad,
  Icons,
  Skeleton,
  SurfaceCard,
  Tooltip,
  Typography,
  tokens,
} from '@/design-system';
import type { CastNode } from '@/api/types';
import { CLUSTER } from '@/api/fixtures';
import { useNodeQuery } from '@/hooks/queries';
import { CopyButton } from '@/features/nodes/components/CopyButton';
import { NodeActionsMenu } from '@/features/nodes/components/NodeActionsMenu';
import { NodeStatusChip } from '@/features/nodes/components/NodeChips';
import { DeleteProtectionLock } from '@/features/delete-protection/components/DeleteProtectionLock';
import { DELETE_PROTECTION_COPY } from '@/features/delete-protection/constants';
import { useDeleteProtectionDialogs } from '@/features/delete-protection/useDeleteProtectionDialogs';
import { Page, PageHeader } from '@/main-layout/AppShell';

type DetailTab = 'overview' | 'metadata' | 'logs';

const DetailTabs = ({
  active,
  onChange,
}: {
  active: DetailTab;
  onChange: (tab: DetailTab) => void;
}) => {
  const tabs: { id: DetailTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'metadata', label: 'Metadata' },
    { id: 'logs', label: 'Logs' },
  ];

  return (
    <Box
      role="tablist"
      aria-label="Node details"
      sx={{
        display: 'flex',
        gap: '4px',
        borderBottom: `1px solid ${tokens.color.border.neutral}`,
        marginBottom: '16px',
      }}
    >
      {tabs.map((tab) => {
        const isActive = active === tab.id;
        return (
          <Box
            key={tab.id}
            component="button"
            type="button"
            role="tab"
            aria-selected={isActive}
            id={`details-tab-${tab.id}`}
            aria-controls={`details-panel-${tab.id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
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
            }}
          >
            {tab.label}
          </Box>
        );
      })}
    </Box>
  );
};

const StackedBar = ({
  requested,
  allocatable,
  overhead,
}: {
  requested: number;
  allocatable: number;
  overhead: number;
}) => {
  const total = Math.max(requested + allocatable + overhead, 1);
  const segments = [
    { value: requested, color: tokens.color.palette.blue300 },
    { value: allocatable, color: tokens.color.palette.grey200 },
    { value: overhead, color: tokens.color.palette.grey600 },
  ];

  return (
    <Box
      aria-hidden="true"
      sx={{
        display: 'flex',
        height: 8,
        borderRadius: tokens.radius.full,
        overflow: 'hidden',
        my: '12px',
      }}
    >
      {segments.map((segment, index) => (
        <Box
          key={index}
          sx={{
            width: `${(segment.value / total) * 100}%`,
            backgroundColor: segment.color,
          }}
        />
      ))}
    </Box>
  );
};

const LegendItem = ({
  color,
  label,
  value,
}: {
  color: string;
  label: string;
  value: string;
}) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      padding: '4px 0',
      fontSize: '10px',
      lineHeight: '16px',
      fontWeight: 700,
      letterSpacing: '0.04em',
      textTransform: 'uppercase',
      color: tokens.color.fg.secondary,
      fontFamily: tokens.typography.fontFamilyBody,
    }}
  >
    <Box
      aria-hidden="true"
      sx={{ width: 8, height: 8, borderRadius: '1px', backgroundColor: color }}
    />
    <span>{label}</span>
    <Box component="span" sx={{ ml: 'auto', color: tokens.color.fg.primary }}>
      {value}
    </Box>
  </Box>
);

const ResourceColumn = ({
  label,
  value,
  unit,
  requested,
  allocatable,
  overhead,
  requestedLabel,
  allocatableLabel,
  overheadLabel,
  testId,
}: {
  label: string;
  value: string;
  unit: string;
  requested: number;
  allocatable: number;
  overhead: number;
  requestedLabel: string;
  allocatableLabel: string;
  overheadLabel: string;
  testId: string;
}) => (
  <Box data-testid={testId} sx={{ padding: '16px 20px', minWidth: 200 }}>
    <Typography variant="P12R" sx={{ color: tokens.color.fg.secondary }}>
      {label}
    </Typography>
    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
      <Typography variant="H3" component="p">
        {value}
      </Typography>
      <Typography variant="P10R" sx={{ color: tokens.color.fg.secondary }}>
        {unit}
      </Typography>
    </Box>
    <StackedBar
      requested={requested}
      allocatable={allocatable}
      overhead={overhead}
    />
    <LegendItem
      color={tokens.color.palette.blue300}
      label={requestedLabel}
      value={`${requested}%`}
    />
    <LegendItem
      color={tokens.color.palette.grey200}
      label={allocatableLabel}
      value={`${allocatable}%`}
    />
    <LegendItem
      color={tokens.color.palette.grey600}
      label={overheadLabel}
      value={`${overhead}%`}
    />
  </Box>
);

const ResourcesCard = ({ node }: { node: CastNode }) => {
  const { cpu, memory, storage, gpuCount } = node.resources;

  return (
    <SurfaceCard title="Resources" padding="0" testId="node-resources">
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            lg: 'repeat(4, 1fr)',
          },
          '& > *:not(:last-of-type)': {
            borderRight: {
              lg: `1px solid ${tokens.color.border.neutralSubtle}`,
            },
            borderBottom: {
              xs: `1px solid ${tokens.color.border.neutralSubtle}`,
              lg: 'none',
            },
          },
        }}
      >
        <ResourceColumn
          label="CPU"
          value={String(cpu.provisioned)}
          unit="cpu provisioned"
          requested={cpu.requestedPercent}
          allocatable={cpu.allocatablePercent}
          overhead={cpu.overheadPercent}
          requestedLabel="Requested"
          allocatableLabel="Allocatable"
          overheadLabel="Overhead"
          testId="resource-cpu"
        />
        <ResourceColumn
          label="GiB"
          value={String(memory.provisionedGib)}
          unit="GiB provisioned"
          requested={memory.requestedPercent}
          allocatable={memory.allocatablePercent}
          overhead={memory.overheadPercent}
          requestedLabel="Requested"
          allocatableLabel="Allocatable"
          overheadLabel="Overhead"
          testId="resource-memory"
        />
        <Box sx={{ padding: '16px 20px' }}>
          <Typography variant="P12R" sx={{ color: 'text.secondary' }}>
            Storage
          </Typography>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              minHeight: 120,
              color: tokens.color.fg.secondary,
              textAlign: 'center',
            }}
          >
            <Icons.HardDrives size={20} aria-hidden="true" />
            <Typography variant="P12R">
              {storage
                ? `${storage.provisionedGib} GiB · ${storage.usedPercent}% used`
                : 'No storage stats for this node'}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ padding: '16px 20px' }}>
          <Typography variant="P12R" sx={{ color: 'text.secondary' }}>
            GPU
          </Typography>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              minHeight: 120,
              color: tokens.color.fg.secondary,
              textAlign: 'center',
            }}
          >
            <Icons.Cpu size={20} aria-hidden="true" />
            <Typography variant="P12R">
              {gpuCount > 0
                ? `${gpuCount} GPU${gpuCount === 1 ? '' : 's'} on this node`
                : 'No GPU on this node'}
            </Typography>
          </Box>
        </Box>
      </Box>
    </SurfaceCard>
  );
};

const PriceMetric = ({
  label,
  value,
  suffix = '/h',
}: {
  label: string;
  value: string;
  suffix?: string;
}) => (
  <Box>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
      <Typography
        variant="P10B"
        sx={{
          color: tokens.color.fg.secondary,
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
        }}
      >
        {label}
      </Typography>
      <Tooltip title={`${label} as reported by the pricing provider`}>
        <Box
          component="span"
          tabIndex={0}
          aria-label={`${label} information`}
          sx={{ display: 'inline-flex', color: 'text.secondary' }}
        >
          <Icons.Info size={10} aria-hidden="true" />
        </Box>
      </Tooltip>
    </Box>
    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: '2px' }}>
      <Typography variant="P16B">{value}</Typography>
      <Typography variant="P10R" sx={{ color: 'text.secondary' }}>
        {suffix}
      </Typography>
    </Box>
  </Box>
);

const PricingCard = ({ node }: { node: CastNode }) => {
  const { pricing } = node;

  return (
    <SurfaceCard title="Pricing details" testId="node-pricing">
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, 1fr)',
            lg: '1.1fr auto 1.1fr 1.1fr 1.1fr',
          },
          gap: '16px',
          alignItems: 'end',
        }}
      >
        <PriceMetric
          label="Instance list price"
          value={`$${pricing.listPricePerHour.toFixed(2)}`}
        />
        <Box
          aria-hidden="true"
          sx={{
            display: { xs: 'none', lg: 'flex' },
            alignItems: 'center',
            justifyContent: 'center',
            height: 24,
            color: tokens.color.fg.secondary,
          }}
        >
          <Icons.ArrowRight size={16} />
        </Box>
        <PriceMetric
          label="Instance effective price"
          value={`$${pricing.effectivePricePerHour.toFixed(2)}`}
        />
        <PriceMetric
          label="Effective per CPU"
          value={`$${pricing.effectivePricePerCpu.toFixed(2)}`}
        />
        <PriceMetric
          label="Effective per GiB memory"
          value={`$${pricing.effectivePricePerGibMemory.toFixed(2)}`}
        />
      </Box>
      <Divider sx={{ my: '16px' }} />
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          color: tokens.color.fg.secondary,
        }}
      >
        <Icons.Sparkle size={16} aria-hidden="true" />
        <Typography variant="P12R">
          No discounts or commitments applied
        </Typography>
      </Box>
    </SurfaceCard>
  );
};

const WorkloadsCard = ({ node }: { node: CastNode }) => {
  const [query, setQuery] = useState('');

  const workloads = useMemo(() => {
    const term = query.trim().toLowerCase();
    return node.workloads.filter(
      (workload) =>
        !term ||
        `${workload.name} ${workload.namespace} ${workload.type}`
          .toLowerCase()
          .includes(term)
    );
  }, [node.workloads, query]);

  return (
    <SurfaceCard
      title={`${node.workloads.length} Workloads`}
      padding="0"
      testId="node-workloads"
      action={
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            height: 30,
            width: 200,
            padding: '0 8px',
            border: `1px solid ${tokens.color.border.neutral}`,
            borderRadius: tokens.radius.sm,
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
            placeholder="Search workloads"
            aria-label="Search workloads on this node"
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
      }
    >
      <Box sx={{ overflowX: 'auto' }}>
        <Table aria-label="Workloads on this node" sx={{ minWidth: 720 }}>
          <TableHead>
            <TableRow>
              {[
                'Workload',
                'Type',
                'Pods on the node',
                'Namespace',
                'CPU',
                'Memory',
                'Bin packing ready',
              ].map((label) => (
                <TableCell
                  key={label}
                  scope="col"
                  sx={{
                    height: 36,
                    padding: '0 16px',
                    borderBottom: `1px solid ${tokens.color.border.neutral}`,
                    color: tokens.color.fg.secondary,
                    fontSize: '10px',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    fontFamily: tokens.typography.fontFamilyBody,
                  }}
                >
                  {label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {workloads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} sx={{ padding: 0 }}>
                  <EmptyState
                    title="No workloads match your search"
                    description="Clear the search to see all workloads on this node."
                    icon={<Icons.Database size={24} />}
                  />
                </TableCell>
              </TableRow>
            ) : (
              workloads.map((workload) => (
                <TableRow key={workload.id} hover>
                  <TableCell sx={{ height: 40, padding: '0 16px' }}>
                    <Typography variant="P12M">{workload.name}</Typography>
                  </TableCell>
                  <TableCell sx={{ height: 40, padding: '0 16px' }}>
                    {workload.type}
                  </TableCell>
                  <TableCell sx={{ height: 40, padding: '0 16px' }}>
                    {workload.podsOnNode}
                  </TableCell>
                  <TableCell sx={{ height: 40, padding: '0 16px' }}>
                    {workload.namespace}
                  </TableCell>
                  <TableCell sx={{ height: 40, padding: '0 16px' }}>
                    {workload.cpuCores.toFixed(2)}
                  </TableCell>
                  <TableCell sx={{ height: 40, padding: '0 16px' }}>
                    {workload.memoryGib.toFixed(2)} GiB
                  </TableCell>
                  <TableCell sx={{ height: 40, padding: '0 16px' }}>
                    <Tooltip
                      title={
                        workload.binPackingReady
                          ? 'Pods can be repacked onto other nodes without disruption'
                          : 'Pods cannot be repacked without disruption'
                      }
                    >
                      <Box
                        component="span"
                        tabIndex={0}
                        aria-label={
                          workload.binPackingReady
                            ? 'Bin packing ready'
                            : 'Not bin packing ready'
                        }
                        sx={{ display: 'inline-flex' }}
                      >
                        <Chip
                          color={
                            workload.binPackingReady ? 'success' : 'neutral'
                          }
                        >
                          {workload.binPackingReady ? 'Ready' : 'Blocked'}
                        </Chip>
                      </Box>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Box>
    </SurfaceCard>
  );
};

const MetadataPanel = ({ node }: { node: CastNode }) => {
  const rows: { label: string; value: string }[] = [
    { label: 'Instance type', value: node.metadata.instanceType },
    { label: 'Provider', value: node.metadata.provider },
    { label: 'Region', value: node.metadata.region },
    { label: 'Zone', value: node.metadata.zone },
    { label: 'Architecture', value: node.metadata.architecture },
    { label: 'Operating system', value: node.metadata.os },
    { label: 'Kubelet version', value: node.metadata.kubeletVersion },
    { label: 'Container runtime', value: node.metadata.containerRuntime },
    { label: 'Capacity', value: node.metadata.capacity },
    { label: 'Allocatable', value: node.metadata.allocatable },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <SurfaceCard title="Node metadata">
        <Box
          component="dl"
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: '12px 32px',
            margin: 0,
          }}
        >
          {rows.map((row) => (
            <Box key={row.label}>
              <Typography
                component="dt"
                variant="P10B"
                sx={{
                  color: tokens.color.fg.secondary,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                {row.label}
              </Typography>
              <Typography component="dd" variant="P12R" sx={{ margin: 0 }}>
                {row.value}
              </Typography>
            </Box>
          ))}
        </Box>
      </SurfaceCard>
      <SurfaceCard title="Labels">
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {Object.entries(node.metadata.labels).map(([key, value]) => (
            <Chip key={key} color="neutral">
              {`${key}=${value}`}
            </Chip>
          ))}
        </Box>
      </SurfaceCard>
      <SurfaceCard title="Taints">
        {node.metadata.taints.length === 0 ? (
          <Typography variant="P12R" sx={{ color: 'text.secondary' }}>
            No taints on this node.
          </Typography>
        ) : (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {node.metadata.taints.map((taint) => (
              <Chip key={taint} color="warning">
                {taint}
              </Chip>
            ))}
          </Box>
        )}
      </SurfaceCard>
    </Box>
  );
};

const LogsPanel = ({ node }: { node: CastNode }) => (
  <SurfaceCard title="Recent node logs" subtitle="Sample data">
    <Box
      component="ol"
      sx={{
        margin: 0,
        padding: 0,
        listStyle: 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        fontFamily: tokens.typography.fontFamilyCode,
        fontSize: '12px',
        lineHeight: '18px',
      }}
    >
      {[
        `kubelet: Node ${node.name} registered with cluster prod-us`,
        'kubelet: Successfully updated node status',
        'containerd: Runtime state recovered for 10 pods',
        'kubelet: Deleting stale pod sandbox for completed containers',
        'kubelet: Node condition Ready is True',
      ].map((line, index) => (
        <Box component="li" key={line} sx={{ display: 'flex', gap: '12px' }}>
          <span style={{ color: tokens.color.fg.secondary }}>
            {`00:0${index}:12`}
          </span>
          <span>{line}</span>
        </Box>
      ))}
    </Box>
  </SurfaceCard>
);

const DetailsSkeleton = () => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
    <Skeleton width={280} height={32} />
    <Skeleton width={360} height={20} />
    <SurfaceCard>
      <Skeleton height={160} />
    </SurfaceCard>
    <SurfaceCard>
      <Skeleton height={120} />
    </SurfaceCard>
  </Box>
);

const NodeDetailsPage = () => {
  const { nodeId } = useParams();
  const navigate = useNavigate();
  const { data: node, isLoading, isError, refetch } = useNodeQuery(nodeId);
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const { openDeleteNodeDialog, openEnableDialog, openDisableDialog } =
    useDeleteProtectionDialogs(CLUSTER.id);

  const backToList = () => navigate(`/clusters/${CLUSTER.id}/nodes`);

  if (isLoading) {
    return (
      <Page>
        <DetailsSkeleton />
      </Page>
    );
  }

  if (isError || !node) {
    return (
      <Page>
        <SurfaceCard padding="0">
          <FailedToLoad
            title="Failed to load node"
            description="The node may have been deleted or the request failed."
            onRetry={() => void refetch()}
          />
          <Box sx={{ display: 'flex', justifyContent: 'center', pb: 3 }}>
            <Button variant="secondary" onClick={backToList}>
              Back to nodes
            </Button>
          </Box>
        </SurfaceCard>
      </Page>
    );
  }

  return (
    <Page>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          marginBottom: '8px',
          fontSize: '12px',
          fontFamily: tokens.typography.fontFamilyBody,
        }}
      >
        <Box
          component={RouterLink}
          to={`/clusters/${CLUSTER.id}/nodes`}
          sx={{
            color: tokens.color.fg.secondary,
            textDecoration: 'none',
            '&:hover': { color: tokens.color.fg.primary },
          }}
        >
          Nodes
        </Box>
        <Icons.CaretRight
          size={10}
          aria-hidden="true"
          style={{ color: tokens.color.fg.secondary }}
        />
        <Typography variant="P12R" sx={{ color: tokens.color.fg.primary }}>
          {node.name}
        </Typography>
      </Box>

      <PageHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Typography variant="H3" component="h1">
              {node.name}
            </Typography>
            <CopyButton value={node.name} label="Node name" />
            <DeleteProtectionLock node={node} variant="details" size={18} />
          </Box>
        }
        meta={
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              flexWrap: 'wrap',
            }}
          >
            <NodeStatusChip status={node.status} />
            {node.isExtended ? (
              <Chip color="neutral">
                {DELETE_PROTECTION_COPY.extendedLabel}
              </Chip>
            ) : null}
            <Typography
              variant="C12"
              sx={{
                color: tokens.color.fg.secondary,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              {node.instanceType}
            </Typography>
            <Typography
              variant="P12R"
              sx={{ color: tokens.color.fg.secondary }}
            >
              {`${node.resources.cpu.provisioned} CPU, ${node.resources.memory.provisionedGib} GiB`}
            </Typography>
          </Box>
        }
        actions={
          <NodeActionsMenu
            node={node}
            variant="details"
            onDelete={(target) =>
              openDeleteNodeDialog(target, () => {
                backToList();
              })
            }
            onEnableProtection={openEnableDialog}
            onDisableProtection={openDisableDialog}
          />
        }
      />

      <DetailTabs active={activeTab} onChange={setActiveTab} />

      {activeTab === 'overview' ? (
        <Box
          role="tabpanel"
          id="details-panel-overview"
          aria-labelledby="details-tab-overview"
          tabIndex={0}
          sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
        >
          <ResourcesCard node={node} />
          <PricingCard node={node} />
          <WorkloadsCard node={node} />
        </Box>
      ) : null}

      {activeTab === 'metadata' ? (
        <Box
          role="tabpanel"
          id="details-panel-metadata"
          aria-labelledby="details-tab-metadata"
          tabIndex={0}
        >
          <MetadataPanel node={node} />
        </Box>
      ) : null}

      {activeTab === 'logs' ? (
        <Box
          role="tabpanel"
          id="details-panel-logs"
          aria-labelledby="details-tab-logs"
          tabIndex={0}
        >
          <LogsPanel node={node} />
        </Box>
      ) : null}
    </Page>
  );
};

export default NodeDetailsPage;
