/* Field rules shared by the audit and newsletter forms (the backend re-checks the same rules in backend/validation.py). */
export const rules = {
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),
  text: (v) => v.trim().length > 0,
  select: (v) => v !== '',
  phone: (v) => v.trim() === '' || /^[0-9+()\-.\s]{6,40}$/.test(v.trim()),
};
