import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react';

export interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  initialFocusRef?: RefObject<HTMLElement | null>;
}

/** A controlled modal. The browser manages focus containment while it is open. */
export function Modal({ open, title, onClose, children, initialFocusRef, className }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const element = dialog.current;
    if (!element || !open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    element.showModal();
    if (initialFocusRef?.current && element.contains(initialFocusRef.current)) initialFocusRef.current.focus();
    return () => {
      if (element.open) element.close();
      if (previous?.isConnected) previous.focus();
    };
  }, [open, initialFocusRef]);
  return <dialog ref={dialog} className={["rf-modal", className].filter(Boolean).join(" ")} aria-labelledby={titleId}
    onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClose={(event) => { if (open && !event.currentTarget.open) onClose(); }}>
    <h2 id={titleId}>{title}</h2>
    {children}
  </dialog>;
}
