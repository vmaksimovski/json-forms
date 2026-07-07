import { LINKEDIN_PATTERN, TIERS } from './tiers';

/**
 * The DATA schema — the single declarative contract. In production this is generated from
 * the Python (Pydantic) model so validation has ONE source of truth. Validation is kept
 * deliberately light/declarative (required, minLength, minItems, pattern); the heavy
 * underwriting/fraud/compliance checks run server-side during review, NOT as form hooks.
 *
 * Shared as-is by JSONForms and RJSF; mirrored by zod for the React Hook Form variant.
 */
export const dataSchema = {
  type: 'object',
  properties: {
    fullName: {
      type: 'string',
      title: 'Full name',
      minLength: 2,
    },
    linkedinUrl: {
      type: 'string',
      title: 'LinkedIn profile URL',
      pattern: LINKEDIN_PATTERN,
    },
    connectionsTier: {
      type: 'integer',
      title: 'Approximate connections',
      minimum: 0,
      maximum: TIERS.length - 1,
      default: 0,
    },
    documents: {
      type: 'array',
      title: 'Supporting documents',
      items: { type: 'string' },
      minItems: 1,
      default: [],
    },
    optIn: {
      type: 'boolean',
      title: 'Receive updates from us on LinkedIn',
      default: false,
    },
  },
  required: ['fullName', 'linkedinUrl', 'documents'],
};
