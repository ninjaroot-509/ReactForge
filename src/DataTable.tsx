import { useEffect, useMemo, useState, type ReactNode } from 'react';

export interface Column<T> {
  id: string;
  header: string;
  render: (row: T) => ReactNode;
  compare?: (a: T, b: T) => number;
}
export interface DataTableProps<T> {
  caption: string;
  columns: readonly Column<T>[];
  rows: readonly T[];
  rowKey: (row: T) => string;
  emptyMessage?: string;
  pageSize?: number;
  paginationLabels?: { navigation?: string; previous?: string; next?: string; page?: (current: number, total: number) => string };
  state?: { status: 'loading'; message: string } | { status: 'error'; message: string; onRetry?: () => void; retryLabel?: string };
  filter?: { label: string; matches: (row: T, query: string) => boolean };

}

export function DataTable<T>({ caption, columns, rows, rowKey, emptyMessage = 'No results.', filter, pageSize, paginationLabels, state }: DataTableProps<T>) {
  const [sort, setSort] = useState<{ id: string; direction: 'ascending' | 'descending' } | null>(null);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const hasStatus = !!state;
  const filtered = useMemo(() => !hasStatus && filter && query ? rows.filter((row) => filter.matches(row, query)) : rows, [rows, filter, query, hasStatus]);
  const active = columns.find((column) => column.id === sort?.id && column.compare);
  const sorted = useMemo(() => {
    if (hasStatus || !active?.compare || !sort) return filtered;
    const compare = active.compare;
    return filtered.map((row, index) => ({ row, index })).sort((a, b) => {
      const result = compare(a.row, b.row) * (sort.direction === 'ascending' ? 1 : -1);
      return result || a.index - b.index;
    }).map(({ row }) => row);
  }, [filtered, active, sort, hasStatus]);
  const size = pageSize !== undefined && Number.isInteger(pageSize) && pageSize > 0 ? pageSize : undefined;
  const pageCount = size ? Math.max(1, Math.ceil(sorted.length / size)) : 1;
  const currentPage = Math.min(page, pageCount - 1);
  useEffect(() => { setPage((previous) => Math.min(previous, pageCount - 1)); }, [pageCount]);
  const visible = size ? sorted.slice(currentPage * size, (currentPage + 1) * size) : sorted;
  return <>
    {filter && <label>{filter.label} <input type="search" value={query} onChange={(event) => (setQuery(event.target.value), setPage(0))} /></label>}
    <div className="rf-table-scroll" role="region" aria-label={caption} tabIndex={0}>
    <table className="rf-table">
    <caption>{caption}</caption>
    <thead><tr>{columns.map((column) => <th key={column.id} scope="col" aria-sort={active?.id === column.id ? sort?.direction : undefined}>
      {column.compare ? <button type="button" onClick={() => setSort((previous) => ({ id: column.id, direction: previous?.id === column.id && previous.direction === 'ascending' ? 'descending' : 'ascending' }))}>
        {column.header} <span aria-hidden="true">{active?.id === column.id ? (sort?.direction === 'ascending' ? '▲' : '▼') : '↕'}</span>
      </button> : column.header}
    </th>)}</tr></thead>
    <tbody>{state ? <tr><td colSpan={columns.length}>{state.status === 'loading'
      ? <span role="status">{state.message}</span>
      : <><span role="alert">{state.message}</span>{state.onRetry && <button type="button" onClick={state.onRetry}>{state.retryLabel ?? 'Retry'}</button>}</>}</td></tr> : visible.length ? visible.map((row) => <tr key={rowKey(row)}>{columns.map((column) => <td key={column.id}>{column.render(row)}</td>)}</tr>) : <tr><td colSpan={columns.length}>{emptyMessage}</td></tr>}</tbody>
  </table>
    </div>
    {size && !state && <nav aria-label={paginationLabels?.navigation ?? `${caption} pagination`}>
      <button type="button" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>{paginationLabels?.previous ?? 'Previous'}</button>
      <span aria-live="polite">{paginationLabels?.page?.(currentPage + 1, pageCount) ?? `Page ${currentPage + 1} of ${pageCount}`}</span>
      <button type="button" disabled={currentPage >= pageCount - 1} onClick={() => setPage(currentPage + 1)}>{paginationLabels?.next ?? 'Next'}</button>
    </nav>}
  </>;
}
