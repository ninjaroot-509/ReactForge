import { render, screen, within } from '@testing-library/react';
import { BarChart } from './BarChart';

test('provides an accessible table for the visual bars including zero', () => {
  const { container } = render(<BarChart title="Sales" items={[{ label: 'East', value: 10 }, { label: 'West', value: 0 }]} formatValue={value => `$${value}`} />);
  const table = screen.getByRole('table', { name: 'Sales' });
  expect(within(table).getByRole('row', { name: 'East $10' })).toBeInTheDocument();
  expect(within(table).getByRole('row', { name: 'West $0' })).toBeInTheDocument();
  expect(container.querySelector('.rf-bar-chart-bars')).toHaveAttribute('aria-hidden', 'true');
  expect(container.querySelectorAll<HTMLElement>('.rf-bar-chart-bar')[1].style.width).toBe('0%');
});

test('handles empty, all-zero and invalid data', () => {
  const { rerender, container } = render(<BarChart title="Sales" items={[]} />);
  expect(screen.getByText('No data.')).toBeInTheDocument();
  rerender(<BarChart title="Sales" items={[{ label: 'East', value: 0 }]} />);
  expect(container.querySelector<HTMLElement>('.rf-bar-chart-bar')?.style.width).toBe('0%');
  expect(screen.getByRole('cell', { name: '0' })).toBeInTheDocument();
  rerender(<BarChart title="Sales" items={[{ label: 'East', value: -1 }]} />);
  expect(screen.getByRole('alert')).toHaveTextContent('finite and non-negative');
  expect(screen.queryByRole('table')).not.toBeInTheDocument();
});
