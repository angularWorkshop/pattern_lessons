export class ProgressPercent {
  readonly #value: number;

  private constructor(value: number) {
    this.#value = value;
    Object.freeze(this);
  }

  static of(value: number): ProgressPercent {
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      throw new RangeError(`Progress percent must be a number from 0 to 100, got ${value}`);
    }
    return new ProgressPercent(Math.round(value));
  }

  static fromCounts(done: number, total: number): ProgressPercent {
    if (done < 0 || total < 0) throw new RangeError('Exercise counts cannot be negative');
    if (done > total) throw new RangeError(`Done exercises cannot exceed total: ${done} of ${total}`);
    if (total === 0) return new ProgressPercent(0);
    return new ProgressPercent(Math.floor((done / total) * 100));
  }

  get value(): number {
    return this.#value;
  }

  isComplete(): boolean {
    return this.#value === 100;
  }

  equals(other: ProgressPercent): boolean {
    return this.#value === other.#value;
  }

  toString(): string {
    return `${this.#value}%`;
  }
}
