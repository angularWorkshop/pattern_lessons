export interface Specification<T> {
  isSatisfiedBy(candidate: T): boolean;
  whyNot(candidate: T): string[];
}

export type Decision = { allowed: true } | { allowed: false; reasons: string[] };

// TODO: one rule with a reason for a refusal; the reason may depend on the candidate.
export function spec<T>(test: (candidate: T) => boolean, reason: string | ((candidate: T) => string)): Specification<T> {
  throw new Error(`Not implemented: spec (${typeof test}, ${typeof reason})`);
}

// TODO: combine rules. A combined rule is a Specification too and explains itself.
export function and<T>(...specs: Specification<T>[]): Specification<T> {
  throw new Error(`Not implemented: and (${specs.length})`);
}

export function or<T>(...specs: Specification<T>[]): Specification<T> {
  throw new Error(`Not implemented: or (${specs.length})`);
}

export function not<T>(inner: Specification<T>, reason: string): Specification<T> {
  throw new Error(`Not implemented: not (${typeof inner}, ${reason})`);
}

export function decide<T>(rule: Specification<T>, candidate: T): Decision {
  throw new Error(`Not implemented: decide (${typeof rule}, ${typeof candidate})`);
}
