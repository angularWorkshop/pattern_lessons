import type { RegistrationForm, ValidationResult, Validator } from './registration.js';

export function createChain(validators: Validator[]): (form: RegistrationForm) => Promise<ValidationResult> {
  const run = async (index: number, form: RegistrationForm): Promise<ValidationResult> => {
    const validator = validators[index];
    if (!validator) return { ok: true };
    let called = false;
    return validator(form, (nextForm = form) => {
      if (called) throw new Error('next() called more than once');
      called = true;
      return run(index + 1, nextForm);
    });
  };
  return (form) => run(0, form);
}
