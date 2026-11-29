import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';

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
  HexIcon,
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

const CARD_STROKE = `inset 0 0 0 1px ${tokens.color.palette.grey100}`;

const statLabelSx = {
  fontSize: '12px',
  lineHeight: '18px',
  fontWeight: 600,
  color: tokens.color.fg.primary,
} as const;

const statCaptionSx = {
  fontSize: '12px',
  lineHeight: '18px',
  color: tokens.color.fg.secondary,
} as const;

const StackedBar = ({
  requested,
  allocatable,
  overhead,
}: {
  requested: number;
  allocatable: number;
  overhead: number;
}) => (
  <Box
    role="presentation"
    sx={{
      display: 'flex',
      height: 8,
      borderRadius: '999px',
      overflow: 'hidden',
      backgroundColor: tokens.color.palette.grey200,
    }}
  >
    <Box
      sx={{
        width: `${requested}%`,
        flexShrink: 0,
        backgroundColor: tokens.color.palette.blue400,
      }}
    />
    <Box
      sx={{
        width: `${allocatable}%`,
        flexShrink: 0,
        backgroundColor: tokens.color.palette.grey200,
      }}
    />
    {overhead > 0 ? (
      <Box
        sx={{
          width: '1px',
          flexShrink: 0,
          backgroundColor: tokens.color.bg.surface,
        }}
      />
    ) : null}
    <Box
      sx={{
        width: `${overhead}%`,
        flexShrink: 0,
        backgroundColor: tokens.color.palette.grey600,
      }}
    />
  </Box>
);

const LegendRow = ({
  color,
  label,
  value,
}: {
  color: string;
  label: string;
  value: number;
}) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px', height: 18 }}>
    <Box
      aria-hidden="true"
      sx={{
        width: 8,
        height: 8,
        borderRadius: '2px',
        backgroundColor: color,
        flexShrink: 0,
      }}
    />
    <Typography
      sx={{
        flex: 1,
        fontSize: '10px',
        lineHeight: '12px',
        fontWeight: 500,
        letterSpacing: 0,
        textTransform: 'uppercase',
        color: tokens.color.fg.secondary,
      }}
    >
      {label}
    </Typography>
    <Typography
      sx={{
        fontSize: '12px',
        lineHeight: '18px',
        color: tokens.color.fg.primary,
      }}
    >
      {value}%
    </Typography>
  </Box>
);

const ResourceCardShell = ({
  children,
  testId,
}: {
  children: ReactNode;
  testId?: string;
}) => (
  <Box
    data-testid={testId}
    sx={{
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
      minHeight: 210,
      padding: '16px',
      backgroundColor: tokens.color.bg.surface,
      borderRadius: '6px',
      boxShadow: CARD_STROKE,
    }}
  >
    {children}
  </Box>
);

const StatCard = ({
  label,
  value,
  unit,
  requested,
  allocatable,
  overhead,
  testId,
}: {
  label: string;
  value: string;
  unit: string;
  requested: number;
  allocatable: number;
  overhead: number;
  testId: string;
}) => (
  <ResourceCardShell testId={testId}>
    <Typography sx={statLabelSx}>{label}</Typography>
    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
      <Typography
        sx={{
          fontSize: '28px',
          lineHeight: '36px',
          fontWeight: 600,
          color: tokens.color.fg.primary,
        }}
      >
        {value}
      </Typography>
      <Typography sx={statCaptionSx}>{unit}</Typography>
    </Box>
    <StackedBar
      requested={requested}
      allocatable={allocatable}
      overhead={overhead}
    />
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <LegendRow
        color={tokens.color.palette.blue400}
        label="Requested"
        value={requested}
      />
      <LegendRow
        color={tokens.color.palette.grey200}
        label="Allocatable"
        value={allocatable}
      />
      <LegendRow
        color={tokens.color.palette.grey600}
        label="Overhead"
        value={overhead}
      />
    </Box>
  </ResourceCardShell>
);

const EmptyStatCard = ({
  label,
  text,
  testId,
}: {
  label: string;
  text: string;
  testId: string;
}) => (
  <ResourceCardShell testId={testId}>
    <Typography sx={statLabelSx}>{label}</Typography>
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        textAlign: 'center',
      }}
    >
      <HexIcon size={34} testId="resource-hex-icon" />
      <Typography sx={statCaptionSx}>{text}</Typography>
    </Box>
  </ResourceCardShell>
);

