import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DataTable } from './DataTable';

const rows = [{ id: '1', name: 'Zoe' }, { id: '2', name: 'Ada' }, { id: '3', name: 'Mia' }];
const columns = [{ id: 'name', header: 'Name', render: (row: typeof rows[number]) => row.name, compare: (a: typeof rows[number], b: typeof rows[number]) => a.name.localeCompare(b.name) }];

test('sorts with the keyboard and keeps focus on the header', async () => {
  const user = userEvent.setup();
  render(<DataTable caption="People" columns={columns} rows={rows} rowKey={(row) => row.id} />);
  const button = screen.getByRole('button', { name: 'Name' });
  const values = () => within(screen.getAllByRole('rowgroup')[1]).getAllByRole('row').map((row) => row.textContent);
  await user.tab();
  await user.tab();
  expect(button).toHaveFocus();
  await user.keyboard('{Enter}');
  expect(values()).toEqual(['Ada', 'Mia', 'Zoe']);
  expect(button).toHaveFocus();
  expect(screen.getByRole('columnheader')).toHaveAttribute('aria-sort', 'ascending');
  await user.keyboard(' ');
  expect(values()).toEqual(['Zoe', 'Mia', 'Ada']);
  expect(button).toHaveFocus();
  expect(screen.getByRole('columnheader')).toHaveAttribute('aria-sort', 'descending');
});

test('shows the empty state', () => {
  render(<DataTable caption="People" columns={columns} rows={[]} rowKey={(row) => row.id} />);
  expect(screen.getByText('No results.')).toBeInTheDocument();
});


test('filters by keyboard, preserves sorting, and restores rows when cleared', async () => {
  const user = userEvent.setup();
  render(<DataTable caption="People" columns={columns} rows={rows} rowKey={(row) => row.id} filter={{ label: 'Filter people', matches: (row, query) => row.name.toLowerCase().includes(query.toLowerCase()) }} />);
  const input = screen.getByRole('searchbox', { name: 'Filter people' });
  await user.tab();
  expect(input).toHaveFocus();
  await user.type(input, 'a');
  await user.click(screen.getByRole('button', { name: 'Name' }));
  const values = () => within(screen.getAllByRole('rowgroup')[1]).getAllByRole('row').map((row) => row.textContent);
  expect(values()).toEqual(['Ada', 'Mia']);
  await user.clear(input);
  await user.type(input, 'missing');
  expect(screen.getByText('No results.')).toBeInTheDocument();
  await user.clear(input);
  expect(values()).toEqual(['Ada', 'Mia', 'Zoe']);
  expect(input).toHaveFocus();
});


test('paginates sorted results by keyboard and resets when filtering', async () => {
  const user = userEvent.setup();
  const { rerender } = render(<DataTable caption="People" columns={columns} rows={rows} rowKey={(row) => row.id} pageSize={1} filter={{ label: 'Filter', matches: (row, query) => row.name.toLowerCase().includes(query.toLowerCase()) }} />);
  await user.click(screen.getByRole('button', { name: 'Name' }));
  expect(screen.getByText('Ada')).toBeInTheDocument();
  const next = screen.getByRole('button', { name: 'Next' });
  next.focus();
  await user.keyboard('{Enter}');
  expect(screen.getByText('Mia')).toBeInTheDocument();
  expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
  await user.type(screen.getByRole('searchbox', { name: 'Filter' }), 'zo');
  expect(screen.getByText('Zoe')).toBeInTheDocument();
  expect(screen.getByText('Page 1 of 1')).toBeInTheDocument();
  expect(next).toBeDisabled();
  rerender(<DataTable caption="People" columns={columns} rows={[]} rowKey={(row) => row.id} pageSize={1} />);
  expect(screen.getByText('No results.')).toBeInTheDocument();
});

test('clamps the page when rows shrink', async () => {
  const user = userEvent.setup();
  const { rerender } = render(<DataTable caption="People" columns={columns} rows={rows} rowKey={(row) => row.id} pageSize={1} />);
  await user.click(screen.getByRole('button', { name: 'Next' }));
  await user.click(screen.getByRole('button', { name: 'Next' }));
  rerender(<DataTable caption="People" columns={columns} rows={rows.slice(0, 1)} rowKey={(row) => row.id} pageSize={1} />);
  expect(screen.getByText('Zoe')).toBeInTheDocument();
  expect(screen.getByText('Page 1 of 1')).toBeInTheDocument();
});


