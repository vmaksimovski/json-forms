import { Fragment, useState } from 'react';
import { withTheme } from '@rjsf/core';
import type { ThemeProps } from '@rjsf/core';
import type {
  FieldProps,
  FieldTemplateProps,
  ObjectFieldTemplateProps,
  RegistryFieldsType,
  RegistryWidgetsType,
  RJSFSchema,
  WidgetProps,
} from '@rjsf/utils';
import validator from '@rjsf/validator-ajv8';

import { dataSchema } from '../schema/dataSchema';
import { rjsfUiSchema } from '../schema/uiSchema';
import { LINKEDIN_HINT } from '../schema/tiers';
import { Field as DSField } from '../ds/Field';
import { Input } from '../ds/Input';
import { TierSlider } from '../ds/TierSlider';
import { Switch } from '../ds/Switch';
import { FileUpload } from '../ds/FileUpload';
import { Button } from '../ds/Button';
import { ResultCard } from '../ds/ResultCard';

const TextWidget = (p: WidgetProps) => (
  <Input
    id={p.id}
    type="text"
    value={p.value ?? ''}
    placeholder={p.placeholder}
    invalid={(p.rawErrors?.length ?? 0) > 0}
    onChange={(e) => p.onChange(e.target.value === '' ? undefined : e.target.value)}
    onBlur={() => p.onBlur(p.id, p.value)}
  />
);

const TierSliderWidget = (p: WidgetProps) => (
  <TierSlider id={p.id} value={typeof p.value === 'number' ? p.value : 0} onChange={(n) => p.onChange(n)} />
);

const SwitchWidget = (p: WidgetProps) => (
  <Switch id={p.id} checked={!!p.value} label={p.label} onChange={(v) => p.onChange(v)} />
);

/** Arrays use a custom FIELD (ui:field), which fully owns its rendering (no FieldTemplate). */
const FileUploadField = (p: FieldProps) => {
  const value: string[] = Array.isArray(p.formData) ? p.formData : [];
  return (
    <DSField
      label={(p.schema as any).title}
      htmlFor={p.idSchema?.$id}
      description="Upload at least 1. Add as many as you like."
    >
      <FileUpload id={p.idSchema?.$id} value={value} onChange={(names) => p.onChange(names)} />
    </DSField>
  );
};

const widgets: RegistryWidgetsType = {
  TextWidget,
  tierSlider: TierSliderWidget,
  switch: SwitchWidget,
};

const fields: RegistryFieldsType = {
  fileUpload: FileUploadField,
};

const FieldTemplate = (p: FieldTemplateProps) => {
  if (p.id === 'root') return <div className="ds-stack">{p.children}</div>;
  const isBool = (p.schema as any).type === 'boolean';
  const key = p.id.replace(/^root_?/, '');
  const ctx = (p as any).formContext ?? (p.registry as any)?.formContext;
  const value = ctx?.[key];
  const empty = value === undefined || value === '' || (Array.isArray(value) && value.length === 0);
  const raw = p.rawErrors?.[0];
  const show = !!raw && !empty;
  const message = show ? (key === 'linkedinUrl' ? LINKEDIN_HINT : raw) : undefined;
  const description =
    key === 'linkedinUrl'
      ? 'We use this to verify the profile.'
      : key === 'fullName'
        ? 'Minimum 2 characters.'
        : undefined;
  return (
    <DSField label={isBool ? undefined : p.label} htmlFor={p.id} error={message} description={description}>
      {p.children}
    </DSField>
  );
};

const ObjectFieldTemplate = (p: ObjectFieldTemplateProps) => (
  <>
    {p.properties.map((el) => (
      <Fragment key={el.name}>{el.content}</Fragment>
    ))}
  </>
);

const rampTheme: ThemeProps = {
  widgets,
  fields,
  templates: { FieldTemplate, ObjectFieldTemplate },
};
const Form = withTheme(rampTheme);

export function RjsfView() {
  const [formData, setFormData] = useState<any>({ connectionsTier: 0, documents: [], optIn: false });
  const [submitted, setSubmitted] = useState<any>(null);
  const valid = validator.isValid(dataSchema as unknown as RJSFSchema, formData, dataSchema as unknown as RJSFSchema);

  return (
    <>
      <Form
        schema={dataSchema as unknown as RJSFSchema}
        uiSchema={rjsfUiSchema}
        validator={validator}
        formData={formData}
        formContext={formData}
        showErrorList={false}
        liveValidate
        onChange={(e) => setFormData(e.formData)}
        onSubmit={(e) => setSubmitted(e.formData)}
      >
        <Button type="submit" disabled={!valid}>
          Submit
        </Button>
      </Form>
      <ResultCard data={submitted} />
    </>
  );
}
