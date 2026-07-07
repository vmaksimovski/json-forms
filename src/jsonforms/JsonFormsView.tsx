import { useState } from 'react';
import { JsonForms } from '@jsonforms/react';

import { dataSchema } from '../schema/dataSchema';
import { uiSchema } from '../schema/uiSchema';
import { ramRenderers } from './renderers';
import { Button } from '../ds/Button';
import { ResultCard } from '../ds/ResultCard';

export function JsonFormsView() {
  const [data, setData] = useState<any>({ connectionsTier: 0, documents: [], optIn: false });
  const [errors, setErrors] = useState<any[]>([]);
  const [submitted, setSubmitted] = useState<any>(null);
  const valid = errors.length === 0;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) setSubmitted(data);
      }}
    >
      <JsonForms
        schema={dataSchema as any}
        uischema={uiSchema}
        data={data}
        renderers={ramRenderers}
        onChange={({ data, errors }) => {
          setData(data);
          setErrors(errors ?? []);
        }}
      />
      <Button type="submit" disabled={!valid}>
        Submit
      </Button>
      <ResultCard data={submitted} />
    </form>
  );
}
