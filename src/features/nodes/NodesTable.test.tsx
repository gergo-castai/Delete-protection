import { describe, expect, it, vi } from 'vitest';

import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { mockDb } from '@/api/mockDb';
import { renderWithProviders } from '@/test-utils/render';
import { NodesTable } from './NodesTable';

const allNodes = () => mockDb.listNodes();

const renderTable = (
  overrides: Partial<Parameters<typeof NodesTable>[0]> = {}
) => {
  const nodes = overrides.nodes ?? allNodes();
  return renderWithProviders(
    <NodesTable
      nodes={nodes}
      totalNodes={nodes.length}
      isLoading={false}
      isError={false}
      onRetry={vi.fn()}
      onDelete={vi.fn()}
      isFiltered={false}
      onClearFilters={vi.fn()}
      {...overrides}
    />
  );
};

describe('NodesTable', () => {
  it('renders every node with its delete protection marker', () => {
    renderTable();

    expect(screen.getByText('4 nodes')).toBeInTheDocument();
    allNodes().forEach((node) => {
      expect(screen.getByTestId(`node-row-${node.id}`)).toBeInTheDocument();
    });

    const protectedNodes = allNodes().filter((node) => node.deleteProtection);
    expect(protectedNodes).toHaveLength(1);
    expect(screen.getAllByLabelText(/Delete protection is on/i)).toHaveLength(
      1
    );
  });

  it('offers only Drain node and Delete node in the list row menu', async () => {
    renderTable();
    const protectedNode = allNodes().find((node) => node.deleteProtection)!;
    const unprotectedNode = allNodes().find((node) => !node.deleteProtection)!;

    await userEvent.click(
      screen.getByLabelText(`Actions for ${protectedNode.name}`)
    );
    const protectedItems = await screen.findAllByRole('menuitem');
    expect(protectedItems.map((item) => item.textContent?.trim())).toEqual([
      'Drain node',
      'Delete node',
    ]);
    expect(
      screen.queryByRole('menuitem', { name: 'Disable delete protection' })
    ).not.toBeInTheDocument();

    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(screen.queryAllByRole('menuitem')).toHaveLength(0)
    );

    await userEvent.click(
      screen.getByLabelText(`Actions for ${unprotectedNode.name}`)
    );
    const unprotectedItems = await screen.findAllByRole('menuitem');
    expect(unprotectedItems.map((item) => item.textContent?.trim())).toEqual([
      'Drain node',
      'Delete node',
    ]);
    expect(
      screen.queryByRole('menuitem', { name: 'Enable delete protection' })
    ).not.toBeInTheDocument();
  });

  it('calls the delete handler from the row menu', async () => {
    const onDelete = vi.fn();
    renderTable({ onDelete });
    const node = allNodes()[0];

    await userEvent.click(screen.getByLabelText(`Actions for ${node.name}`));
    await userEvent.click(
      await screen.findByRole('menuitem', { name: 'Delete node' })
    );

    expect(onDelete).toHaveBeenCalledWith(node);
  });

  it('shows skeleton rows while loading', () => {
    const { container } = renderTable({ isLoading: true, nodes: [] });
    expect(
      container.querySelectorAll('.MuiSkeleton-root').length
    ).toBeGreaterThan(0);
    expect(screen.queryByTestId('nodes-empty-state')).not.toBeInTheDocument();
  });

  it('shows the failed state with a retry action', async () => {
    const onRetry = vi.fn();
    renderTable({ isError: true, nodes: [], onRetry });

    expect(screen.getByText('Failed to load nodes')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('shows the empty state for an empty cluster', () => {
    renderTable({ nodes: [], totalNodes: 0 });
    expect(screen.getByTestId('nodes-empty-state')).toBeInTheDocument();
  });

  it('switches column presets', async () => {
    renderTable();
    expect(
      screen.getByRole('columnheader', { name: /effective price/i })
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Pricing' }));

    expect(
      screen.queryByRole('columnheader', { name: /status/i })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('columnheader', { name: /effective price/i })
    ).toBeInTheDocument();
  });

  it('supports row selection with a bulk toolbar', async () => {
    renderTable();
    const node = allNodes()[0];

    await userEvent.click(screen.getByLabelText(`Select ${node.name}`));

    const toolbar = screen
      .getByText('1 selected')
      .closest('div') as HTMLElement;
    expect(
      within(toolbar).getByRole('button', { name: 'Drain nodes' })
    ).toBeInTheDocument();
  });
});
