import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DateRange } from './DateRange';

function Example() {
  const [value, setValue] = useState({ start: '', end: '' });
  return <DateRange legend="Period" startLabel="Start" endLabel="End" value={value} onChange={setValue} min="2024-01-01" max="2024-12-31" />;
}

test('is keyboard focusable and validates reversed and out-of-bounds values', async () => {
  const user = userEvent.setup();
  render(<Example />);
  await user.tab();
  const start = screen.getByLabelText('Start');
  const end = screen.getByLabelText('End');
  expect(start).toHaveFocus();
  fireEvent.change(start, { target: { value: '2024-06-10' } });
  await user.tab();
  expect(end).toHaveFocus();
  fireEvent.change(end, { target: { value: '2024-06-01' } });
  expect(screen.getByRole('status')).toHaveTextContent('Start date must not be after end date.');
  expect(end).toHaveAttribute('aria-invalid', 'true');
  expect(end).toHaveAccessibleDescription('Start date must not be after end date.');
  fireEvent.change(end, { target: { value: '2025-01-01' } });
  expect(screen.getByRole('status')).toHaveTextContent('Dates are outside the allowed range.');
  fireEvent.change(end, { target: { value: '2024-06-12' } });
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(end).toHaveAttribute('aria-invalid', 'false');
});

test('rejects impossible dates provided by a consumer', () => {
  const { rerender } = render(<DateRange legend="Period" startLabel="Start" endLabel="End" value={{ start: '2023-02-29', end: '' }} onChange={() => {}} />);
  expect(screen.getByRole('status')).toHaveTextContent('Enter valid dates.');
  rerender(<DateRange legend="Period" startLabel="Start" endLabel="End" value={{ start: '2024-02-29', end: '' }} onChange={() => {}} />);
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});
