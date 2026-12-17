export function createSelector<S, A, R>(inputs: [(state: S) => A], combine: (a: A) => R): (state: S) => R;
export function createSelector<S, A, B, R>(
  inputs: [(state: S) => A, (state: S) => B],
  combine: (a: A, b: B) => R,
): (state: S) => R;
export function createSelector<S, A, B, C, R>(
  inputs: [(state: S) => A, (state: S) => B, (state: S) => C],
  combine: (a: A, b: B, c: C) => R,
): (state: S) => R;
// TODO: return a selector that remembers its last result and computes again
// only when one of the inputs gives something new.
export function createSelector<S, R>(
  inputs: Array<(state: S) => unknown>,
  combine: (...args: never[]) => R,
): (state: S) => R {
  void inputs;
  void combine;
  throw new Error('Not implemented: createSelector');
}
