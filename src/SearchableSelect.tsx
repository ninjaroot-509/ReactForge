import { useId, useState } from 'react';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SearchableSelectProps {
  label: string;
  searchLabel: string;
  options: readonly SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  noResultsMessage?: string;
  missingSelectionMessage?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
}

function normalizeSearch(text: string) {
  return text.toLocaleLowerCase().normalize('NFD').replace(/(\p{Script=Latin})\p{M}+/gu, '$1');
}

export function SearchableSelect({ label, searchLabel, options, value, onChange, placeholder = 'Choose an option', noResultsMessage = 'No results.', missingSelectionMessage = 'Selected option is unavailable.', name, required, disabled }: SearchableSelectProps) {
  const searchId = useId();
  const selectId = useId();
  const [query, setQuery] = useState('');
  const normalizedQuery = normalizeSearch(query.trim());
  const matches = options.filter(option => normalizeSearch(option.label).includes(normalizedQuery));
  const selected = options.find(option => option.value === value);
  const unavailableSelection = value !== '' && (!selected || selected.disabled);
  const missingMessage = missingSelectionMessage || 'Selected option is unavailable.';
  const selectedIsFiltered = !unavailableSelection && selected && !matches.some(option => option.value === selected.value);
  return <div className="rf-searchable-select">
    <label htmlFor={searchId}>{searchLabel}</label>
    <input id={searchId} type="search" value={query} disabled={disabled} onChange={event => setQuery(event.target.value)} />
    <label htmlFor={selectId}>{label}</label>
    <select id={selectId} ref={element => element?.setCustomValidity(unavailableSelection ? missingMessage : '')} aria-invalid={unavailableSelection || undefined} aria-describedby={unavailableSelection ? `${selectId}-missing` : undefined} name={name} required={required} disabled={disabled} value={value} onChange={event => onChange(event.target.value)}>
      <option value="">{placeholder}</option>
      {unavailableSelection && <option value={value}>{selected ? `${selected.label} — ${missingMessage}` : missingMessage}</option>}
      {selectedIsFiltered && <option value={selected.value} disabled={selected.disabled}>{selected.label}</option>}
      {matches.filter(option => !unavailableSelection || option.value !== value).map(option => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}
    </select>
    {unavailableSelection && <span id={`${selectId}-missing`} role="status">{missingMessage}</span>}
    {matches.length === 0 && <span role="status">{noResultsMessage}</span>}
  </div>;
}
