import { useId, type ReactNode } from 'react';

export interface KpiCardProps {
  label: string;
  value: ReactNode;
  missingValueLabel?: string;
  context?: ReactNode;
}

export function KpiCard({ label, value, context, missingValueLabel = 'No data' }: KpiCardProps) {
  const id = useId();
  return <section className="rf-kpi-card" aria-labelledby={id}>
    <dl><dt id={id}>{label}</dt><dd>{value == null ? missingValueLabel : value}</dd></dl>
    {context != null && <p>{context}</p>}
  </section>;
}
