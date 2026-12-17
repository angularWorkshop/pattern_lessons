# A course card view model from the domain model

The catalog card shows a course: level, price, total duration, number of lessons, tags, progress and the button text. Today these conditions would live in the template. Write the formatting functions and a factory that turns the domain `Course` and the student progress into a `CourseCardViewModel`: plain data the ready template only places on the card.

## Files

- `src/format.ts` — `formatPrice` and `formatDuration`: write them
- `src/course-card-view-model.ts` — `toCourseCardViewModel`: write it
- `src/course.ts` — domain types and `CourseCardViewModel`, ready (do not change)
- `src/course-card-template.ts` — `renderCourseCard`, the card template, ready (do not change)
- `tests/unit/format.test.ts`, `tests/unit/course-card-view-model.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
