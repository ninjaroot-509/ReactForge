import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  label: string;
  items: readonly TabItem[];
}

/** Horizontal tabs with automatic activation and keyboard navigation. */
export function Tabs({ label, items }: TabsProps) {
  const instanceId = useId();
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const [selected, setSelected] = useState(() => items.find(item => !item.disabled)?.id ?? '');
  const enabled = items.filter(item => !item.disabled);
  const active = enabled.find(item => item.id === selected) ?? enabled[0];
  useEffect(() => { setSelected(active?.id ?? ''); }, [active?.id]);

  function handleKey(event: KeyboardEvent<HTMLButtonElement>, id: string) {
    const index = enabled.findIndex(item => item.id === id);
    let next = -1;
    if (event.key === 'ArrowRight') next = (index + 1) % enabled.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + enabled.length) % enabled.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = enabled.length - 1;
    if (next < 0) return;
    event.preventDefault();
    buttons.current.get(enabled[next].id)?.focus();
  }

  if (!active) return null;
  return <div className="rf-tabs">
    <div className="rf-tabs-list" role="tablist" aria-label={label}>
      {items.map((item, index) => <button
        key={item.id} ref={element => { if (element) buttons.current.set(item.id, element); else buttons.current.delete(item.id); }}
        id={`${instanceId}-tab-${index}`} type="button" role="tab" aria-controls={`${instanceId}-panel-${index}`}
        aria-selected={item.id === active.id} tabIndex={item.id === active.id ? 0 : -1} disabled={item.disabled}
        onFocus={() => setSelected(item.id)} onClick={() => setSelected(item.id)} onKeyDown={event => handleKey(event, item.id)}
      >{item.label}</button>)}
    </div>
    {items.map((item, index) => <div key={item.id} id={`${instanceId}-panel-${index}`} className="rf-tabs-panel"
      role="tabpanel" aria-labelledby={`${instanceId}-tab-${index}`} tabIndex={0} hidden={item.id !== active.id}>{item.content}</div>)}
  </div>;
}
