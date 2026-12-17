export interface RegistrationForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export type ValidationResult = { ok: true } | { ok: false; field: keyof RegistrationForm; message: string };

// Passes the form to the rest of the chain. A step may pass a changed copy of the form.
export type Next = (form?: RegistrationForm) => Promise<ValidationResult>;

// One step of the chain: stop with a result, or hand the form to the next step.
export type Validator = (form: RegistrationForm, next: Next) => Promise<ValidationResult>;

export interface UsersApi {
  isEmailTaken(email: string): Promise<boolean>;
}
