import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Field } from '../ds/Field';
import { Textarea } from '../ds/Textarea';
import { RadioGroup } from '../ds/RadioGroup';
import { TierSlider } from '../ds/TierSlider';
import { FileUpload } from '../ds/FileUpload';
import { Checkbox } from '../ds/Checkbox';
import { Button } from '../ds/Button';
import { ResultCard } from '../ds/ResultCard';

/**
 * The SAME flow, hand-written in React Hook Form. This is the per-flow cost in RHF: a whole new
 * component + a new zod schema + wiring every control. It CANNOT be driven by the server — the
 * layout lives in this file. Every new flow is another file like this one.
 */
const SPEND_TIERS = ['<$1K', '$1K–5K', '$5K–25K', '$25K+'];

const schema = z.object({
  recognize: z.string().min(1, 'Please choose an option'),
  purpose: z.string().min(20, 'Minimum 20 characters.'),
  receipts: z.array(z.string()).min(1, 'Upload at least one document'),
  expected_monthly: z.number().int().min(0).max(SPEND_TIERS.length - 1),
  attestation: z.literal(true, { errorMap: () => ({ message: 'This attestation is required.' }) }),
});
type Spend = z.infer<typeof schema>;

const defaults: Spend = {
  recognize: '',
  purpose: '',
  receipts: [],
  expected_monthly: 0,
  attestation: false as unknown as true,
};

export function RhfUnusualSpend() {
  const [submitted, setSubmitted] = useState<Spend | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<Spend>({ mode: 'onChange', resolver: zodResolver(schema), defaultValues: defaults });

  return (
    <form onSubmit={handleSubmit((d) => setSubmitted(d))}>
      <div className="ds-stack">
        <Controller
          control={control}
          name="recognize"
          render={({ field }) => (
            <Field label="Do you recognize this charge?" htmlFor="rhf-recognize" error={errors.recognize?.message}>
              <RadioGroup
                id="rhf-recognize"
                value={field.value}
                options={["Yes — it's mine", "No — I don't recognize it"]}
                onChange={field.onChange}
                invalid={!!errors.recognize}
              />
            </Field>
          )}
        />

        <Controller
          control={control}
          name="purpose"
          render={({ field }) => (
            <Field
              label="What was the business purpose?"
              htmlFor="rhf-purpose"
              description="Minimum 20 characters."
              error={errors.purpose?.message}
            >
              <Textarea
                id="rhf-purpose"
                placeholder="e.g. Annual SaaS renewal for the data team"
                invalid={!!errors.purpose}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            </Field>
          )}
        />

        <Controller
          control={control}
          name="receipts"
          render={({ field }) => (
            <Field
              label="Upload receipts or invoices"
              htmlFor="rhf-receipts"
              description="Upload at least 1. Add as many as you like."
              error={errors.receipts?.message as string | undefined}
            >
              <FileUpload
                id="rhf-receipts"
                value={field.value}
                invalid={!!errors.receipts}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            </Field>
          )}
        />

        <Controller
          control={control}
          name="expected_monthly"
          render={({ field }) => (
            <Field label="Expected monthly spend with this merchant" htmlFor="rhf-spend">
              <TierSlider id="rhf-spend" tiers={SPEND_TIERS} value={field.value} onChange={field.onChange} />
            </Field>
          )}
        />

        <Controller
          control={control}
          name="attestation"
          render={({ field }) => (
            <Field htmlFor="rhf-attest" error={errors.attestation?.message}>
              <Checkbox
                id="rhf-attest"
                checked={field.value}
                label="I attest this charge is legitimate and authorized by my company."
                invalid={!!errors.attestation}
                onChange={field.onChange}
              />
            </Field>
          )}
        />
      </div>

      <Button type="submit" disabled={!isValid}>
        Unlock my card
      </Button>
      <ResultCard data={submitted} />
    </form>
  );
}
