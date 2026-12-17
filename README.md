# The Facade pattern: hide analytics and error tracking from the quiz

The quiz module calls two third-party services by itself: an analytics client and an error tracker. Every call repeats their rules (snake_case event names, `platform: 'web'`, tags, breadcrumbs), and a test of the quiz has to fake both vendors. Write a `QuizTelemetry` facade with three methods over both services, and rewrite the quiz so it reports only through that facade. A broken vendor must never break the quiz.

## Files

- `src/quiz-telemetry.ts` — `createQuizTelemetry`: write it
- `src/quiz.ts` — `createQuizFlow`: write it; the old `startQuiz` and `submitQuiz` go away
- `src/quiz-types.ts` — quiz types, the `QuizTelemetry` and `QuizFlow` interfaces, ready (do not change)
- `src/vendors.ts` — the analytics and error tracker clients, ready (do not change)
- `tests/unit/quiz-telemetry.test.ts`, `tests/unit/quiz.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
