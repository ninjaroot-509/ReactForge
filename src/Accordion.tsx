import { useState, type ReactNode } from 'react';

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
  defaultOpen?: boolean;
}

export interface AccordionProps {
  label: string;
  items: readonly AccordionItem[];
}

function Disclosure({ item }: { item: AccordionItem }) {
  const [open, setOpen] = useState(item.defaultOpen ?? false);
  return <details className="rf-accordion-item" open={open} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>{item.title}</summary>
    <div className="rf-accordion-content">{item.content}</div>
  </details>;
}

/** Independent native disclosures for dashboard details and settings. */
export function Accordion({ label, items }: AccordionProps) {
  if (!items.length) return null;
  return <section className="rf-accordion" aria-label={label}>
    {items.map(item => <Disclosure key={item.id} item={item} />)}
  </section>;
}
