import { CircuitOpenError } from './errors';

export type CircuitState = 'closed' | 'open' | 'half-open';

export interface BreakerOptions {
  // How many failures in a row open the circuit.
  failureThreshold: number;
  // How long the circuit stays open before one trial call is let through.
  resetTimeoutMs: number;
  // Which errors count as a failure of the service. All of them by default.
  isFailure?: (error: unknown) => boolean;
}

export class CircuitBreaker {
  private failures = 0;
  private openedAt: number | null = null;
  private trialRunning = false;

  constructor(private readonly options: BreakerOptions) {}

  get state(): CircuitState {
    if (this.openedAt === null) return 'closed';
    return Date.now() - this.openedAt >= this.options.resetTimeoutMs ? 'half-open' : 'open';
  }

  async call<T>(task: () => Promise<T>): Promise<T> {
    const state = this.state;
    if (state === 'open' || (state === 'half-open' && this.trialRunning)) throw new CircuitOpenError();
    if (state === 'half-open') this.trialRunning = true;

    try {
      const result = await task();
      this.close();
      return result;
    } catch (error) {
      const isFailure = this.options.isFailure ?? (() => true);
      if (!isFailure(error)) {
        this.close();
      } else {
        this.failures += 1;
        if (state === 'half-open' || this.failures >= this.options.failureThreshold) this.open();
      }
      throw error;
    } finally {
      if (state === 'half-open') this.trialRunning = false;
    }
  }

  private close(): void {
    this.failures = 0;
    this.openedAt = null;
  }

  private open(): void {
    this.failures = 0;
    this.openedAt = Date.now();
  }
}
