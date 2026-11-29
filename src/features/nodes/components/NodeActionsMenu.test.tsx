import { describe, expect, it, vi } from 'vitest';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { mockDb } from '@/api/mockDb';
import { renderWithProviders } from '@/test-utils/render';
import { NodeActionsMenu } from './NodeActionsMenu';

const protectedNode = () =>
  mockDb.listNodes().find((node) => node.deleteProtection)!;
const unprotectedNode = () =>
  mockDb.listNodes().find((node) => !node.deleteProtection)!;

const openMenu = async (nodeName: string) => {
  await userEvent.click(screen.getByLabelText(`Actions for ${nodeName}`));
  return screen.findAllByRole('menuitem');
};

describe('NodeActionsMenu', () => {
  it('shows Drain and Delete only in the list variant', async () => {
    renderWithProviders(
      <NodeActionsMenu
        node={protectedNode()}
        variant="list"
        onDelete={vi.fn()}
        onEnableProtection={vi.fn()}
        onDisableProtection={vi.fn()}
      />
    );

    const items = await openMenu(protectedNode().name);
    expect(items.map((item) => item.textContent?.trim())).toEqual([
      'Drain node',
      'Delete node',
    ]);
  });

  it('adds Disable delete protection in the details variant for protected nodes', async () => {
    const node = protectedNode();
    const onDisableProtection = vi.fn();
    renderWithProviders(
      <NodeActionsMenu
        node={node}
        variant="details"
        onDelete={vi.fn()}
        onEnableProtection={vi.fn()}
        onDisableProtection={onDisableProtection}
      />
    );

    const items = await openMenu(node.name);
    expect(items.map((item) => item.textContent?.trim())).toEqual([
      'Drain node',
      'Disable delete protection',
      'Delete node',
    ]);

    await userEvent.click(
      screen.getByRole('menuitem', { name: 'Disable delete protection' })
    );
    expect(onDisableProtection).toHaveBeenCalledWith(node);
  });

  it('offers Enable delete protection in the details variant for unprotected nodes', async () => {
    const node = unprotectedNode();
    renderWithProviders(
      <NodeActionsMenu
        node={node}
        variant="details"
        onDelete={vi.fn()}
        onEnableProtection={vi.fn()}
        onDisableProtection={vi.fn()}
      />
    );

    const items = await openMenu(node.name);
    expect(items.map((item) => item.textContent?.trim())).toEqual([
      'Drain node',
      'Enable delete protection',
      'Delete node',
    ]);
  });

  it('calls the delete handler for protected nodes', async () => {
    const node = protectedNode();
    const onDelete = vi.fn();
    renderWithProviders(
      <NodeActionsMenu node={node} variant="list" onDelete={onDelete} />
    );

    await openMenu(node.name);
    await userEvent.click(
      screen.getByRole('menuitem', { name: 'Delete node' })
    );
    expect(onDelete).toHaveBeenCalledWith(node);
  });
});
