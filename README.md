# The Proxy pattern: a heavy service created on the first call

The code checker on the lesson page is heavy: it loads a sandbox and a compiler, and most students open a lesson only to read it. Write a lazy value that loads something once, on the first request, and a virtual proxy with the same `CodeChecker` interface that loads the real checker only when the first check or format is called. The run panel takes the proxy instead of the real checker and does not change.

## Files

- `src/lazy.ts` — `createLazy`: write it
- `src/lazy-checker.ts` — `createLazyChecker`: write it
- `src/code-checker.ts` — checker types, ready (do not change)
- `src/run-panel.ts` — the run panel that uses `CodeChecker`, ready (do not change)
- `tests/unit/lazy.test.ts`, `tests/unit/lazy-checker.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
