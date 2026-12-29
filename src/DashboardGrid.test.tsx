import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DashboardGrid } from './DashboardGrid';
import { KpiCard } from './KpiCard';
import { BarChart } from './BarChart';

test('keeps composed content and keyboard order in source order', async () => {
  const user = userEvent.setup();
  render(<DashboardGrid label="Overview"><KpiCard label="Orders" value={0} /><button>First action</button><BarChart title="Sales" items={[{ label: 'East', value: 2 }]} /><button>Second action</button></DashboardGrid>);
  const region = screen.getByRole('region', { name: 'Overview' });
  expect(within(region).getByRole('region', { name: 'Orders' })).toHaveTextContent('0');
  expect(within(region).getByRole('table', { name: 'Sales' })).toBeInTheDocument();
  await user.tab();
  expect(screen.getByRole('button', { name: 'First action' })).toHaveFocus();
  await user.tab();
  expect(screen.getByRole('button', { name: 'Second action' })).toHaveFocus();
});
