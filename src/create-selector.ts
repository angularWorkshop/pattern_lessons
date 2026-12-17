export function createSelector<S, A, R>(inputs: [(state: S) => A], combine: (a: A) => R): (state: S) => R;
export function createSelector<S, A, B, R>(
  inputs: [(state: S) => A, (state: S) => B],
  combine: (a: A, b: B) => R,
): (state: S) => R;
export function createSelector<S, A, B, C, R>(
  inputs: [(state: S) => A, (state: S) => B, (state: S) => C],
  combine: (a: A, b: B, c: C) => R,
): (state: S) => R;
export function createSelector<S, R>(
  inputs: Array<(state: S) => unknown>,
  combine: (...args: never[]) => R,
): (state: S) => R {
  let lastArgs: unknown[] | undefined;
  let lastResult: R;

  return (state) => {
    const args = inputs.map((input) => input(state));
    if (lastArgs && args.every((arg, i) => arg === lastArgs?.[i])) return lastResult;
    lastArgs = args;
    lastResult = combine(...(args as never[]));
    return lastResult;
  };
}
