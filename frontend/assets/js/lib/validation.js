/* Field rules shared by the audit and newsletter forms (the backend re-checks the same rules in backend/validation.py). */
export const rules = {
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),
  text: (v) => v.trim().length > 0,
  select: (v) => v !== '',
};

/* Phone: a country code from the list (config/phone-codes.js) plus the national number.
   Leading 0 trunk prefix is removed. Codes in PHONE_CODES have a known length; any other valid code
   accepts 6 to 14 digits, with no more than 15 digits including the code (the international limit).
   Keep in sync with backend/validation.py. */
export const PHONE_CODES = {
  '+91': [10, 10], '+1': [10, 10], '+44': [10, 10], '+61': [9, 9], '+971': [8, 9], '+65': [8, 8],
  '+966': [9, 9], '+974': [8, 8], '+49': [7, 11], '+33': [9, 9], '+31': [9, 9], '+64': [8, 10],
  '+27': [9, 9], '+60': [9, 10], '+977': [10, 10], '+880': [10, 10], '+94': [9, 9],
};

// Country field -> ISO code of its phone code, so picking a country also picks its code.
export const COUNTRY_ISO = {
  India: 'IN', 'United States': 'US', Canada: 'CA', 'United Kingdom': 'GB', Australia: 'AU',
  'United Arab Emirates': 'AE', Singapore: 'SG',
};

export const phoneDigits = (v) => v.replace(/\D/g, '').replace(/^0+/, '');

export function phoneRange(code) {
  if (PHONE_CODES[code]) return PHONE_CODES[code];
  if (!/^\+[1-9]\d{0,3}$/.test(code)) return null;
  return [6, Math.min(14, 15 - (code.length - 1))];
}

// Returns '' when the number is fine (or empty, since phone is optional), otherwise the message to show.
export function phoneError(number, code) {
  if (number.trim() === '') return '';
  const range = phoneRange(code);
  if (!range) return 'Select a country code.';
  if (/[^0-9\s\-()]/.test(number.trim())) return 'Use digits only. The country code is already selected.';
  const digits = phoneDigits(number);
  const [min, max] = range;
  if (digits.length < min || digits.length > max) {
    const need = min === max ? `${min}-digit` : `${min} to ${max} digit`;
    return `Enter a ${need} number for ${code}, or leave it empty.`;
  }
  return '';
}
