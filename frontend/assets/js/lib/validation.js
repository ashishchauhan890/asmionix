/* Field rules shared by the audit and newsletter forms (the backend re-checks the same rules in backend/validation.py). */
export const rules = {
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),
  text: (v) => v.trim().length > 0,
  select: (v) => v !== '',
};

/* Phone: a country code from the list plus the national number.
   Digits allowed after the code (leading 0 trunk prefix removed). Keep in sync with PHONE_CODES in backend/validation.py. */
export const PHONE_CODES = {
  '+91': [10, 10], '+1': [10, 10], '+44': [10, 10], '+61': [9, 9], '+971': [8, 9], '+65': [8, 8],
  '+966': [9, 9], '+974': [8, 8], '+49': [7, 11], '+33': [9, 9], '+31': [9, 9], '+64': [8, 10],
  '+27': [9, 9], '+60': [9, 10], '+977': [10, 10], '+880': [10, 10], '+94': [9, 9],
};

// Country field -> default code, so picking a country also picks its code.
export const COUNTRY_CODE = {
  India: '+91', 'United States': '+1', Canada: '+1', 'United Kingdom': '+44', Australia: '+61',
  'United Arab Emirates': '+971', Singapore: '+65',
};

export const phoneDigits = (v) => v.replace(/\D/g, '').replace(/^0+/, '');

// Returns '' when the number is fine (or empty, since phone is optional), otherwise the message to show.
export function phoneError(number, code) {
  const digits = phoneDigits(number);
  if (number.trim() === '') return '';
  const range = PHONE_CODES[code];
  if (!range) return 'Select a country code.';
  if (/[^0-9\s\-()]/.test(number.trim())) return 'Use digits only. The country code is already selected.';
  const [min, max] = range;
  if (digits.length < min || digits.length > max) {
    const need = min === max ? `${min}-digit` : `${min} to ${max} digit`;
    return `Enter a ${need} number for ${code}, or leave it empty.`;
  }
  return '';
}
