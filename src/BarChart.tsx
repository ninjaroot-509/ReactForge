export interface BarChartItem { label: string; value: number }
export interface BarChartProps {
  title: string;
  items: readonly BarChartItem[];
  emptyMessage?: string;
  invalidMessage?: string;
  labelHeader?: string;
  valueHeader?: string;
  formatValue?: (value: number) => string;
}

/** Displays non-negative finite values with an equivalent data table. */
export function BarChart({ title, items, emptyMessage = 'No data.', invalidMessage = 'Values must be finite and non-negative.', labelHeader = 'Category', valueHeader = 'Value', formatValue = String }: BarChartProps) {
  const invalid = items.some(item => !Number.isFinite(item.value) || item.value < 0);
  if (invalid) return <section className="rf-bar-chart" aria-label={title}><p role="alert">{invalidMessage}</p></section>;
  if (!items.length) return <section className="rf-bar-chart" aria-label={title}><p>{emptyMessage}</p></section>;
  const max = items.reduce((maximum, item) => Math.max(maximum, item.value), 0);
  return <figure className="rf-bar-chart">
    <figcaption>{title}</figcaption>
    <div className="rf-bar-chart-bars" aria-hidden="true">{items.map((item, index) => <div className="rf-bar-chart-row" key={index}><span>{item.label}</span><span className="rf-bar-chart-track"><span className="rf-bar-chart-bar" style={{ width: `${max ? item.value / max * 100 : 0}%` }} /></span><span>{formatValue(item.value)}</span></div>)}</div>
    <table><caption>{title}</caption><thead><tr><th scope="col">{labelHeader}</th><th scope="col">{valueHeader}</th></tr></thead><tbody>{items.map((item, index) => <tr key={index}><th scope="row">{item.label}</th><td>{formatValue(item.value)}</td></tr>)}</tbody></table>
  </figure>;
}
