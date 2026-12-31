import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TextField } from './TextField';

test('labels the input, supports keyboard entry, and associates help and errors', async () => {
  const user = userEvent.setup();
  const { rerender } = render(<TextField label="Email" type="email" name="email" description="Use your work email." />);
  const input = screen.getByRole('textbox', { name: 'Email' });
  await user.tab();
  expect(input).toHaveFocus();
  await user.keyboard('ada@example.com');
  expect(input).toHaveValue('ada@example.com');
  expect(input).toHaveAccessibleDescription('Use your work email.');
  rerender(<TextField label="Email" type="email" name="email" description="Use your work email." error="Email is already used." />);
  expect(input).toHaveAttribute('aria-invalid', 'true');
  expect(input).toHaveAccessibleDescription('Use your work email. Email is already used.');
  rerender(<TextField label="Email" type="email" name="email" />);
  expect(input).toHaveAttribute('aria-invalid', 'false');
  expect(input).not.toHaveAttribute('aria-describedby');
});

test('combines external accessible descriptions with built-in help and errors', () => {
  const { rerender } = render(<><p id="external-help">External guidance.</p><TextField label="Name" aria-describedby="external-help" description="Built-in help." error="Required." /></>);
  const input = screen.getByRole('textbox', { name: 'Name' });
  expect(input).toHaveAccessibleDescription('External guidance. Built-in help. Required.');
  rerender(<><p id="external-help">External guidance.</p><TextField label="Name" aria-describedby="external-help" /></>);
  expect(input).toHaveAccessibleDescription('External guidance.');
});
