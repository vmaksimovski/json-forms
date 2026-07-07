import type { ReactNode } from 'react';

interface FieldProps {
  label?: string;
  htmlFor?: string;
  description?: string;
  error?: string;
  children: ReactNode;
}

/** Label + control + help/error wrapper. Shared by every framework so the chrome is identical. */
export function Field({ label, htmlFor, description, error, children }: FieldProps) {
  return (
    <div className="ds-field">
      {label && (
        <label className="ds-label" htmlFor={htmlFor}>
          {label}
        </label>
      )}
      {children}
      {description && !error && <span className="ds-help">{description}</span>}
      {error && <span className="ds-error">{error}</span>}
    </div>
  );
}
