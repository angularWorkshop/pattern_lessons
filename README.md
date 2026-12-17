# Composition root: assemble the enrollment use case and swap adapters in tests

Enrolling a student in a course needs three ports: courses, enrollments and a clock. Real adapters (REST, browser storage, system clock) are ready. Write the use case that depends only on the ports, an in-memory enrollment store for tests, and a composition root: the one place that creates the real adapters and lets tests replace any of them.

## Files

- `src/enroll.ts` — `createEnrollInCourse`: the use case on top of the ports
- `src/testing/in-memory-enrollment-store.ts` — `createInMemoryEnrollmentStore`: an in-memory adapter for tests
- `src/composition-root.ts` — `createApp`: creates the adapters and the use case
- `src/ports.ts`, `src/adapters/*.ts` — ready-made ports and real adapters, do not change
- `tests/unit/*.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
