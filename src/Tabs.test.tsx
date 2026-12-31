import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Tabs, type TabItem } from './Tabs';

const items: TabItem[] = [
  { id: 'summary', label: 'Summary', content: <p>Summary panel</p> },
  { id: 'disabled', label: 'Unavailable', content: <p>Unavailable panel</p>, disabled: true },
  { id: 'activity', label: 'Activity', content: <p>Activity panel</p> },
];

test('links tabs to panels and switches by pointer', async () => {
  const user = userEvent.setup();
  render(<Tabs label="Dashboard sections" items={items} />);
  const list = screen.getByRole('tablist', { name: 'Dashboard sections' });
  const first = within(list).getByRole('tab', { name: 'Summary' });
  const second = within(list).getByRole('tab', { name: 'Activity' });
  expect(first).toHaveAttribute('aria-selected', 'true');
  expect(first).toHaveAttribute('tabindex', '0');
  expect(second).toHaveAttribute('tabindex', '-1');
  expect(within(list).getByRole('tab', { name: 'Unavailable' })).toBeDisabled();
  const panel = screen.getByRole('tabpanel', { name: 'Summary' });
  expect(first).toHaveAttribute('aria-controls', panel.id);
  expect(panel).toHaveTextContent('Summary panel');
  expect(screen.queryByText('Activity panel')).not.toBeVisible();
  await user.click(second);
  expect(screen.getByRole('tabpanel', { name: 'Activity' })).toHaveTextContent('Activity panel');
  expect(first).toHaveAttribute('aria-selected', 'false');
  expect(second).toHaveAttribute('aria-selected', 'true');
});

test('supports keyboard navigation, wrapping and disabled tabs', async () => {
  const user = userEvent.setup();
  render(<Tabs label="Dashboard sections" items={items} />);
  const first = screen.getByRole('tab', { name: 'Summary' });
  const second = screen.getByRole('tab', { name: 'Activity' });
  await user.tab();
  expect(first).toHaveFocus();
  await user.keyboard('{ArrowLeft}');
  expect(second).toHaveFocus();
  expect(second).toHaveAttribute('aria-selected', 'true');
  await user.keyboard('{ArrowRight}');
  expect(first).toHaveFocus();
  await user.keyboard('{End}');
  expect(second).toHaveFocus();
  await user.keyboard('{Home}');
  expect(first).toHaveFocus();
  await user.tab();
  expect(screen.getByRole('tabpanel', { name: 'Summary' })).toHaveFocus();
});

test('handles removed or disabled active tabs and empty sets', async () => {
  const user = userEvent.setup();
  const { rerender } = render(<Tabs label="Dashboard sections" items={items} />);
  await user.click(screen.getByRole('tab', { name: 'Activity' }));
  rerender(<Tabs label="Dashboard sections" items={items.map(item => item.id === 'activity' ? { ...item, disabled: true } : item)} />);
  expect(screen.getByRole('tabpanel', { name: 'Summary' })).toBeVisible();
  expect(screen.getByRole('tab', { name: 'Summary' })).toHaveAttribute('aria-selected', 'true');
  rerender(<Tabs label="Dashboard sections" items={[]} />);
  expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
  rerender(<Tabs label="Dashboard sections" items={items.map(item => ({ ...item, disabled: true }))} />);
  expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
});

test('uses independent accessible identifiers for multiple tab groups', () => {
  render(<><Tabs label="First" items={items} /><Tabs label="Second" items={items} /></>);
  const first = within(screen.getByRole('tablist', { name: 'First' })).getByRole('tab', { name: 'Summary' });
  const second = within(screen.getByRole('tablist', { name: 'Second' })).getByRole('tab', { name: 'Summary' });
  expect(first.id).not.toBe(second.id);
  expect(first.getAttribute('aria-controls')).not.toBe(second.getAttribute('aria-controls'));
});


test('preserves panel state when switching tabs and keeps selection after reordering', async () => {
  const user = userEvent.setup();
  function Counter() {
    const [count, setCount] = useState(0);
    return <button onClick={() => setCount(count + 1)}>Count {count}</button>;
  }
  const sections: TabItem[] = [{ id: 'counter', label: 'Counter', content: <Counter /> }, { id: 'other', label: 'Other', content: 'Other content' }];
  const { rerender } = render(<Tabs label="Sections" items={sections} />);
  await user.click(screen.getByRole('button', { name: 'Count 0' }));
  await user.click(screen.getByRole('tab', { name: 'Other' }));
  rerender(<Tabs label="Sections" items={[sections[1], sections[0]]} />);
  expect(screen.getByRole('tabpanel', { name: 'Other' })).toBeVisible();
  await user.click(screen.getByRole('tab', { name: 'Counter' }));
  expect(screen.getByRole('button', { name: 'Count 1' })).toBeVisible();
});
