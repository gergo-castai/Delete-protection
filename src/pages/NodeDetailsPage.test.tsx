import { describe, expect, it } from 'vitest';

import { screen, within } from '@testing-library/react';

import { AppRoutes } from '@/routes';
import { renderWithProviders } from '@/test-utils/render';

const NODE_ID = 'e7d1f0a5-6b3c-4d29-9a8e-5c1b7f4d4404';
const DETAILS_ROUTE = `/clusters/prod-us/nodes/${NODE_ID}`;

describe('Node details resources and pricing', () => {
  it('renders the resource cards with the design typography and legend', async () => {
    renderWithProviders(<AppRoutes />, { route: DETAILS_ROUTE });

    expect(
      await screen.findByTestId('node-resources', undefined, { timeout: 5000 })
    ).toBeInTheDocument();

    const cpuCard = screen.getByTestId('resource-cpu');
    const cpuLabel = within(cpuCard).getByText('CPU');
    expect(cpuLabel).toHaveStyle({ fontSize: '12px', fontWeight: 600 });
    expect(within(cpuCard).getByText('45')).toHaveStyle({
      fontSize: '28px',
      fontWeight: 600,
    });
    expect(within(cpuCard).getByText('cpu provisioned')).toHaveStyle({
      fontSize: '12px',
      fontWeight: 400,
    });
    expect(within(cpuCard).getByText('Requested')).toBeInTheDocument();
    expect(within(cpuCard).getByText('Allocatable')).toBeInTheDocument();
    expect(within(cpuCard).getByText('Overhead')).toBeInTheDocument();
    expect(within(cpuCard).getByText('21%')).toBeInTheDocument();

    expect(screen.getByTestId('resource-memory')).toHaveTextContent(
      'GiB provisioned'
    );
    expect(screen.getByTestId('resource-storage')).toHaveTextContent(
      'No storage stats for this node'
    );
    expect(screen.getByTestId('resource-gpu')).toHaveTextContent(
      'No GPU on this node'
    );

    // Storage and GPU empty states use the design-system hex icon.
    expect(screen.getAllByTestId('resource-hex-icon')).toHaveLength(2);
  });

  it('renders pricing metrics with the design typography and hex icon', async () => {
    renderWithProviders(<AppRoutes />, { route: DETAILS_ROUTE });

    const pricing = await screen.findByTestId('node-pricing', undefined, {
      timeout: 5000,
    });

    const listPrice = within(pricing).getByText('INSTANCE LIST PRICE');
    expect(listPrice).toHaveStyle({ fontSize: '10px', fontWeight: 600 });
    expect(within(pricing).getAllByText('$1.00')[0]).toHaveStyle({
      fontSize: '14px',
      fontWeight: 600,
    });
    expect(
      within(pricing).getByText('No discounts or commitments applied')
    ).toBeInTheDocument();
    expect(screen.getByTestId('pricing-hex-icon')).toBeInTheDocument();
  });
});
