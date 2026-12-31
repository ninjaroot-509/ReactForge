import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState } from 'react';
import { Modal } from './Modal';

test('opens a named dialog, requests dismissal on Escape and restores focus', async () => {
  // jsdom does not implement the top layer; browser focus containment is native.
  const show = vi.fn(function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
    this.querySelector<HTMLElement>('button')?.focus();
  });
  const close = vi.fn(function (this: HTMLDialogElement) { this.removeAttribute('open'); });
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: show });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value: close });
  function Example() {
    const [open, setOpen] = useState(false);
    const initialFocusRef = useRef<HTMLButtonElement>(null);
    return <><button onClick={() => setOpen(true)}>Open</button><Modal open={open} title="Confirm" onClose={() => setOpen(false)} initialFocusRef={initialFocusRef}><button>First</button><button ref={initialFocusRef} onClick={() => setOpen(false)}>Close</button></Modal></>;
  }
  const user = userEvent.setup();
  render(<Example />);
  const trigger = screen.getByRole('button', { name: 'Open' });
  await user.click(trigger);
  expect(screen.getByRole('dialog', { name: 'Confirm' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
  fireEvent(screen.getByRole('dialog'), new Event('cancel', { bubbles: true, cancelable: true }));
  expect(trigger).toHaveFocus();
  expect(show).toHaveBeenCalledOnce();
  expect(close).toHaveBeenCalledOnce();
  delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).showModal;
  delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).close;
});


test('notifies the parent of native closes but not controlled cleanup', () => {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) { this.setAttribute('open', ''); } });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value: function (this: HTMLDialogElement) { this.removeAttribute('open'); } });
  const onClose = vi.fn();
  const { rerender } = render(<Modal open title="Form" onClose={onClose}><p>Content</p></Modal>);
  const dialog = screen.getByRole('dialog');
  dialog.removeAttribute('open');
  fireEvent(dialog, new Event('close'));
  expect(onClose).toHaveBeenCalledOnce();
  onClose.mockClear();
  rerender(<Modal open={false} title="Form" onClose={onClose}><p>Content</p></Modal>);
  fireEvent(dialog, new Event('close'));
  expect(onClose).not.toHaveBeenCalled();
  delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).showModal;
  delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).close;
});
