/** Shared, opinionated primitives. One source of truth for tiers + validation patterns. */

export const TIERS = ['<500', '500–1K', '1K–5K', '5K–10K', '10K+'] as const;

/** JSON-Schema `pattern` form (string, double-escaped backslashes). */
export const LINKEDIN_PATTERN = '^(https?://)?(www\\.)?linkedin\\.com/in/[A-Za-z0-9_-]+/?$';

/** RegExp form for zod / RHF. */
export const linkedinRegex = /^(https?:\/\/)?(www\.)?linkedin\.com\/in\/[A-Za-z0-9_-]+\/?$/;

export const LINKEDIN_HINT = 'Enter a valid LinkedIn profile URL (e.g. linkedin.com/in/jane-doe)';
