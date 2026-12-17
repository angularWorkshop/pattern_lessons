# The Flyweight pattern: map markers with shared type data

The map of offline meetups, coworking spaces, and partner schools holds thousands of markers, and today every marker carries its own copy of its type: label, icon, color, and a long description. Write a set of marker types that gives one frozen object per kind, and rework the marker list so that a marker keeps only its own data (id, title, coordinates) and a reference to the shared type. The list must keep doing what it did.

## Files

- `src/marker-types.ts` — `createMarkerTypes`: write it
- `src/marker-list.ts` — `createMarkerList`: rework it so that markers share types
- `src/map-data.ts` — marker kinds, type definitions, input and bounds types, ready (do not change)
- `tests/unit/marker-types.test.ts`, `tests/unit/marker-list.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
