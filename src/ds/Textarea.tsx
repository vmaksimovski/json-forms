import { forwardRef } from 'react';
import type { TextareaHTMLAttributes } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

/** Multi-line text. forwardRef so RHF `register()` works; controlled in JSONForms/RJSF. */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { invalid, className, ...rest },
  ref,
) {
  return (
    <textarea
      ref={ref}
      rows={4}
      className={`ds-input ds-textarea${invalid ? ' ds-input--invalid' : ''}${className ? ` ${className}` : ''}`}
      {...rest}
    />
  );
});
