# The Chain of Responsibility pattern: handling API errors

The course API client sends requests and turns answers into results. Errors go through a chain of handlers: 401 refreshes the session and repeats the request once, 429 waits and repeats up to three attempts, 404 becomes an empty result, 5xx is reported and passed on. An error nobody handles gets a fallback result. Write the client with the chain, the handlers and the course API that puts them together.

## Files

- `src/api-client.ts` — `createApiClient`: write it
- `src/handlers.ts` — `refreshOn401`, `retryOn429`, `notFoundAsEmpty`, `reportServerErrors`, `createCourseApi`: write them
- `src/http.ts` — request, response, result and handler types, ready (do not change)
- `tests/unit/api-client.test.ts`, `tests/unit/handlers.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
