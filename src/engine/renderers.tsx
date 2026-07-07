import { useState } from 'react';
import {
  isBooleanControl,
  isStringControl,
  optionIs,
  rankWith,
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
import { Textarea } from '../ds/Textarea';
import { RadioGroup } from '../ds/RadioGroup';
import { TierSlider } from '../ds/TierSlider';
import { FileUpload } from '../ds/FileUpload';
import { Switch } from '../ds/Switch';
import { Checkbox } from '../ds/Checkbox';
import { stepperTester, StepperRenderer } from './StepperLayout';

/**
 * The generic engine. Renderers are keyed by control TYPE (option/schema), not field name —
 * so any flow the server compiles renders with zero new code. A new control type is the only
 * thing that ever requires a code change here, and only once.
 *
 * Every control honors `visible` so JSONForms `rule`s (same-page conditional fields) work.
 */

const errText = (errors: unknown): string =>
  Array.isArray(errors) ? errors.join(', ') : ((errors as string) ?? '');

const opts = (uischema: unknown): any => (uischema as any)?.options ?? {};

function TextControl({ data, handleChange, path, errors, label, id, schema, uischema, visible }: ControlProps) {
  if (visible === false) return null;
  const min = (schema as any)?.minLength ?? opts(uischema).minLength;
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
        placeholder={opts(uischema).placeholder}
        invalid={show}
        onChange={(e) => handleChange(path, e.target.value || undefined)}
      />
    </Field>
  );
}

function MultilineControl({ data, handleChange, path, errors, label, id, schema, uischema, visible }: ControlProps) {
  if (visible === false) return null;
  const min = (schema as any)?.minLength ?? opts(uischema).minLength;
  const show = !!errText(errors) && !!data;
  return (
    <Field
      label={label}
      htmlFor={id}
      description={min ? `Minimum ${min} characters.` : undefined}
      error={show ? errText(errors) : undefined}
    >
      <Textarea
        id={id}
        value={data ?? ''}
        placeholder={opts(uischema).placeholder}
        invalid={show}
        onChange={(e) => handleChange(path, e.target.value || undefined)}
      />
    </Field>
  );
}

function ChoiceControl({ data, handleChange, path, errors, label, id, schema, visible }: ControlProps) {
  if (visible === false) return null;
  const options: string[] = (schema as any)?.enum ?? [];
  const show = !!errText(errors) && !!data;
  return (
    <Field label={label} htmlFor={id} error={show ? errText(errors) : undefined}>
      <RadioGroup id={id} value={data} options={options} onChange={(v) => handleChange(path, v)} />
    </Field>
  );
}

function TierControl({ data, handleChange, path, label, id, uischema, visible }: ControlProps) {
  if (visible === false) return null;
  return (
    <Field label={label} htmlFor={id}>
      <TierSlider
        id={id}
        tiers={opts(uischema).tiers}
        value={typeof data === 'number' ? data : 0}
        onChange={(n) => handleChange(path, n)}
      />
    </Field>
  );
}

function DocumentsControl({ data, handleChange, path, errors, label, id, uischema, visible }: ControlProps) {
  const [touched, setTouched] = useState(false);
  const value: string[] = Array.isArray(data) ? data : [];
  const min = opts(uischema).minItems ?? 1;
  const show = !!errText(errors) && touched;
  if (visible === false) return null;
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

function AttestationControl({ data, handleChange, path, errors, label, id, visible }: ControlProps) {
  const [touched, setTouched] = useState(false);
  const show = !!errText(errors) && touched;
  if (visible === false) return null;
  return (
    <Field htmlFor={id} error={show ? 'This attestation is required to continue.' : undefined}>
      <Checkbox
        id={id}
        checked={!!data}
        label={label}
        invalid={show}
        onChange={(v) => {
          handleChange(path, v);
          setTouched(true);
        }}
      />
    </Field>
  );
}

function ToggleControl({ data, handleChange, path, label, id, visible }: ControlProps) {
  if (visible === false) return null;
  return (
    <Field htmlFor={id}>
      <Switch id={id} checked={!!data} label={label} onChange={(v) => handleChange(path, v)} />
    </Field>
  );
}

function VerticalLayout(props: any) {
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

export const engineRenderers = [
  { tester: rankWith(10, uiTypeIs('VerticalLayout')), renderer: withJsonFormsLayoutProps(VerticalLayout) },
  { tester: stepperTester, renderer: StepperRenderer },
  { tester: rankWith(30, optionIs('control', 'multiline')), renderer: withJsonFormsControlProps(MultilineControl) },
  { tester: rankWith(30, optionIs('control', 'choice')), renderer: withJsonFormsControlProps(ChoiceControl) },
  { tester: rankWith(30, optionIs('control', 'tier')), renderer: withJsonFormsControlProps(TierControl) },
  { tester: rankWith(30, optionIs('control', 'documents')), renderer: withJsonFormsControlProps(DocumentsControl) },
  { tester: rankWith(30, optionIs('control', 'attestation')), renderer: withJsonFormsControlProps(AttestationControl) },
  { tester: rankWith(8, isBooleanControl), renderer: withJsonFormsControlProps(ToggleControl) },
  { tester: rankWith(5, isStringControl), renderer: withJsonFormsControlProps(TextControl) },
];
