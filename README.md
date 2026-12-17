# Abstract Factory: component sets for light, dark, and high-contrast themes

The platform login form is drawn from three parts: a button, a text field, and a notice. The light set of these parts is ready. Write the dark and high-contrast sets with the same interface, pick a set by theme name in one place, and build the login form only through the set it gets, so parts of two themes never mix.

## Files

- `src/themes.ts` — `darkTheme`, `highContrastTheme`, `getThemeComponents`: write them
- `src/login-form.ts` — `renderLoginForm`: write it
- `src/light-theme.ts` — the light set, ready (do not change)
- `src/ui.ts` — part and set interfaces, ready (do not change)
- `tests/unit/themes.test.ts`, `tests/unit/login-form.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
