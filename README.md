# The Memento pattern: restore a form draft after canceled changes

A profile form on the learning platform. Give the form snapshots as plain data, then write a keeper for them: "Cancel" returns the form to where editing started, autosave puts a draft into storage, after a reload the draft comes back, and a draft that is too old, broken or of another version is thrown away.

## Files

- `src/profile-form.ts` — `snapshot` and `restore` of `ProfileForm`: write them (the edit methods are ready)
- `src/draft-keeper.ts` — `createDraftKeeper`: write it
- `src/profile.ts` — form types, `FormMemento`, constants and an in-memory `MemoryStorage`, ready (do not change)
- `tests/unit/profile-form.test.ts`, `tests/unit/draft-keeper.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
