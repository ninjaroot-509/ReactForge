import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'aria-invalid'> {
  label: string;
  description?: ReactNode;
  error?: string;
}

export function TextField({ label, description, error, 'aria-describedby': externalDescription, ...inputProps }: TextFieldProps) {
  const id = useId();
  const describedBy = [externalDescription, description != null ? `${id}-description` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined;
  return <div className="rf-text-field">
    <label htmlFor={id}>{label}</label>
    {description != null && <span id={`${id}-description`}>{description}</span>}
    <input {...inputProps} id={id} aria-invalid={!!error} aria-describedby={describedBy} />
    {error && <span id={`${id}-error`}>{error}</span>}
  </div>;
}
