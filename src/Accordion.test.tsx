import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Accordion, type AccordionItem } from './Accordion';

const items: AccordionItem[] = [
  { id: 'period', title: 'Period', content: <p>Period options</p>, defaultOpen: true },
  { id: 'status', title: 'Status', content: <p>Status options</p> },
];

test('opens independent sections by pointer and exposes keyboard focus', async () => {
  const user = userEvent.setup();
  render(<Accordion label="Filters" items={items} />);
  const group = screen.getByRole('region', { name: 'Filters' });
  const first = within(group).getByText('Period');
  const second = within(group).getByText('Status');
  expect(first.closest('details')).toHaveAttribute('open');
  expect(second.closest('details')).not.toHaveAttribute('open');
  expect(screen.getByText('Period options')).toBeVisible();
  expect(screen.getByText('Status options')).not.toBeVisible();
  await user.tab();
  expect(first).toHaveFocus();
  await user.tab();
  expect(second).toHaveFocus();
  // Native keyboard activation is covered in the Chrome test; jsdom does not implement it.
  await user.click(second);
  expect(second.closest('details')).toHaveAttribute('open');
  expect(first.closest('details')).toHaveAttribute('open');
  await user.click(first);
  expect(first.closest('details')).not.toHaveAttribute('open');
  expect(second.closest('details')).toHaveAttribute('open');
});

test('preserves section and content state when items are reordered', async () => {
  const user = userEvent.setup();
  function Counter() {
    const [count, setCount] = useState(0);
    return <button onClick={() => setCount(count + 1)}>Count {count}</button>;
  }
  const sections: AccordionItem[] = [{ id: 'counter', title: 'Counter', content: <Counter />, defaultOpen: true }, { id: 'other', title: 'Other', content: 'Other details' }];
  const { rerender } = render(<Accordion label="Sections" items={sections} />);
  await user.click(screen.getByRole('button', { name: 'Count 0' }));
  await user.click(screen.getByText('Counter'));
  rerender(<Accordion label="Sections" items={[sections[1], sections[0]]} />);
  expect(screen.getByText('Counter').closest('details')).not.toHaveAttribute('open');
  await user.click(screen.getByText('Counter'));
  expect(screen.getByRole('button', { name: 'Count 1' })).toBeVisible();
});

test('independent groups do not affect each other and an empty set renders nothing', async () => {
  const user = userEvent.setup();
  const { rerender } = render(<><Accordion label="First" items={items} /><Accordion label="Second" items={items} /></>);
  const first = screen.getByRole('region', { name: 'First' });
  const second = screen.getByRole('region', { name: 'Second' });
  await user.click(within(first).getByText('Status'));
  expect(within(first).getByText('Status').closest('details')).toHaveAttribute('open');
  expect(within(second).getByText('Status').closest('details')).not.toHaveAttribute('open');
  rerender(<Accordion label="Empty" items={[]} />);
  expect(screen.queryByRole('region')).not.toBeInTheDocument();
});
