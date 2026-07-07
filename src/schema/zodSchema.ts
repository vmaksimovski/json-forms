import { z } from 'zod';
import { linkedinRegex, LINKEDIN_HINT, TIERS } from './tiers';

/** zod mirror of dataSchema for the React Hook Form variant (hand-written, no engine). */
export const linkedinFormZ = z.object({
  fullName: z.string().min(2, 'Please enter at least 2 characters'),
  linkedinUrl: z.string().regex(linkedinRegex, LINKEDIN_HINT),
  connectionsTier: z
    .number()
    .int()
    .min(0)
    .max(TIERS.length - 1),
  documents: z.array(z.string()).min(1, 'Upload at least one document'),
  optIn: z.boolean(),
});

export type LinkedinForm = z.infer<typeof linkedinFormZ>;

export const defaultValues: LinkedinForm = {
  fullName: '',
  linkedinUrl: '',
  connectionsTier: 0,
  documents: [],
  optIn: false,
};
