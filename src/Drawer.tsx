import { Modal, type ModalProps } from './Modal.js';

export interface DrawerProps extends Omit<ModalProps, 'className'> {
  side?: 'left' | 'right';
}

/** A controlled modal panel anchored to a viewport edge. */
export function Drawer({ side = 'right', ...props }: DrawerProps) {
  return <Modal {...props} className={`rf-drawer rf-drawer--${side}`} />;
}
