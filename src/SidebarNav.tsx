import { useEffect, useRef, useState } from 'react';
import { Drawer } from './Drawer.js';

export interface SidebarNavItem { label: string; href: string; current?: boolean }
export interface SidebarNavProps {
  label: string;
  items: readonly SidebarNavItem[];
  openLabel?: string;
  closeLabel?: string;
}

export function SidebarNav({ label, items, openLabel = 'Open navigation', closeLabel = 'Close navigation' }: SidebarNavProps) {
  const [open, setOpen] = useState(false);
  const openRef = useRef(open);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const toggleFocused = useRef(false);
  const desktopFocused = useRef(false);
  const desktopRef = useRef<HTMLElement>(null);
  openRef.current = open;
  useEffect(() => {
    const media = window.matchMedia('(min-width: 48rem)');
    const onChange = () => {
      if (media.matches && (openRef.current || document.activeElement === toggleRef.current || toggleFocused.current)) {
        toggleFocused.current = false;
        if (openRef.current) setOpen(false);
        requestAnimationFrame(() => {
          const focused = document.activeElement;
          if (media.matches && (focused === document.body || focused === toggleRef.current || toggleRef.current?.nextElementSibling?.contains(focused))) {
            (desktopRef.current?.querySelector<HTMLElement>('[aria-current=page]') ?? desktopRef.current?.querySelector<HTMLElement>('a'))?.focus();
          }
        });
      } else if (!media.matches && (desktopFocused.current || desktopRef.current?.contains(document.activeElement))) {
        desktopFocused.current = false;
        requestAnimationFrame(() => {
          const focused = document.activeElement;
          if (!media.matches && (focused === document.body || desktopRef.current?.contains(focused))) toggleRef.current?.focus();
        });
      }
    };
    media.addEventListener('change', onChange);
    onChange();
    return () => media.removeEventListener('change', onChange);
  }, []);
  const links = (mobile: boolean) => <nav className="rf-sidebar-links" aria-label={label}><ul>{items.map((item, index) => <li key={index}><a href={item.href} aria-current={item.current ? 'page' : undefined} onClick={mobile ? () => setOpen(false) : undefined}>{item.label}</a></li>)}</ul></nav>;
  return <>
    <aside ref={desktopRef} className="rf-sidebar-desktop" onFocusCapture={() => { desktopFocused.current = true; }} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget) && (event.relatedTarget || window.matchMedia('(min-width: 48rem)').matches)) desktopFocused.current = false; }}>{links(false)}</aside>
    <button ref={toggleRef} className="rf-sidebar-toggle" onFocus={() => { toggleFocused.current = true; }} onBlur={(event) => { if (event.relatedTarget || !window.matchMedia('(min-width: 48rem)').matches) toggleFocused.current = false; }} type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>{openLabel}</button>
    <Drawer open={open} title={label} side="left" onClose={() => setOpen(false)}>
      <button type="button" onClick={() => setOpen(false)}>{closeLabel}</button>{links(true)}
    </Drawer>
  </>;
}
