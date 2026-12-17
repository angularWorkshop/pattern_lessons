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

// TODO: stop calling a service that keeps failing, and after a pause
// let one call through to find out whether it is back.
export class CircuitBreaker {
  constructor(private readonly options: BreakerOptions) {}

  get state(): CircuitState {
    throw new Error('Not implemented: CircuitBreaker.state');
  }

  async call<T>(task: () => Promise<T>): Promise<T> {
    throw new Error('Not implemented: CircuitBreaker.call');
  }
}
