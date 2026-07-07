import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { linkedinFormZ, defaultValues } from '../schema/zodSchema';
import type { LinkedinForm } from '../schema/zodSchema';
import { Field } from '../ds/Field';
import { Input } from '../ds/Input';
import { TierSlider } from '../ds/TierSlider';
import { Switch } from '../ds/Switch';
import { FileUpload } from '../ds/FileUpload';
import { Button } from '../ds/Button';
import { ResultCard } from '../ds/ResultCard';

export function RhfView() {
  const [submitted, setSubmitted] = useState<LinkedinForm | null>(null);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValid },
  } = useForm<LinkedinForm>({
    mode: 'onChange',
    resolver: zodResolver(linkedinFormZ),
    defaultValues,
  });

  return (
    <form onSubmit={handleSubmit((d) => setSubmitted(d))}>
      <div className="ds-stack">
        <Field label="Full name" htmlFor="rhf-name" description="Minimum 2 characters." error={errors.fullName?.message}>
          <Input id="rhf-name" placeholder="Jane Doe" invalid={!!errors.fullName} {...register('fullName')} />
        </Field>

        <Field
          label="LinkedIn profile URL"
          htmlFor="rhf-linkedin"
          description="We use this to verify the profile."
          error={errors.linkedinUrl?.message}
        >
          <Input
            id="rhf-linkedin"
            placeholder="https://www.linkedin.com/in/jane-doe"
            invalid={!!errors.linkedinUrl}
            {...register('linkedinUrl')}
          />
        </Field>

        <Controller
          control={control}
          name="connectionsTier"
          render={({ field }) => (
            <Field label="Approximate connections" htmlFor="rhf-tier">
              <TierSlider id="rhf-tier" value={field.value} onChange={field.onChange} />
            </Field>
          )}
        />

        <Controller
          control={control}
          name="documents"
          render={({ field }) => (
            <Field
              label="Supporting documents"
              htmlFor="rhf-docs"
              description="Upload at least 1. Add as many as you like."
              error={errors.documents?.message as string | undefined}
            >
              <FileUpload
                id="rhf-docs"
                value={field.value}
                invalid={!!errors.documents}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            </Field>
          )}
        />

        <Controller
          control={control}
          name="optIn"
          render={({ field }) => (
            <Field htmlFor="rhf-optin">
              <Switch
                id="rhf-optin"
                checked={field.value}
                label="Receive updates from us on LinkedIn"
                onChange={field.onChange}
              />
            </Field>
          )}
        />
      </div>

      <Button type="submit" disabled={!isValid}>
        Submit
      </Button>
      <ResultCard data={submitted} />
    </form>
  );
}