test('announces loading and errors and allows retry without showing stale rows', async () => {
  const user = userEvent.setup();
  const retry = vi.fn();
  const { rerender } = render(<DataTable caption="People" columns={columns} rows={rows} rowKey={(row) => row.id} pageSize={1} state={{ status: 'loading', message: 'Loading people' }} />);
  expect(screen.getByRole('status')).toHaveTextContent('Loading people');
  expect(screen.queryByText('Zoe')).not.toBeInTheDocument();
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  rerender(<DataTable caption="People" columns={columns} rows={rows} rowKey={(row) => row.id} state={{ status: 'error', message: 'Could not load', onRetry: retry }} />);
  expect(screen.getByRole('alert')).toHaveTextContent('Could not load');
  await user.click(screen.getByRole('button', { name: 'Retry' }));
  expect(retry).toHaveBeenCalledOnce();
  rerender(<DataTable caption="People" columns={columns} rows={rows} rowKey={(row) => row.id} />);
  expect(screen.getByText('Zoe')).toBeInTheDocument();
});


test('provides a named keyboard-focusable table scroll region', async () => {
  const user = userEvent.setup();
  render(<DataTable caption="People" columns={columns} rows={rows} rowKey={(row) => row.id} />);
  const region = screen.getByRole('region', { name: 'People' });
  expect(within(region).getByRole('table', { name: 'People' })).toBeInTheDocument();
  await user.tab();
  expect(region).toHaveFocus();
});

test('does not filter or sort hidden rows while loading or displaying an error', async () => {
  const user = userEvent.setup();
  const matches = vi.fn((row: typeof rows[number], query: string) => row.name.toLowerCase().includes(query));
  const compare = vi.fn((a: typeof rows[number], b: typeof rows[number]) => a.name.localeCompare(b.name));
  const filter = { label: 'Filter', matches };
  const sortableColumns = [{ ...columns[0], compare }];
  const table = (data: typeof rows, state?: { status: 'loading'; message: string } | { status: 'error'; message: string }) =>
    <DataTable caption="People" columns={sortableColumns} rows={data} rowKey={(row) => row.id} filter={filter} state={state} />;
  const { rerender } = render(table(rows));
  await user.type(screen.getByRole('searchbox', { name: 'Filter' }), 'a');
  await user.click(screen.getByRole('button', { name: 'Name' }));
  expect(screen.getByText('Ada')).toBeInTheDocument();
  matches.mockClear(); compare.mockClear();
  rerender(table([...rows], { status: 'loading', message: 'Loading' }));
  expect(screen.getByRole('status')).toHaveTextContent('Loading');
  expect(matches).not.toHaveBeenCalled();
  expect(compare).not.toHaveBeenCalled();
  rerender(table([...rows], { status: 'error', message: 'Unavailable' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Unavailable');
  expect(matches).not.toHaveBeenCalled();
  expect(compare).not.toHaveBeenCalled();
  rerender(table([...rows]));
  expect(within(screen.getAllByRole('rowgroup')[1]).getAllByRole('row').map(row => row.textContent)).toEqual(['Ada', 'Mia']);
});

test('localizes pagination controls and the live page announcement', async () => {
  const user = userEvent.setup();
  render(<DataTable caption="Personnes" columns={columns} rows={rows} rowKey={(row) => row.id} pageSize={1} paginationLabels={{ navigation: 'Pagination des personnes', previous: 'Précédent', next: 'Suivant', page: (current, total) => `Page ${current} sur ${total}` }} />);
  const navigation = screen.getByRole('navigation', { name: 'Pagination des personnes' });
  expect(within(navigation).getByRole('button', { name: 'Précédent' })).toBeDisabled();
  const announcement = within(navigation).getByText('Page 1 sur 3');
  expect(announcement).toHaveAttribute('aria-live', 'polite');
  await user.click(within(navigation).getByRole('button', { name: 'Suivant' }));
  expect(announcement).toHaveTextContent('Page 2 sur 3');
  expect(within(navigation).getByRole('button', { name: 'Précédent' })).toBeEnabled();
});
