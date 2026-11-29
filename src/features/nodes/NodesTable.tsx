import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { Link as RouterLink } from 'react-router-dom';

import {
  Box,
  Checkbox as MuiCheckbox,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@mui/material';

import {
  Button,
  EmptyState,
  FailedToLoad,
  Icons,
  Skeleton,
  Tooltip,
  Typography,
  notify,
  tokens,
} from '@/design-system';
import type { CastNode } from '@/api/types';

import { CopyButton } from './components/CopyButton';
import { DeleteProtectionLock } from '@/features/delete-protection/components/DeleteProtectionLock';
import { NodeActionsMenu } from './components/NodeActionsMenu';
import { NodeStatusChip, ResourceOfferingChip } from './components/NodeChips';
import { ResourceUsageCell } from './components/ResourceUsageCell';

type TableView = 'default' | 'utilization' | 'pricing' | 'metadata';

type SortColumn = 'name' | 'type' | 'price' | 'cpu' | 'memory' | 'status';

type SortState = { column: SortColumn; direction: 'asc' | 'desc' };

export type NodesTableProps = {
  nodes: CastNode[];
  totalNodes: number;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onDelete: (node: CastNode) => void;
  isFiltered: boolean;
  onClearFilters: () => void;
};

const VIEWS: { id: TableView; label: string }[] = [
  { id: 'default', label: 'Default' },
  { id: 'utilization', label: 'Utilization' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'metadata', label: 'Metadata' },
];

const headerCellSx = {
  height: 36,
  padding: '0 8px',
  borderBottom: `1px solid ${tokens.color.border.neutral}`,
  backgroundColor: tokens.color.bg.surface,
  color: tokens.color.fg.secondary,
  fontFamily: tokens.typography.fontFamilyBody,
  fontSize: '10px',
  lineHeight: '16px',
  fontWeight: 700,
  letterSpacing: '0.04em',
  textTransform: 'uppercase',
  whiteSpace: 'nowrap',
} as const;

const bodyCellSx = {
  height: 44,
  padding: '0 8px',
  borderBottom: `1px solid ${tokens.color.border.neutralSubtle}`,
  fontSize: '12px',
  color: tokens.color.fg.primary,
  whiteSpace: 'nowrap',
} as const;

const SortHeader = ({
  label,
  column,
  sort,
  onSort,
  info,
}: {
  label: string;
  column: SortColumn;
  sort: SortState;
  onSort: (column: SortColumn) => void;
  info?: string;
}) => {
  const isActive = sort.column === column;
  const header = (
    <Box
      component="button"
      type="button"
      onClick={() => onSort(column)}
      aria-label={`Sort by ${label}`}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: 0,
        border: 'none',
        background: 'transparent',
        color: isActive ? tokens.color.fg.primary : 'inherit',
        font: 'inherit',
        textTransform: 'uppercase',
        letterSpacing: 'inherit',
        cursor: 'pointer',
        '&:focus-visible': {
          outline: `2px solid ${tokens.color.border.focus}`,
          outlineOffset: 2,
        },
      }}
    >
      {label}
      <Icons.ArrowsDownUp
        size={10}
        weight="bold"
        aria-hidden="true"
        style={{ opacity: isActive ? 1 : 0.5 }}
      />
    </Box>
  );

  if (!info) {
    return header;
  }

  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
      {header}
      <Tooltip title={info}>
        <Box
          component="span"
          tabIndex={0}
          aria-label={`${label} information`}
          sx={{ display: 'inline-flex', color: 'inherit', cursor: 'help' }}
        >
          <Icons.Info size={10} aria-hidden="true" />
        </Box>
      </Tooltip>
    </Box>
  );
};

const formatPrice = (value: number) =>
  `$${value >= 1 ? value.toFixed(1) : value.toFixed(3)}`;

const PriceCell = ({ value }: { value: number }) => (
  <Box sx={{ display: 'inline-flex', alignItems: 'baseline', gap: '2px' }}>
    <Typography variant="P12R">{formatPrice(value)}</Typography>
    <Typography variant="P10R" sx={{ color: tokens.color.fg.secondary }}>
      /h
    </Typography>
  </Box>
);

