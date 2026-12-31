import { useId } from 'react';

export interface DateRangeValue { start: string; end: string }
export interface DateRangeProps {
  legend: string;
  startLabel: string;
  endLabel: string;
  startName?: string;
  endName?: string;
  value: DateRangeValue;
  onChange: (value: DateRangeValue) => void;
  min?: string;
  max?: string;
  invalidMessage?: string;
  boundsMessage?: string;
  orderMessage?: string;
}

function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  if (year < 1 || month < 1 || month > 12 || day < 1) return false;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return day <= [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}

export function DateRange({ legend, startLabel, endLabel, startName, endName, value, onChange, min, max, invalidMessage = 'Enter valid dates.', boundsMessage = 'Dates are outside the allowed range.', orderMessage = 'Start date must not be after end date.' }: DateRangeProps) {
  const id = useId();
  const dates = [value.start, value.end].filter(Boolean);
  const invalid = dates.some(date => !isDate(date));
  const outOfBounds = !invalid && dates.some(date => (min && date < min) || (max && date > max));
  const reversed = !invalid && !outOfBounds && value.start && value.end && value.start > value.end;
  const error = invalid ? invalidMessage : outOfBounds ? boundsMessage : reversed ? orderMessage : '';
  return <fieldset className="rf-date-range">
    <legend>{legend}</legend>
    <label htmlFor={`${id}-start`}>{startLabel}</label>
    <input id={`${id}-start`} name={startName} type="date" value={value.start} min={min} max={max} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} onChange={event => onChange({ ...value, start: event.target.value })} />
    <label htmlFor={`${id}-end`}>{endLabel}</label>
    <input id={`${id}-end`} name={endName} type="date" value={value.end} min={min} max={max} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} onChange={event => onChange({ ...value, end: event.target.value })} />
    {error && <span id={`${id}-error`} role="status">{error}</span>}
  </fieldset>;
}
