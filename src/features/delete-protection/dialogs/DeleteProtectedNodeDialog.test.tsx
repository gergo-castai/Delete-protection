import { describe, expect, it, vi } from 'vitest';

import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { mockDb } from '@/api/mockDb';
import { demoStore } from '@/api/demoStore';
import { renderWithProviders } from '@/test-utils/render';
import { DeleteProtectedNodeDialog } from './DeleteProtectedNodeDialog';

const protectedNode = () =>
  mockDb.listNodes().find((node) => node.deleteProtection)!;

describe('DeleteProtectedNodeDialog', () => {
  it('keeps the destructive action disabled until acknowledged', async () => {
    const onClose = vi.fn();
    renderWithProviders(
      <DeleteProtectedNodeDialog
        node={protectedNode()}
        clusterId="prod-us"
        onClose={onClose}
      />
    );

    const confirm = screen.getByTestId('confirm-delete-protected-node');
    expect(confirm).toBeDisabled();
    expect(
      screen.getByText('This node is protected from deletion')
    ).toBeInTheDocument();

    await userEvent.click(screen.getByTestId('acknowledge-delete-protection'));

    expect(confirm).not.toBeDisabled();
  });

  it('focuses Cancel by default so Enter never deletes the node', async () => {
    renderWithProviders(
      <DeleteProtectedNodeDialog
        node={protectedNode()}
        clusterId="prod-us"
        onClose={vi.fn()}
      />
    );

    await waitFor(() =>
      expect(screen.getByTestId('cancel-delete-protected-node')).toHaveFocus()
    );
  });

  it('deletes the node, closes the dialog and shows the audit-log snackbar', async () => {
    const node = protectedNode();
    const onClose = vi.fn();
    renderWithProviders(
      <DeleteProtectedNodeDialog
        node={node}
        clusterId="prod-us"
        onClose={onClose}
      />
    );

    await userEvent.click(screen.getByTestId('acknowledge-delete-protection'));
    await userEvent.click(screen.getByTestId('confirm-delete-protected-node'));

    await waitFor(() => expect(onClose).toHaveBeenCalled(), { timeout: 4000 });
    expect(screen.getByText('Node deleted')).toBeInTheDocument();
    expect(screen.getByText('View audit log')).toBeInTheDocument();
    expect(mockDb.listNodes().some((item) => item.id === node.id)).toBe(false);
  });

  it('shows an inline error and keeps the dialog open when the API fails', async () => {
    demoStore.setFailDelete(true);
    const onClose = vi.fn();
    renderWithProviders(
      <DeleteProtectedNodeDialog
        node={protectedNode()}
        clusterId="prod-us"
        onClose={onClose}
      />
    );

    await userEvent.click(screen.getByTestId('acknowledge-delete-protection'));
    await userEvent.click(screen.getByTestId('confirm-delete-protected-node'));

    await waitFor(
      () =>
        expect(
          screen.getByText('Couldn’t delete the node')
        ).toBeInTheDocument(),
      { timeout: 4000 }
    );
    expect(onClose).not.toHaveBeenCalled();
    expect(
      screen.getByTestId('delete-protected-node-dialog')
    ).toBeInTheDocument();
  });
});
