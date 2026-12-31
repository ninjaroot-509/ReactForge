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

test('links both controlled fields to range errors and clears the association when corrected', () => {
  const base = { legend: 'Period', startLabel: 'Start', endLabel: 'End', onChange: vi.fn(), min: '2024-02-01', max: '2024-03-31' };
  const { rerender } = render(<DateRange {...base} value={{ start: '2024-03-01', end: '2024-02-29' }} />);
  const start = screen.getByLabelText('Start');
  const end = screen.getByLabelText('End');
  for (const input of [start, end]) {
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Start date must not be after end date.');
  }
  rerender(<DateRange {...base} value={{ start: '2024-02-29', end: '2024-03-31' }} />);
  expect(start).toHaveValue('2024-02-29');
  expect(end).toHaveValue('2024-03-31');
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(start).not.toHaveAttribute('aria-describedby');
  expect(end).not.toHaveAttribute('aria-describedby');
  rerender(<DateRange {...base} value={{ start: '2024-01-31', end: '2024-03-31' }} />);
  for (const input of [start, end]) expect(input).toHaveAccessibleDescription('Dates are outside the allowed range.');
});

test.each([
  ['1900-02-29', false], ['2000-02-29', true], ['2023-02-29', false], ['2024-02-29', true],
])('validates leap date %s', (date, valid) => {
  render(<DateRange legend="Period" startLabel="Start" endLabel="End" value={{ start: date, end: '' }} onChange={() => {}} />);
  expect(screen.getByLabelText('Start')).toHaveAttribute('aria-invalid', String(!valid));
  if (valid) expect(screen.queryByRole('status')).not.toBeInTheDocument();
  else expect(screen.getByLabelText('Start')).toHaveAccessibleDescription('Enter valid dates.');
});

test('submits both named dates in native FormData', () => {
  render(<form aria-label="Period form"><DateRange legend="Period" startLabel="Start" endLabel="End" startName="from" endName="to" value={{ start: '2024-06-01', end: '2024-06-30' }} onChange={() => {}} /></form>);
  const data = new FormData(screen.getByRole('form', { name: 'Period form' }) as HTMLFormElement);
  expect(data.get('from')).toBe('2024-06-01');
  expect(data.get('to')).toBe('2024-06-30');
});
