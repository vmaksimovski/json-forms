import { useState } from 'react';
import {
  and,
  isBooleanControl,
  isStringControl,
  rankWith,
  scopeEndsWith,
  uiTypeIs,
} from '@jsonforms/core';
import type { ControlProps, Layout } from '@jsonforms/core';
import {
  JsonFormsDispatch,
  withJsonFormsControlProps,
  withJsonFormsLayoutProps,
} from '@jsonforms/react';

import { Field } from '../ds/Field';
import { Input } from '../ds/Input';
import { TierSlider } from '../ds/TierSlider';
import { Switch } from '../ds/Switch';
import { FileUpload } from '../ds/FileUpload';
import { LINKEDIN_HINT } from '../schema/tiers';

/** JSONForms control props expose errors as a joined string; normalize defensively. */
const errText = (errors: unknown): string =>
  Array.isArray(errors) ? errors.join(', ') : ((errors as string) ?? '');

function LinkedinControl({ data, handleChange, path, errors, label, id, uischema }: ControlProps) {
  const placeholder = (uischema as any).options?.placeholder;
  const show = !!errText(errors) && !!data;
  return (
    <Field
      label={label}
      htmlFor={id}
      description="We use this to verify the profile."
      error={show ? LINKEDIN_HINT : undefined}
    >
      <Input
        id={id}
        type="text"
        value={data ?? ''}
        placeholder={placeholder}
        invalid={show}
        onChange={(e) => handleChange(path, e.target.value || undefined)}
      />
    </Field>
  );
}

function StringControl({ data, handleChange, path, errors, label, id, schema }: ControlProps) {
  const min = (schema as any)?.minLength;
  const show = !!errText(errors) && !!data;
  return (
    <Field
      label={label}
      htmlFor={id}
      description={min ? `Minimum ${min} characters.` : undefined}
      error={show ? errText(errors) : undefined}
    >
      <Input
        id={id}
        type="text"
        value={data ?? ''}
        invalid={show}
        onChange={(e) => handleChange(path, e.target.value || undefined)}
      />
    </Field>
  );
}

function TierControl({ data, handleChange, path, label, id }: ControlProps) {
  return (
    <Field label={label} htmlFor={id}>
      <TierSlider
        id={id}
        value={typeof data === 'number' ? data : 0}
        onChange={(n) => handleChange(path, n)}
      />
    </Field>
  );
}

function DocumentsControl({ data, handleChange, path, errors, label, id, schema }: ControlProps) {
  const [touched, setTouched] = useState(false);
  const value: string[] = Array.isArray(data) ? data : [];
  const min = (schema as any)?.minItems ?? 1;
  const show = !!errText(errors) && touched;
  return (
    <Field
      label={label}
      htmlFor={id}
      description={`Upload at least ${min}. Add as many as you like.`}
      error={show ? `Upload at least ${min} document${min > 1 ? 's' : ''}` : undefined}
    >
      <FileUpload
        id={id}
        value={value}
        invalid={show}
        onChange={(names) => {
          handleChange(path, names);
          setTouched(true);
        }}
        onBlur={() => setTouched(true)}
      />
    </Field>
  );
}

function ToggleControl({ data, handleChange, path, label, id }: ControlProps) {
  return (
    <Field htmlFor={id}>
      <Switch id={id} checked={!!data} label={label} onChange={(v) => handleChange(path, v)} />
    </Field>
  );
}

function VerticalLayoutRenderer(props: any) {
  const { uischema, schema, path, renderers, cells, enabled, visible } = props;
  if (visible === false) return null;
  const layout = uischema as Layout;
  return (
    <div className="ds-stack">
      {layout.elements.map((child, i) => (
        <JsonFormsDispatch
          key={i}
          uischema={child}
          schema={schema}
          path={path}
          enabled={enabled}
          renderers={renderers}
          cells={cells}
        />
      ))}
    </div>
  );
}

/**
 * Our complete renderer set. Passing ONLY these to <JsonForms> guarantees no Material/Vanilla
 * markup leaks in — every node on the page is one of our design-system components.
 */
export const ramRenderers = [
  { tester: rankWith(20, uiTypeIs('VerticalLayout')), renderer: withJsonFormsLayoutProps(VerticalLayoutRenderer) },
  { tester: rankWith(20, scopeEndsWith('linkedinUrl')), renderer: withJsonFormsControlProps(LinkedinControl) },
  { tester: rankWith(20, scopeEndsWith('connectionsTier')), renderer: withJsonFormsControlProps(TierControl) },
  { tester: rankWith(20, scopeEndsWith('documents')), renderer: withJsonFormsControlProps(DocumentsControl) },
  { tester: rankWith(15, isBooleanControl), renderer: withJsonFormsControlProps(ToggleControl) },
  { tester: rankWith(5, and(isStringControl)), renderer: withJsonFormsControlProps(StringControl) },
];