const compareNodes = (
  left: CastNode,
  right: CastNode,
  column: SortColumn
): number => {
  switch (column) {
    case 'name':
      return left.name.localeCompare(right.name);
    case 'type':
      return left.instanceType.localeCompare(right.instanceType);
    case 'price':
      return (
        left.pricing.effectivePricePerHour - right.pricing.effectivePricePerHour
      );
    case 'cpu':
      return (
        left.resources.cpu.requestedPercent -
        right.resources.cpu.requestedPercent
      );
    case 'memory':
      return (
        left.resources.memory.requestedPercent -
        right.resources.memory.requestedPercent
      );
    case 'status':
      return left.status.localeCompare(right.status);
    default:
      return 0;
  }
};

export const NodesTable = ({
  nodes,
  totalNodes,
  isLoading,
  isError,
  onRetry,
  onDelete,
  isFiltered,
  onClearFilters,
}: NodesTableProps) => {
  const [view, setView] = useState<TableView>('default');
  const [sort, setSort] = useState<SortState>({
    column: 'name',
    // Descending keeps the extended (edge) node last, matching the design.
    direction: 'desc',
  });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const visibleColumns = useMemo(() => {
    switch (view) {
      case 'utilization':
        return {
          type: false,
          managedBy: false,
          offering: false,
          price: false,
          cpu: true,
          memory: true,
          gpu: true,
          ephemeral: true,
          status: true,
        };
      case 'pricing':
        return {
          type: true,
          managedBy: false,
          offering: true,
          price: true,
          cpu: true,
          memory: true,
          gpu: false,
          ephemeral: false,
          status: false,
        };
      case 'metadata':
        return {
          type: true,
          managedBy: true,
          offering: true,
          price: false,
          cpu: false,
          memory: false,
          gpu: false,
          ephemeral: false,
          status: true,
        };
      default:
        return {
          type: true,
          managedBy: true,
          offering: true,
          price: true,
          cpu: true,
          memory: true,
          gpu: true,
          ephemeral: true,
          status: true,
        };
    }
  }, [view]);

  const sortedNodes = useMemo(() => {
    const direction = sort.direction === 'asc' ? 1 : -1;
    return [...nodes].sort(
      (left, right) => compareNodes(left, right, sort.column) * direction
    );
  }, [nodes, sort]);

  const toggleSort = (column: SortColumn) => {
    setSort((current) =>
      current.column === column
        ? {
            column,
            direction: current.direction === 'asc' ? 'desc' : 'asc',
          }
        : { column, direction: 'asc' }
    );
  };

  const allSelected =
    sortedNodes.length > 0 && selectedIds.length === sortedNodes.length;

  const toggleAll = () => {
    setSelectedIds(allSelected ? [] : sortedNodes.map((node) => node.id));
  };

  const toggleRow = (nodeId: string) => {
    setSelectedIds((current) =>
      current.includes(nodeId)
        ? current.filter((id) => id !== nodeId)
        : [...current, nodeId]
    );
  };

  const selectedNodes = nodes.filter((node) => selectedIds.includes(node.id));

  const recordsLabel = isFiltered
    ? `${sortedNodes.length} of ${totalNodes} nodes`
    : `${sortedNodes.length} ${sortedNodes.length === 1 ? 'node' : 'nodes'}`;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: tokens.color.bg.surface,
        border: `1px solid ${tokens.color.border.neutral}`,
        borderRadius: tokens.radius.lg,
        overflow: 'hidden',
        minWidth: 0,
        maxWidth: '100%',
      }}
      data-testid="nodes-table-card"
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          minHeight: 44,
          padding: '6px 8px 6px 16px',
          flexWrap: 'wrap',
        }}
      >
        <Typography variant="P14B" component="p" data-testid="nodes-count">
          {recordsLabel}
        </Typography>
        <Box
          sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Box
            role="group"
            aria-label="Table view"
            sx={{
              display: 'flex',
              alignItems: 'center',
              padding: 2,
              gap: 2,
              border: `1px solid ${tokens.color.border.neutral}`,
              borderRadius: tokens.radius.sm,
            }}
          >
            {VIEWS.map((option) => (
              <Box
                key={option.id}
                component="button"
                type="button"
                aria-pressed={view === option.id}
                onClick={() => setView(option.id)}
                sx={{
                  height: 24,
                  padding: '0 8px',
                  border: 'none',
                  borderRadius: tokens.radius.xs,
                  backgroundColor:
                    view === option.id
                      ? tokens.color.bg.selection
                      : 'transparent',
                  color:
                    view === option.id
                      ? tokens.color.fg.primary
                      : tokens.color.fg.secondary,
                  fontFamily: tokens.typography.fontFamilyBody,
                  fontSize: '12px',
                  fontWeight: view === option.id ? 600 : 400,
                  cursor: 'pointer',
                  '&:hover': { backgroundColor: tokens.color.palette.grey100 },
                }}
              >
                {option.label}
              </Box>
            ))}
          </Box>
          <Tooltip title="Column settings are fixed in this prototype.">
            <Box
              component="span"
              tabIndex={0}
              aria-label="Column settings"
              sx={{
                display: 'inline-flex',
                padding: '6px',
                color: tokens.color.fg.secondary,
                cursor: 'help',
              }}
            >
              <Icons.Gear size={14} aria-hidden="true" />
            </Box>
          </Tooltip>
        </Box>
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '0 16px 12px',
          flexWrap: 'wrap',
        }}
      >
        <Typography variant="P12R" sx={{ color: 'text.secondary' }}>
          Delete protection is managed from the node actions menu.
        </Typography>
        {isFiltered ? (
          <Button
            variant="text"
            size="sm"
            onClick={onClearFilters}
            testId="clear-node-filters"
          >
            Clear all
          </Button>
        ) : null}
      </Box>

      {selectedNodes.length > 0 ? (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '8px 16px',
            backgroundColor: tokens.color.bg.selection,
            borderTop: `1px solid ${tokens.color.border.neutralSubtle}`,
          }}
        >
          <Typography variant="P12M" component="p">
            {selectedNodes.length} selected
          </Typography>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              notify.info(
                `Draining ${selectedNodes.length} node(s) is simulated in this prototype.`
              )
            }
          >
            Drain nodes
          </Button>
          <Tooltip
            title={
              selectedNodes.length === 1
                ? ''
                : 'Select a single node to delete in this prototype.'
            }
          >
            <Box
              component="span"
              sx={{ display: 'inline-flex' }}
              tabIndex={selectedNodes.length === 1 ? -1 : 0}
            >
              <Button
                variant="ghost"
                size="sm"
                disabled={selectedNodes.length !== 1}
                onClick={() => onDelete(selectedNodes[0])}
                sx={{ color: tokens.color.palette.red500 }}
              >
                Delete node
              </Button>
            </Box>
          </Tooltip>
          <Button
            variant="text"
            size="sm"
            onClick={() => setSelectedIds([])}
            sx={{ ml: 'auto' }}
          >
            Clear selection
          </Button>
        </Box>
      ) : null}

      <Divider />

      <Box sx={{ overflowX: 'auto', maxWidth: '100%' }}>
        <Table sx={{ minWidth: 960 }} aria-label="Cluster nodes">
          <caption className="visually-hidden">
            Nodes in cluster {`prod-us`}, including delete protection status
          </caption>
          <TableHead>
            <TableRow>
              <TableCell sx={{ ...headerCellSx, width: 36, paddingLeft: 16 }}>
                <MuiCheckbox
                  checked={allSelected}
                  indeterminate={
                    selectedIds.length > 0 &&
                    selectedIds.length < sortedNodes.length
                  }
                  onChange={toggleAll}
                  inputProps={{ 'aria-label': 'Select all nodes' }}
                  size="small"
                  sx={{ padding: '4px' }}
                />
              </TableCell>
              <TableCell sx={headerCellSx} scope="col">
                <SortHeader
                  label="ID / Name"
                  column="name"
                  sort={sort}
                  onSort={toggleSort}
                />
              </TableCell>
              {visibleColumns.type ? (
                <TableCell sx={headerCellSx} scope="col">
                  <SortHeader
                    label="Type"
                    column="type"
                    sort={sort}
                    onSort={toggleSort}
                  />
                </TableCell>
              ) : null}
              {visibleColumns.managedBy ? (
                <TableCell sx={headerCellSx} scope="col">
                  Managed by
                </TableCell>
              ) : null}
              {visibleColumns.offering ? (
                <TableCell sx={headerCellSx} scope="col">
                  Res. offering
                </TableCell>
              ) : null}
              {visibleColumns.price ? (
                <TableCell sx={headerCellSx} scope="col">
                  <SortHeader
                    label="Effective price"
                    column="price"
                    sort={sort}
                    onSort={toggleSort}
                  />
                </TableCell>
              ) : null}
              {visibleColumns.cpu ? (
                <TableCell sx={headerCellSx} scope="col">
                  <SortHeader
                    label="CPU"
                    column="cpu"
                    sort={sort}
                    onSort={toggleSort}
                    info="CPU cores reserved by pod requests on the node"
                  />
                </TableCell>
              ) : null}
              {visibleColumns.memory ? (
                <TableCell sx={headerCellSx} scope="col">
                  <SortHeader
                    label="Mem."
                    column="memory"
                    sort={sort}
                    onSort={toggleSort}
                    info="Memory reserved by pod requests on the node"
                  />
                </TableCell>
              ) : null}
              {visibleColumns.gpu ? (
                <TableCell sx={headerCellSx} scope="col">
                  GPU
                </TableCell>
              ) : null}
              {visibleColumns.ephemeral ? (
                <TableCell sx={headerCellSx} scope="col">
                  Eph.
                </TableCell>
              ) : null}
              {visibleColumns.status ? (
                <TableCell sx={headerCellSx} scope="col">
                  <SortHeader
                    label="Status"
                    column="status"
                    sort={sort}
                    onSort={toggleSort}
                  />
                </TableCell>
              ) : null}
              <TableCell sx={{ ...headerCellSx, width: 48 }} scope="col">
                <span className="visually-hidden">Actions</span>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <TableRow key={`skeleton-${index}`}>
                  <TableCell sx={{ ...bodyCellSx, paddingLeft: 16 }}>
                    <Skeleton width={16} height={16} />
                  </TableCell>
                  <TableCell sx={bodyCellSx}>
                    <Skeleton width={220} height={14} />
                  </TableCell>
                  <TableCell sx={bodyCellSx}>
                    <Skeleton width={120} height={14} />
                  </TableCell>
                  <TableCell sx={bodyCellSx}>
                    <Skeleton width={80} height={14} />
                  </TableCell>
                  <TableCell sx={bodyCellSx}>
                    <Skeleton width={60} height={14} />
                  </TableCell>
                  <TableCell sx={bodyCellSx}>
                    <Skeleton width={90} height={14} />
                  </TableCell>
                  <TableCell sx={bodyCellSx}>
                    <Skeleton width={64} height={14} />
                  </TableCell>
                  <TableCell sx={bodyCellSx}>
                    <Skeleton width={64} height={14} />
                  </TableCell>
                  <TableCell sx={bodyCellSx}>
                    <Skeleton width={60} height={14} />
                  </TableCell>
                </TableRow>
              ))
            ) : isError ? (
              <TableRow>
                <TableCell colSpan={11} sx={{ padding: 0 }}>
                  <FailedToLoad
                    title="Failed to load nodes"
                    onRetry={onRetry}
                  />
                </TableCell>
              </TableRow>
            ) : sortedNodes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={11} sx={{ padding: 0 }}>
                  {totalNodes === 0 ? (
                    <EmptyState
                      title="No nodes in this cluster"
                      description="Provision a node or reset the demo data to start again."
                      icon={<Icons.Cube size={24} />}
                      testId="nodes-empty-state"
                    />
                  ) : (
                    <EmptyState
                      title="No nodes match your filters"
                      description="Try a different search term or clear the filters."
                      icon={<Icons.MagnifyingGlass size={24} />}
                      testId="nodes-no-results"
                      action={
                        <Button variant="secondary" onClick={onClearFilters}>
                          Clear filters
                        </Button>
                      }
                    />
                  )}
                </TableCell>
              </TableRow>
            ) : (
              sortedNodes.map((node) => {
                const isSelected = selectedIds.includes(node.id);
                const rowCells: ReactNode[] = [];

                rowCells.push(
                  <TableCell key="name" sx={{ ...bodyCellSx, paddingLeft: 8 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '2px',
                        maxWidth: 260,
                      }}
                    >
                      <CopyButton value={node.id} label="Node ID" />
                      <Box
                        component={RouterLink}
                        to={`/clusters/prod-us/nodes/${node.id}`}
                        sx={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          color: tokens.color.fg.link,
                          textDecoration: 'none',
                          fontSize: '12px',
                          '&:hover': { textDecoration: 'underline' },
                          '&:focus-visible': {
                            outline: `2px solid ${tokens.color.border.focus}`,
                            outlineOffset: 2,
                            borderRadius: '2px',
                          },
                        }}
                      >
                        {node.name}
                      </Box>
                      <DeleteProtectionLock node={node} />
                    </Box>
                  </TableCell>
                );

                if (visibleColumns.type) {
                  rowCells.push(
                    <TableCell key="type" sx={{ ...bodyCellSx, maxWidth: 150 }}>
                      <Typography variant="P12R" noWrap>
                        {node.instanceType}
                      </Typography>
                    </TableCell>
                  );
                }

                if (visibleColumns.managedBy) {
                  rowCells.push(
                    <TableCell key="managedBy" sx={bodyCellSx}>
                      <Tooltip
                        title={
                          node.managedBy === 'cast-ai'
                            ? 'Managed by CAST AI'
                            : 'Self-managed'
                        }
                      >
                        <Box
                          component="span"
                          tabIndex={0}
                          aria-label={
                            node.managedBy === 'cast-ai'
                              ? 'Managed by CAST AI'
                              : 'Self-managed'
                          }
                          sx={{
                            display: 'inline-flex',
                            color: tokens.color.fg.primary,
                            cursor: 'help',
                          }}
                        >
                          <Icons.Hexagon size={16} aria-hidden="true" />
                        </Box>
                      </Tooltip>
                    </TableCell>
                  );
                }

                if (visibleColumns.offering) {
                  rowCells.push(
                    <TableCell key="offering" sx={bodyCellSx}>
                      {node.isExtended ? (
                        <Typography
                          variant="P12R"
                          sx={{ color: tokens.color.fg.secondary }}
                        >
                          N/A
                        </Typography>
                      ) : (
                        <ResourceOfferingChip
                          offering={node.resourceOffering}
                        />
                      )}
                    </TableCell>
                  );
                }

                if (visibleColumns.price) {
                  rowCells.push(
                    <TableCell key="price" sx={bodyCellSx}>
                      <PriceCell value={node.pricing.effectivePricePerHour} />
                    </TableCell>
                  );
                }

                if (visibleColumns.cpu) {
                  rowCells.push(
                    <TableCell key="cpu" sx={bodyCellSx}>
                      <ResourceUsageCell
                        value={String(node.resources.cpu.provisioned)}
                        percentage={node.resources.cpu.requestedPercent}
                      />
                    </TableCell>
                  );
                }

                if (visibleColumns.memory) {
                  rowCells.push(
                    <TableCell key="memory" sx={bodyCellSx}>
                      <ResourceUsageCell
                        value={`${node.resources.memory.provisionedGib} GiB`}
                        percentage={node.resources.memory.requestedPercent}
                      />
                    </TableCell>
                  );
                }

                if (visibleColumns.gpu) {
                  rowCells.push(
                    <TableCell key="gpu" sx={bodyCellSx}>
                      {node.resources.gpuCount}
                    </TableCell>
                  );
                }

                if (visibleColumns.ephemeral) {
                  rowCells.push(
                    <TableCell key="ephemeral" sx={bodyCellSx}>
                      {node.resources.storage
                        ? `${(
                            node.resources.storage.provisionedGib / 42
                          ).toFixed(1)} GiB`
                        : '—'}
                    </TableCell>
                  );
                }

                if (visibleColumns.status) {
                  rowCells.push(
                    <TableCell key="status" sx={bodyCellSx}>
                      <NodeStatusChip status={node.status} />
                    </TableCell>
                  );
                }

                return (
                  <TableRow
                    key={node.id}
                    hover
                    selected={isSelected}
                    data-testid={`node-row-${node.id}`}
                    sx={{
                      '&:last-of-type td': { borderBottom: 'none' },
                      '&:hover': {
                        backgroundColor: tokens.color.palette.grey50,
                      },
                    }}
                  >
                    <TableCell sx={{ ...bodyCellSx, paddingLeft: 16 }}>
                      <MuiCheckbox
                        checked={isSelected}
                        onChange={() => toggleRow(node.id)}
                        inputProps={{ 'aria-label': `Select ${node.name}` }}
                        size="small"
                        sx={{ padding: '4px' }}
                      />
                    </TableCell>
                    {rowCells}
                    <TableCell sx={{ ...bodyCellSx, paddingRight: 8 }}>
                      <NodeActionsMenu
                        node={node}
                        variant="list"
                        onDelete={onDelete}
                      />
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Box>
    </Box>
  );
};
