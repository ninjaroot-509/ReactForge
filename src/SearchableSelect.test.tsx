import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchableSelect } from './SearchableSelect';

const options = [{ value: 'ht', label: 'Haiti' }, { value: 'jm', label: 'Jamaica' }, { value: 'cu', label: 'Cuba', disabled: true }];
function Example() {
  const [value, setValue] = useState('');
  return <SearchableSelect label="Country" searchLabel="Search countries" options={options} value={value} onChange={setValue} />;
}

test('filters and selects with keyboard-accessible native controls', async () => {
  const user = userEvent.setup();
  render(<Example />);
  await user.tab();
  expect(screen.getByRole('searchbox', { name: 'Search countries' })).toHaveFocus();
  await user.keyboard('jam');
  expect(screen.queryByRole('option', { name: 'Haiti' })).not.toBeInTheDocument();
  await user.tab();
  const select = screen.getByRole('combobox', { name: 'Country' });
  expect(select).toHaveFocus();
  await user.selectOptions(select, 'jm');
  expect(select).toHaveValue('jm');
  await user.clear(screen.getByRole('searchbox', { name: 'Search countries' }));
  await user.type(screen.getByRole('searchbox', { name: 'Search countries' }), 'nothing');
  expect(screen.getByRole('status')).toHaveTextContent('No results.');
  expect(select).toHaveValue('jm');
  await user.clear(screen.getByRole('searchbox', { name: 'Search countries' }));
  expect(screen.getByRole('option', { name: 'Cuba' })).toBeDisabled();
});

test('participates in native form submission and validation', async () => {
  const user = userEvent.setup();
  function Form() {
    const [value, setValue] = useState('');
    return <form aria-label="Country form"><SearchableSelect label="Country" searchLabel="Search countries" options={options} value={value} onChange={setValue} name="country" required /></form>;
  }
  render(<Form />);
  const form = screen.getByRole('form', { name: 'Country form' }) as HTMLFormElement;
  expect(form.checkValidity()).toBe(false);
  await user.selectOptions(screen.getByRole('combobox', { name: 'Country' }), 'jm');
  expect(form.checkValidity()).toBe(true);
  expect(new FormData(form).get('country')).toBe('jm');
});

test('disables both controls and omits the value from form data', () => {
  render(<form aria-label="Country form"><SearchableSelect label="Country" searchLabel="Search countries" options={options} value="jm" onChange={() => {}} name="country" disabled /></form>);
  expect(screen.getByRole('searchbox')).toBeDisabled();
  expect(screen.getByRole('combobox')).toBeDisabled();
  expect(new FormData(screen.getByRole('form') as HTMLFormElement).has('country')).toBe(false);
});

test('matches accented and unaccented searches without changing option values', async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<SearchableSelect label="Country" searchLabel="Search countries" options={[{ value: 'ht', label: 'Haïti' }, { value: 'pe', label: 'Peru' }]} value="" onChange={onChange} />);
  const search = screen.getByRole('searchbox');
  await user.type(search, 'haiti');
  expect(screen.getByRole('option', { name: 'Haïti' })).toBeInTheDocument();
  await user.selectOptions(screen.getByRole('combobox'), 'ht');
  expect(onChange).toHaveBeenCalledWith('ht');
  await user.clear(search);
  await user.type(search, 'Péru');
  expect(screen.getByRole('option', { name: 'Peru' })).toBeInTheDocument();
});

test('retains meaningful marks in non-Latin scripts', async () => {
  const user = userEvent.setup();
  render(<SearchableSelect label="Word" searchLabel="Search" options={[{ value: 'ka', label: 'क' }, { value: 'kaa', label: 'का' }]} value="" onChange={() => {}} />);
  await user.type(screen.getByRole('searchbox'), 'का');
  expect(screen.getByRole('option', { name: 'का' })).toBeInTheDocument();
  expect(screen.queryByRole('option', { name: 'क' })).not.toBeInTheDocument();
});

test('reports a missing controlled selection and restores it when the option returns', () => {
  const select = (items: typeof options) => <form aria-label="Country form"><SearchableSelect label="Country" searchLabel="Search countries" options={items} value="jm" onChange={() => {}} name="country" /></form>;
  const { rerender } = render(select(options));
  const field = screen.getByRole('combobox', { name: 'Country' });
  const form = screen.getByRole('form', { name: 'Country form' }) as HTMLFormElement;
  expect(form.checkValidity()).toBe(true);
  rerender(select(options.filter(option => option.value !== 'jm')));
  expect(field).toHaveValue('jm');
  expect(field).toHaveAttribute('aria-invalid', 'true');
  expect(field).toHaveAccessibleDescription('Selected option is unavailable.');
  expect(form.checkValidity()).toBe(false);
  expect(new FormData(form).get('country')).toBe('jm');
  rerender(select(options));
  expect(field).toHaveValue('jm');
  expect(form.checkValidity()).toBe(true);
  expect(field).not.toHaveAttribute('aria-invalid');
});

test('reports when the controlled selection becomes disabled and clears the error when restored', () => {
  const select = (items: typeof options) => <form aria-label="Country form"><SearchableSelect label="Country" searchLabel="Search countries" options={items} value="jm" onChange={() => {}} name="country" /></form>;
  const { rerender } = render(select(options));
  const field = screen.getByRole('combobox', { name: 'Country' });
  const form = screen.getByRole('form', { name: 'Country form' }) as HTMLFormElement;
  expect(form.checkValidity()).toBe(true);
  rerender(select(options.map(option => option.value === 'jm' ? { ...option, disabled: true } : option)));
  expect(field).toHaveValue('jm');
  expect(field).toHaveAttribute('aria-invalid', 'true');
  expect(field).toHaveAccessibleDescription('Selected option is unavailable.');
  expect(form.checkValidity()).toBe(false);
  expect(new FormData(form).get('country')).toBe('jm');
  rerender(select(options));
  expect(field).toHaveValue('jm');
  expect(form.checkValidity()).toBe(true);
  expect(field).not.toHaveAttribute('aria-invalid');
});

test('allows the user to replace a disabled selection with an available option', async () => {
  const user = userEvent.setup();
  function Form() {
    const [value, setValue] = useState('jm');
    return <form aria-label="Country form"><SearchableSelect label="Country" searchLabel="Search" options={options.map(option => option.value === 'jm' ? { ...option, disabled: true } : option)} value={value} onChange={setValue} name="country" /></form>;
  }
  render(<Form />);
  const form = screen.getByRole('form') as HTMLFormElement;
  expect(form.checkValidity()).toBe(false);
  await user.selectOptions(screen.getByRole('combobox'), 'ht');
  expect(form.checkValidity()).toBe(true);
  expect(new FormData(form).get('country')).toBe('ht');
});
