# Move the course completion rule from a component into an application use case

The exercise panel decides by itself whether a score passes, records the exercise, checks whether the course is finished and issues the certificate. Move the rules into the domain, the scenario into an application use case, and leave the panel with one job: call the use case and show a message.

## Files

- `src/domain/course-progress.ts` — `isPassed`, `recordCompletion`, `isCourseComplete`
- `src/application/complete-exercise.ts` — `createCompleteExercise`: the use case
- `src/ui/exercise-panel.ts` — `createExercisePanel`: the thin panel; `createLegacyExercisePanel` is the old version to take apart
- `src/application/ports.ts` — ready-made ports and result types, do not change
- `tests/unit/*.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
