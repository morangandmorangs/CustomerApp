/** One rule per field, shared by the screens. Each returns a message to show, or null when the value is fine. */

export const PHONE_RE = /^[6-9]\d{9}$/;
export const PINCODE_RE = /^[1-9]\d{5}$/;

/** Empty is not an error here: the Save button stays off, and nobody likes red on a field they haven't touched. */
const untouched = (v: string) => v.trim() === '';

export function nameError(v: string): string | null {
  if (untouched(v)) return null;
  const t = v.trim();
  if (t.length < 2) return 'Enter at least 2 letters.';
  if (t.length > 80) return 'Keep it to 80 characters or fewer.';
  if (/\d/.test(t)) return 'A name cannot have numbers.';
  return null;
}

export function pincodeError(v: string): string | null {
  if (untouched(v) || PINCODE_RE.test(v)) return null;
  if (v.startsWith('0')) return 'A pincode cannot start with 0.';
  return v.length < 6 ? `Enter all 6 digits (${v.length}/6).` : 'Enter a valid 6-digit pincode.';
}

export function lengthError(v: string, min: number, max: number, what: string): string | null {
  if (untouched(v)) return null;
  const n = v.trim().length;
  if (n < min) return `${what} is too short (at least ${min} characters).`;
  if (n > max) return `${what} is too long (at most ${max} characters).`;
  return null;
}

/** City and state: letters, spaces, dots, hyphens and apostrophes. */
export function placeError(v: string, what: string): string | null {
  if (untouched(v)) return null;
  if (!/^[\p{L}][\p{L} .'-]*$/u.test(v.trim())) return `${what} can only have letters.`;
  return lengthError(v, 2, 60, what);
}

/** Collapse runs of spaces and trim, so "  Rama   Nagar " is saved as "Rama Nagar". */
export const tidy = (v: string) => v.replace(/\s+/g, ' ').trim();