const StorageStatCard = ({ node }: { node: CastNode }) => {
  const storage = node.resources.storage;
  if (!storage) {
    return (
      <EmptyStatCard
        label="Storage"
        text="No storage stats for this node"
        testId="resource-storage"
      />
    );
  }
  return (
    <StatCard
      label="Storage"
      value={String(storage.provisionedGib)}
      unit="GiB provisioned"
      requested={storage.usedPercent}
      allocatable={100 - storage.usedPercent}
      overhead={0}
      testId="resource-storage"
    />
  );
};

const ResourcesCard = ({ node }: { node: CastNode }) => {
  const { cpu, memory, gpuCount } = node.resources;

  return (
    <SurfaceCard
      title="Resources"
      padding="16px 16px 32px"
      testId="node-resources"
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            lg: 'repeat(4, 1fr)',
          },
          gap: '16px',
        }}
      >
        <StatCard
          label="CPU"
          value={String(cpu.provisioned)}
          unit="cpu provisioned"
          requested={cpu.requestedPercent}
          allocatable={cpu.allocatablePercent}
          overhead={cpu.overheadPercent}
          testId="resource-cpu"
        />
        <StatCard
          label="GiB"
          value={String(memory.provisionedGib)}
          unit="GiB provisioned"
          requested={memory.requestedPercent}
          allocatable={memory.allocatablePercent}
          overhead={memory.overheadPercent}
          testId="resource-memory"
        />
        <StorageStatCard node={node} />
        {gpuCount > 0 ? (
          <StatCard
            label="GPU"
            value={String(gpuCount)}
            unit={`GPU${gpuCount === 1 ? '' : 's'} provisioned`}
            requested={0}
            allocatable={100}
            overhead={0}
            testId="resource-gpu"
          />
        ) : (
          <EmptyStatCard
            label="GPU"
            text="No GPU on this node"
            testId="resource-gpu"
          />
        )}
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
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
      <Typography
        sx={{
          fontSize: '10px',
          lineHeight: '12px',
          fontWeight: 600,
          color: tokens.color.fg.secondary,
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
          <Icons.Info size={12} aria-hidden="true" />
        </Box>
      </Tooltip>
    </Box>
    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: '2px' }}>
      <Typography
        sx={{
          fontSize: '14px',
          lineHeight: '22px',
          fontWeight: 600,
          color: tokens.color.fg.primary,
        }}
      >
        {value}
      </Typography>
      <Typography
        sx={{
          fontSize: '12px',
          lineHeight: '18px',
          color: tokens.color.fg.secondary,
        }}
      >
        {suffix}
      </Typography>
    </Box>
  </Box>
);

const PricingCard = ({ node }: { node: CastNode }) => {
  const { pricing } = node;
  const dividerSx = { height: 40, alignSelf: 'center', margin: 0 } as const;

  return (
    <SurfaceCard
      title="Pricing details"
      padding="16px 16px 32px"
      testId="node-pricing"
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '24px',
            flexWrap: 'wrap',
          }}
        >
          <PriceMetric
            label="INSTANCE LIST PRICE"
            value={`$${pricing.listPricePerHour.toFixed(2)}`}
          />
          <Box
            aria-hidden="true"
            sx={{
              display: 'flex',
              alignItems: 'center',
              alignSelf: 'center',
              height: 20,
              color: tokens.color.fg.primary,
            }}
          >
            <Icons.ArrowRight size={20} />
          </Box>
          <PriceMetric
            label="INSTANCE EFFECTIVE PRICE"
            value={`$${pricing.effectivePricePerHour.toFixed(2)}`}
          />
          <Divider orientation="vertical" flexItem sx={dividerSx} />
          <PriceMetric
            label="EFFECTIVE PER CPU"
            value={`$${pricing.effectivePricePerCpu.toFixed(2)}`}
          />
          <Divider orientation="vertical" flexItem sx={dividerSx} />
          <PriceMetric
            label="EFFECTIVE PER GIB MEMORY"
            value={`$${pricing.effectivePricePerGibMemory.toFixed(2)}`}
          />
        </Box>
        <Divider />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
            padding: '16px 0',
          }}
        >
          <HexIcon size={34} testId="pricing-hex-icon" />
          <Typography sx={statCaptionSx}>
            No discounts or commitments applied
          </Typography>
        </Box>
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
                    lineHeight: '12px',
                    fontWeight: 600,
                    letterSpacing: 0,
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
