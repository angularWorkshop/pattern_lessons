# Sort a feature into layers and remove the wrong imports

The certificate feature works, but its code ignores layers: a business rule sits in a shared `utils.ts`, the use case reaches into infrastructure for the clock, and the UI talks to the HTTP adapter itself. Move the code into `domain`, `application`, `infrastructure` and `ui` and fix the imports so that dependencies point inward. Behavior must not change.

## Files

- `src/domain/certificate.ts`, `src/application/*.ts`, `src/ui/certificate-view.ts`, `src/main.ts` — move code and fix imports here
- `src/utils.ts` — split it between the layers and delete it
- `src/infrastructure/*.ts` — ready-made adapters, do not change
- `tests/unit/layers.test.ts` — the dependency rule, read from the imports in `src/**`
- `tests/unit/certificates.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
