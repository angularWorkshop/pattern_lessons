# The Proxy pattern: access control for premium reports

The course progress report generator is expensive and must only run for users whose plan includes reports. Write the access rules as a pure function and a proxy that has the same `ReportGenerator` interface: it checks the current user on every call, writes each attempt to an audit log, and only then lets the call through to the real generator. The download button takes the proxy instead of the real generator and does not change.

## Files

- `src/access-policy.ts` — `checkReportAccess`: write it
- `src/access-proxy.ts` — `createReportAccessProxy`: write it
- `src/report.ts` — report, user, decision and audit types, `AccessDeniedError`, ready (do not change)
- `src/report-button.ts` — the download button that uses `ReportGenerator`, ready (do not change)
- `tests/unit/access-policy.test.ts`, `tests/unit/access-proxy.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
