import { render, screen, within } from '@testing-library/react';
import { KpiCard } from './KpiCard';

test('exposes a named metric and optional context', () => {
  const { rerender } = render(<KpiCard label="Revenue" value="$1,250" context="Up 5% this month" />);
  const card = screen.getByRole('region', { name: 'Revenue' });
  expect(within(card).getByText('$1,250').tagName).toBe('DD');
  expect(within(card).getByText('Up 5% this month')).toBeInTheDocument();
  rerender(<KpiCard label="Orders" value={0} />);
  expect(screen.getByRole('region', { name: 'Orders' })).toHaveTextContent('0');
  expect(screen.queryByText('Up 5% this month')).not.toBeInTheDocument();
});
