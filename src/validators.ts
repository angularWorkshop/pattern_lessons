import { createChain } from './chain.js';
import type { RegistrationForm, UsersApi, ValidationResult, Validator } from './registration.js';

export const requireFields: Validator = (form, next) => {
  for (const field of ['name', 'email', 'password'] as const) {
    if (form[field].trim() === '') return Promise.resolve({ ok: false, field, message: 'Required' });
  }
  return next();
};

export const normalizeEmail: Validator = (form, next) => next({ ...form, email: form.email.trim().toLowerCase() });

export const emailFormat: Validator = (form, next) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ? next()
    : Promise.resolve({ ok: false, field: 'email', message: 'Invalid email' });

export const passwordStrength: Validator = (form, next) =>
  form.password.length >= 8 && /\d/.test(form.password)
    ? next()
    : Promise.resolve({ ok: false, field: 'password', message: 'Password must be at least 8 characters with a digit' });

export const passwordsMatch: Validator = (form, next) =>
  form.password === form.confirmPassword
    ? next()
    : Promise.resolve({ ok: false, field: 'confirmPassword', message: 'Passwords do not match' });

export function emailNotTaken(api: UsersApi): Validator {
  return async (form, next) => {
    let taken: boolean;
    try {
      taken = await api.isEmailTaken(form.email);
    } catch {
      return { ok: false, field: 'email', message: 'Could not check email, try again' };
    }
    return taken ? { ok: false, field: 'email', message: 'Email is already registered' } : next();
  };
}

export function createRegistrationValidator(api: UsersApi): (form: RegistrationForm) => Promise<ValidationResult> {
  return createChain([requireFields, normalizeEmail, emailFormat, passwordStrength, passwordsMatch, emailNotTaken(api)]);
}
