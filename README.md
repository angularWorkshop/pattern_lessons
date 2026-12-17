# The Chain of Responsibility pattern: validating a registration form

The sign-up form of the platform is checked in steps: required fields, email normalization, email format, password strength, password confirmation, and finally a server request that the email is free. Write a chain that runs such steps in order, stops at the first failure and lets a step pass a changed copy of the form on, then write the steps and put them together.

## Files

- `src/chain.ts` — `createChain`: write it
- `src/validators.ts` — the steps and `createRegistrationValidator`: write them
- `src/registration.ts` — `RegistrationForm`, `ValidationResult`, `Validator`, `Next`, `UsersApi`, ready (do not change)
- `tests/unit/chain.test.ts`, `tests/unit/validators.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
