# Rename parts of a module so its roles read without comments

The certificate module works, but its functions are called `proc`, `chk`, `fmt` and `run`, and comments explain what they do. Rename them by role (`parseEnrollment`, `canIssueCertificate`, `formatCertificateLine`, `buildCertificateList`) and delete the comments; the behavior stays the same. Then write your own checks that pin down what the module does: they must pass on the real module and catch each broken version prepared in the tests.

## Files

- `src/certificates.ts` — the module to rename
- `tests/student/certificates.cases.ts` — your checks, write them
- `src/enrollment.ts` — the `Enrollment` and `CertificateRules` types, ready (do not change)
- `tests/student/certificates.test.ts` — runs your checks on the real module (do not change)
- `tests/unit/*.test.ts` — behavior checks and the checks of your checks (read them, do not change)
- `tests/unit/mutants/certificates.ts` — broken versions your checks must catch (do not change)
- `tests/types/certificates.types.ts` — type checks for `tsc`: the old names must be gone (do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. Until the functions are renamed, the terminal shows a red `TYPE ERRORS` block: that is part of the task. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
