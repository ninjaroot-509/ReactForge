import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Drawer } from './Drawer';

test('opens the left panel and restores focus after a cancel request', async () => {
  const show = vi.fn(function (this: HTMLDialogElement) { this.setAttribute('open', ''); });
  const close = vi.fn(function (this: HTMLDialogElement) { this.removeAttribute('open'); });
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: show });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value: close });
  function Example() {
    const [open, setOpen] = useState(false);
    return <><button onClick={() => setOpen(true)}>Open filters</button><Drawer open={open} title="Filters" side="left" onClose={() => setOpen(false)}><button onClick={() => setOpen(false)}>Close</button></Drawer></>;
  }
  try {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    const trigger = screen.getByRole('button', { name: 'Open filters' });
    expect(trigger).toHaveFocus();
    await user.keyboard('{Enter}');
    const dialog = screen.getByRole('dialog', { name: 'Filters' });
    expect(dialog).toHaveClass('rf-drawer--left');
    fireEvent(dialog, new Event('cancel', { bubbles: true, cancelable: true }));
    expect(trigger).toHaveFocus();
    expect(close).toHaveBeenCalledOnce();
  } finally {
    delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).showModal;
    delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).close;
  }
});
