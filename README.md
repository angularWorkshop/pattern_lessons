# Build a composition root where the app's real dependencies are created

The catalog and enrollment services already receive their dependencies, but nobody creates them yet. Write `createApp(config)`: the one place that creates the real HTTP client, clock and logger (or takes replacements from `config.adapters`) and connects them to the services. Also write `readConfig(env)`, which builds the config from environment variables.

## Files

- `src/app.ts` — `createApp`: write it
- `src/config.ts` — `readConfig`: write it (the `AppConfig` type is ready)
- `src/infrastructure.ts` — roles and real adapters, ready (do not change)
- `src/services/catalog.ts`, `src/services/enrollment.ts` — the services, ready (do not change)
- `tests/unit/app.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
