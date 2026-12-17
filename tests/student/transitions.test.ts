import { describe, it } from 'vitest';
import { exerciseListReducer } from '../../src/exercise-list-reducer';
import { checkTransition } from '../transition';
import { transitions } from './transitions';

// Runs every row of your table from transitions.ts against the real reducer.
describe('your transition table on the real reducer', () => {
  if (transitions.length === 0) it.todo('add rows to tests/student/transitions.ts');
  it.each(transitions)('$name', (row) => checkTransition(exerciseListReducer, row));
});
