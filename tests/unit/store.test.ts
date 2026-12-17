import { describe, expect, it, vi } from 'vitest';
import { exerciseListReducer, initialState } from '../../src/exercise-list-reducer';
import { createStore } from '../../src/store';

describe('createStore', () => {
  it('runs the reducer on dispatch and notifies subscribers only when the state object changes', () => {
    const store = createStore(exerciseListReducer, initialState);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    store.dispatch({ type: 'load/started' });
    store.dispatch({ type: 'exercise/selected', id: 'missing' });
    expect(store.getState().status).toBe('loading');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith(store.getState());

    unsubscribe();
    store.dispatch({ type: 'load/failed', error: 'Offline' });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.getState().error).toBe('Offline');
  });

  it('works with any reducer and keeps two stores apart', () => {
    const counter = (count: number, action: 'inc' | 'reset') => (action === 'inc' ? count + 1 : 0);
    const first = createStore(counter, 0);
    const second = createStore(counter, 10);

    first.dispatch('inc');
    first.dispatch('inc');
    second.dispatch('reset');

    expect([first.getState(), second.getState()]).toEqual([2, 0]);
  });
});
