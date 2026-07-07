import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

/**
 * Bare styled text input. forwardRef + props spread so React Hook Form's `register()`
 * (which injects name/onChange/onBlur/ref) works without an adapter, while JSONForms/RJSF
 * use it as a controlled component (value + onChange).
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { invalid, className, ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      className={`ds-input${invalid ? ' ds-input--invalid' : ''}${className ? ` ${className}` : ''}`}
      {...rest}
    />
  );
});
