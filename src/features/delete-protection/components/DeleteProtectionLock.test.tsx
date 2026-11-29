import { describe, expect, it } from 'vitest';

import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { mockDb } from '@/api/mockDb';
import { renderWithProviders } from '@/test-utils/render';
import { DeleteProtectionLock } from './DeleteProtectionLock';

const protectedNode = () =>
  mockDb.listNodes().find((node) => node.deleteProtection)!;

describe('DeleteProtectionLock', () => {
  it('renders nothing for unprotected nodes', () => {
    const node = mockDb.listNodes().find((item) => !item.deleteProtection)!;
    const { container } = renderWithProviders(
      <DeleteProtectionLock node={node} />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('shows the compact tooltip in the list variant', async () => {
    const node = protectedNode();
    renderWithProviders(<DeleteProtectionLock node={node} variant="list" />);

    await userEvent.hover(screen.getByLabelText(/Delete protection is on/i));

    expect(
      await screen.findByText('Delete protection is on')
    ).toBeInTheDocument();
  });

  it('opens the multiline tooltip for keyboard users on Tab', async () => {
    const node = protectedNode();
    renderWithProviders(<DeleteProtectionLock node={node} variant="details" />);

    const trigger = screen.getByLabelText(/Delete protection is enabled/i);

    // Tab until the lock marker receives focus; keyboard modality makes MUI
    // open the tooltip on focus.
    for (let index = 0; index < 25; index += 1) {
      if (document.activeElement === trigger) break;
      await userEvent.tab();
    }
    expect(document.activeElement).toBe(trigger);

    await waitFor(
      () =>
        expect(
          screen.getByTestId('delete-protection-details-tooltip')
        ).toBeInTheDocument(),
      { timeout: 2000 }
    );
  });

  it('shows the multiline tooltip with caret in the details variant', async () => {
    const node = protectedNode();
    renderWithProviders(<DeleteProtectionLock node={node} variant="details" />);

    const trigger = screen.getByLabelText(/Delete protection is enabled/i);
    await userEvent.hover(trigger);

    const tooltip = await screen.findByTestId(
      'delete-protection-details-tooltip'
    );
    expect(tooltip).toHaveTextContent('Delete protection is enabled');
    expect(tooltip).toHaveTextContent(
      'This node cannot be deleted while protection is enabled. To change this setting, use the node actions menu.'
    );
  });
});
