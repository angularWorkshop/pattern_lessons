import { makeState, sampleExercises, type Transition } from '../transition';

const ready = makeState({ status: 'ready', exercises: sampleExercises, selectedId: 'e1' });
const loading = makeState({ status: 'loading', exercises: sampleExercises, selectedId: 'e3' });

const withExercise = (id: string, changes: object) =>
  sampleExercises.map((e) => (e.id === id ? { ...e, ...changes } : e));

export const transitions: Transition[] = [
  {
    name: 'load/started from an error clears the error',
    state: makeState({ status: 'error', error: 'Timeout' }),
    action: { type: 'load/started' },
    expected: makeState({ status: 'loading', error: null }),
  },
  {
    name: 'load/succeeded keeps a selection that is still in the list',
    state: loading,
    action: { type: 'load/succeeded', exercises: sampleExercises },
    expected: { ...loading, status: 'ready' },
  },
  {
    name: 'load/succeeded selects the first exercise when the old one is gone',
    state: loading,
    action: { type: 'load/succeeded', exercises: sampleExercises.slice(0, 2) },
    expected: { ...loading, status: 'ready', exercises: sampleExercises.slice(0, 2), selectedId: 'e1' },
  },
  {
    name: 'load/succeeded with an empty list selects nothing',
    state: makeState({ status: 'loading' }),
    action: { type: 'load/succeeded', exercises: [] },
    expected: makeState({ status: 'ready' }),
  },
  {
    name: 'load/failed keeps the list and stores the error',
    state: loading,
    action: { type: 'load/failed', error: 'Offline' },
    expected: { ...loading, status: 'error', error: 'Offline' },
  },
  {
    name: 'exercise/selected picks an existing exercise',
    state: ready,
    action: { type: 'exercise/selected', id: 'e2' },
    expected: { ...ready, selectedId: 'e2' },
  },
  {
    name: 'exercise/selected ignores a missing exercise',
    state: ready,
    action: { type: 'exercise/selected', id: 'nope' },
    expected: 'same',
  },
  {
    name: 'exercise/selected is ignored while loading',
    state: loading,
    action: { type: 'exercise/selected', id: 'e1' },
    expected: 'same',
  },
  {
    name: 'exercise/attempted passed marks the exercise done',
    state: ready,
    action: { type: 'exercise/attempted', id: 'e1', passed: true },
    expected: { ...ready, exercises: withExercise('e1', { status: 'done', attempts: 1 }) },
  },
  {
    name: 'exercise/attempted failed moves the exercise to in progress',
    state: ready,
    action: { type: 'exercise/attempted', id: 'e1', passed: false },
    expected: { ...ready, exercises: withExercise('e1', { status: 'in-progress', attempts: 1 }) },
  },
  {
    name: 'exercise/attempted failed keeps a done exercise done',
    state: ready,
    action: { type: 'exercise/attempted', id: 'e3', passed: false },
    expected: { ...ready, exercises: withExercise('e3', { attempts: 2 }) },
  },
  {
    name: 'exercise/attempted is ignored while loading',
    state: loading,
    action: { type: 'exercise/attempted', id: 'e1', passed: true },
    expected: 'same',
  },
  {
    name: 'filter/changed sets a new filter',
    state: ready,
    action: { type: 'filter/changed', filter: 'done' },
    expected: { ...ready, filter: 'done' },
  },
  {
    name: 'filter/changed to the same filter changes nothing',
    state: ready,
    action: { type: 'filter/changed', filter: 'all' },
    expected: 'same',
  },
];
