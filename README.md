# The Strategy pattern: add a scoring strategy without changing the old ones

The course check scores each question by the strategy named in it: `exact` gives points only for exactly the correct options, `partial` gives a share for each correct option. Teachers want a third rule, `penalty`, where wrong options take points away. Write it as a new strategy and register it, without editing the old strategies or the grader.

## Files

- `src/strategies/penalty.ts` — `penalty`: write it
- `src/scoring.ts` — `scoringStrategies`: register the new strategy
- `src/strategies/exact.ts`, `src/strategies/partial.ts` — the old strategies, ready (do not change)
- `src/grader.ts` — `gradeExam`, ready (do not change)
- `src/exam.ts` — question, answer, strategy and result types, ready (do not change)
- `tests/unit/penalty.test.ts`, `tests/unit/scoring.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
