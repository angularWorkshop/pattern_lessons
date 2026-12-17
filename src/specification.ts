export interface Specification<T> {
  isSatisfiedBy(candidate: T): boolean;
  whyNot(candidate: T): string[];
}

export type Decision = { allowed: true } | { allowed: false; reasons: string[] };

export function spec<T>(test: (candidate: T) => boolean, reason: string | ((candidate: T) => string)): Specification<T> {
  return {
    isSatisfiedBy: test,
    whyNot: (candidate) => (test(candidate) ? [] : [typeof reason === 'string' ? reason : reason(candidate)]),
  };
}

export function and<T>(...specs: Specification<T>[]): Specification<T> {
  return {
    isSatisfiedBy: (candidate) => specs.every((s) => s.isSatisfiedBy(candidate)),
    whyNot: (candidate) => specs.flatMap((s) => s.whyNot(candidate)),
  };
}

export function or<T>(...specs: Specification<T>[]): Specification<T> {
  return {
    isSatisfiedBy: (candidate) => specs.some((s) => s.isSatisfiedBy(candidate)),
    whyNot: (candidate) => (specs.some((s) => s.isSatisfiedBy(candidate)) ? [] : specs.flatMap((s) => s.whyNot(candidate))),
  };
}

export function not<T>(inner: Specification<T>, reason: string): Specification<T> {
  return {
    isSatisfiedBy: (candidate) => !inner.isSatisfiedBy(candidate),
    whyNot: (candidate) => (inner.isSatisfiedBy(candidate) ? [reason] : []),
  };
}

export function decide<T>(rule: Specification<T>, candidate: T): Decision {
  const reasons = rule.whyNot(candidate);
  return reasons.length === 0 ? { allowed: true } : { allowed: false, reasons };
}
