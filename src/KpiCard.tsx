import { useId, type ReactNode } from 'react';

export interface KpiCardProps {
  label: string;
  value: ReactNode;
  context?: ReactNode;
}

export function KpiCard({ label, value, context }: KpiCardProps) {
  const id = useId();
  return <section className="rf-kpi-card" aria-labelledby={id}>
    <dl><dt id={id}>{label}</dt><dd>{value}</dd></dl>
    {context != null && <p>{context}</p>}
  </section>;
}
