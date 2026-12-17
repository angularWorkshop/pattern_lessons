import type { RegistrationForm, ValidationResult, Validator } from './registration.js';

// TODO: run the steps one after another. Each step either answers itself or calls next()
// to hand the form (or its changed copy) to the following step. After the last step the form is valid.
export function createChain(validators: Validator[]): (form: RegistrationForm) => Promise<ValidationResult> {
  throw new Error('Not implemented: createChain');
}
