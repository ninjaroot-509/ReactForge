import { useMemo, useState, type ReactNode } from 'react';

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
  filter?: { label: string; matches: (row: T, query: string) => boolean };

}

export function DataTable<T>({ caption, columns, rows, rowKey, emptyMessage = 'No results.', filter }: DataTableProps<T>) {
  const [sort, setSort] = useState<{ id: string; direction: 'ascending' | 'descending' } | null>(null);
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => filter && query ? rows.filter((row) => filter.matches(row, query)) : rows, [rows, filter, query]);
  const active = columns.find((column) => column.id === sort?.id && column.compare);
  const sorted = useMemo(() => {
    if (!active?.compare || !sort) return filtered;
    const compare = active.compare;
    return filtered.map((row, index) => ({ row, index })).sort((a, b) => {
      const result = compare(a.row, b.row) * (sort.direction === 'ascending' ? 1 : -1);
      return result || a.index - b.index;
    }).map(({ row }) => row);
  }, [filtered, active, sort]);
  return <>
    {filter && <label>{filter.label} <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label>}
    <table className="rf-table">
    <caption>{caption}</caption>
    <thead><tr>{columns.map((column) => <th key={column.id} scope="col" aria-sort={active?.id === column.id ? sort?.direction : undefined}>
      {column.compare ? <button type="button" onClick={() => setSort((previous) => ({ id: column.id, direction: previous?.id === column.id && previous.direction === 'ascending' ? 'descending' : 'ascending' }))}>
        {column.header} <span aria-hidden="true">{active?.id === column.id ? (sort?.direction === 'ascending' ? '▲' : '▼') : '↕'}</span>
      </button> : column.header}
    </th>)}</tr></thead>
    <tbody>{sorted.length ? sorted.map((row) => <tr key={rowKey(row)}>{columns.map((column) => <td key={column.id}>{column.render(row)}</td>)}</tr>) : <tr><td colSpan={columns.length}>{emptyMessage}</td></tr>}</tbody>
  </table></>;
}
