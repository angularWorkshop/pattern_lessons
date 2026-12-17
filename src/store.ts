import type { Reducer } from './exercise-list-types';

export interface Store<S, A> {
  getState(): S;
  dispatch(action: A): void;
  subscribe(listener: (state: S) => void): () => void;
}

// TODO: keep the current state, change it only through the reducer and tell subscribers about it.
export function createStore<S, A>(reducer: Reducer<S, A>, initial: S): Store<S, A> {
  void reducer;
  void initial;
  throw new Error('Not implemented: createStore');
}
