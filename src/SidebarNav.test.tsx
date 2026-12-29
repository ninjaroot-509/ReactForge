import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SidebarNav } from './SidebarNav';

test('exposes the current page and returns focus after mobile dismissal', async () => {
  const original = window.matchMedia;
  window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) { this.setAttribute('open', ''); } });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value: function (this: HTMLDialogElement) { this.removeAttribute('open'); } });
  try {
    const user = userEvent.setup();
    render(<SidebarNav label="Main menu" items={[{ label: 'Home', href: '/', current: true }, { label: 'Reports', href: '/reports' }]} />);
    const trigger = screen.getByRole('button', { name: 'Open navigation' });
    trigger.focus();
    await user.keyboard('{Enter}');
    const dialog = screen.getByRole('dialog', { name: 'Main menu' });
    expect(within(dialog).getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    expect(within(dialog).getByRole('link', { name: 'Reports' })).not.toHaveAttribute('aria-current');
    fireEvent(dialog, new Event('cancel', { bubbles: true, cancelable: true }));
    expect(trigger).toHaveFocus();
  } finally {
    window.matchMedia = original;
    delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).showModal;
    delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).close;
  }
});

test('moves focus to desktop navigation when resizing an open drawer', async () => {
  const original = window.matchMedia;
  let listener: (() => void) | undefined;
  const media = { matches: false, addEventListener: (_: string, callback: () => void) => { listener = callback; }, removeEventListener: vi.fn() };
  window.matchMedia = vi.fn().mockReturnValue(media);
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) { this.setAttribute('open', ''); } });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value: function (this: HTMLDialogElement) { this.removeAttribute('open'); } });
  try {
    const user = userEvent.setup();
    const { container } = render(<SidebarNav label="Menu" items={[{ label: 'Home', href: '/', current: true }]} />);
    await user.click(screen.getByRole('button', { name: 'Open navigation' }));
    media.matches = true;
    await act(async () => { listener?.(); });
    await vi.waitFor(() => expect(container.querySelector('.rf-sidebar-desktop a')).toHaveFocus());
  } finally {
    window.matchMedia = original;
    delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).showModal;
    delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).close;
  }
});
