import { createChain } from './chain.js';
import type { RegistrationForm, UsersApi, ValidationResult, Validator } from './registration.js';

// TODO: each step checks one thing about the form and either fails with its field and message
// or passes the form on. createRegistrationValidator puts the steps together in the right order.

export const requireFields: Validator = (form, next) => {
  throw new Error('Not implemented: requireFields');
};

export const normalizeEmail: Validator = (form, next) => {
  throw new Error('Not implemented: normalizeEmail');
};

export const emailFormat: Validator = (form, next) => {
  throw new Error('Not implemented: emailFormat');
};

export const passwordStrength: Validator = (form, next) => {
  throw new Error('Not implemented: passwordStrength');
};

export const passwordsMatch: Validator = (form, next) => {
  throw new Error('Not implemented: passwordsMatch');
};

export function emailNotTaken(api: UsersApi): Validator {
  throw new Error('Not implemented: emailNotTaken');
}

export function createRegistrationValidator(api: UsersApi): (form: RegistrationForm) => Promise<ValidationResult> {
  return createChain([]);
}
