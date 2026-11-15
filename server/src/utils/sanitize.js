/**
 * Input sanitization utility for college grievance portal.
 * Prevents HTML/Script injection in complaint titles, descriptions, and user inputs.
 */

export function sanitizeString(val) {
  if (typeof val !== 'string') return '';
  return val
    .replace(/[<>]/g, '') // strip opening/closing angle brackets
    .trim();
}

export function sanitizeText(val) {
  if (typeof val !== 'string') return '';
  return val
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // remove script tags
    .trim();
}
