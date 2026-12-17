# A simple circuit breaker for the analytics service

The analytics service sometimes goes down for minutes, and every page keeps sending events into it, waiting for errors. Write a `CircuitBreaker` that stops calling a service after several failures in a row, waits, and then lets one trial call through, and an analytics client that sends events through it and never breaks the page.

## Files

- `src/circuit-breaker.ts` — `CircuitBreaker`: write it (`CircuitState` and `BreakerOptions` are ready)
- `src/analytics.ts` — `ANALYTICS_BREAKER` and `createAnalytics`: write them (the types are ready)
- `src/errors.ts` — `HttpError` and `CircuitOpenError`, ready (do not change)
- `src/transport.ts` — `AnalyticsEvent` and `SendEvent`, ready (do not change)
- `tests/unit/circuit-breaker.test.ts`, `tests/unit/analytics.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
