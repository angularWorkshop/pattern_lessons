// TODO: a value object for a progress percent.
// Only of() and fromCounts() may create it, they check the value,
// and nobody can change it afterwards. Equal values mean equal percents.
export class ProgressPercent {
  constructor(readonly value: number) {}

  static of(value: number): ProgressPercent {
    throw new Error(`Not implemented: ProgressPercent.of (${value})`);
  }

  static fromCounts(done: number, total: number): ProgressPercent {
    throw new Error(`Not implemented: ProgressPercent.fromCounts (${done} of ${total})`);
  }

  isComplete(): boolean {
    throw new Error('Not implemented: isComplete');
  }

  equals(other: ProgressPercent): boolean {
    throw new Error(`Not implemented: equals (${other.value})`);
  }

  toString(): string {
    throw new Error('Not implemented: toString');
  }
}
