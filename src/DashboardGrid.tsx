import type { ReactNode } from 'react';

export interface DashboardGridProps {
  children: ReactNode;
  label: string;
}

/** Responsive layout that preserves source and keyboard order. */
export function DashboardGrid({ children, label }: DashboardGridProps) {
  return <section className="rf-dashboard-grid" aria-label={label}>{children}</section>;
}
