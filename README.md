# Prototype: test user presets with safe copying

Platform tests need ready-made users: a student, a mentor, an admin, a premium student. Each preset is a prototype object. A test asks for a user by preset name, gets a full copy with its own id and email, changes what it needs, and nothing leaks into the preset or into the next test. Write the deep copy and the set of presets.

## Files

- `src/copy.ts` — `deepCopy(value)`: write it
- `src/user-presets.ts` — `createUserPresets()`: `register`, `extend`, `create`, `names`; write it
- `src/test-user.ts` — `TestUser`, `UserPrototype`, `UserOverrides`, `UserPresets`, ready (do not change)
- `src/presets.ts` — the platform presets built with your code, ready (do not change)
- `tests/unit/copy.test.ts`, `tests/unit/user-presets.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
