# Learning dashboard state: reducer, actions, selectors and view models

The learning dashboard shows a student's courses with progress, filter tabs and a summary line. The state types and a tiny store are ready. Write the state layer around them: action creators, a pure reducer over normalized state, memoized selectors and a view model that turns state into ready-to-render data.

## Files

- `src/actions.ts` — action creators
- `src/reducer.ts` — `initialState` and `dashboardReducer`
- `src/selectors.ts` — `selectCourse`, `selectVisibleCourses`, `selectTotals`
- `src/view-model.ts` — `toCourseCard` and `toDashboardView`
- `src/types.ts`, `src/store.ts` — ready-made types and store, do not change
- `tests/unit/*.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
