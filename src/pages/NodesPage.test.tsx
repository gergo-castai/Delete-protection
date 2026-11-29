import { describe, expect, it } from 'vitest';

import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { demoStore } from '@/api/demoStore';
import { mockDb } from '@/api/mockDb';
import { AppRoutes } from '@/routes';
import { renderWithProviders } from '@/test-utils/render';

const NODES_ROUTE = '/clusters/prod-us/nodes';

const waitForRows = (count: number) =>
  waitFor(
    () =>
      expect(
        document.querySelectorAll('[data-testid^="node-row-"]')
      ).toHaveLength(count),
    { timeout: 5000 }
  );

describe('Nodes page', () => {
  it('lists nodes and completes the protected delete journey', async () => {
    renderWithProviders(<AppRoutes />, { route: NODES_ROUTE });
    await waitForRows(4);

    expect(screen.getByRole('heading', { name: 'Nodes' })).toBeInTheDocument();
    expect(screen.getByText('extended-node')).toBeInTheDocument();

    await userEvent.click(screen.getByLabelText('Actions for extended-node'));
    await userEvent.click(
      await screen.findByRole('menuitem', { name: 'Delete node' })
    );

    const dialog = await screen.findByTestId('delete-protected-node-dialog');
    const confirm = within(dialog).getByTestId('confirm-delete-protected-node');
    expect(confirm).toBeDisabled();

    await userEvent.click(
      within(dialog).getByTestId('acknowledge-delete-protection')
    );
    expect(confirm).not.toBeDisabled();

    await userEvent.click(confirm);

    await waitForRows(3);
    expect(await screen.findByText('Node deleted')).toBeInTheDocument();
    expect(screen.getByText('View audit log')).toBeInTheDocument();
    expect(mockDb.listNodes().some((node) => node.deleteProtection)).toBe(
      false
    );
  });

  it('filters the list from the page search field', async () => {
    renderWithProviders(<AppRoutes />, { route: NODES_ROUTE });
    await waitForRows(4);

    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Search nodes' }),
      'extended'
    );

    await waitForRows(1);
    expect(screen.getByText('1 of 4 nodes')).toBeInTheDocument();
  });

  it('shows the no-results state when nothing matches', async () => {
    renderWithProviders(<AppRoutes />, { route: NODES_ROUTE });
    await waitForRows(4);

    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Search nodes' }),
      'does-not-exist'
    );

    expect(
      await screen.findByTestId('nodes-no-results', undefined, {
        timeout: 4000,
      })
    ).toBeInTheDocument();
  });

  it('shows the empty cluster state', async () => {
    demoStore.setScenario('empty');
    renderWithProviders(<AppRoutes />, { route: NODES_ROUTE });

    expect(
      await screen.findByTestId('nodes-empty-state', undefined, {
        timeout: 4000,
      })
    ).toBeInTheDocument();
    expect(screen.getByText('No nodes in this cluster')).toBeInTheDocument();
  });
});
