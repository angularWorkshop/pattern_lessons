export type Listener<T> = (payload: T) => void;
export type Unsubscribe = () => void;

// TODO: a typed event emitter. A listener gets the payload of the event it subscribed to;
// on() and once() return a function that removes exactly that subscription.
export class TypedEmitter<Events extends Record<string, unknown>> {
  on<K extends keyof Events>(name: K, listener: Listener<Events[K]>): Unsubscribe {
    throw new Error('Not implemented: TypedEmitter.on');
  }

  once<K extends keyof Events>(name: K, listener: Listener<Events[K]>): Unsubscribe {
    throw new Error('Not implemented: TypedEmitter.once');
  }

  emit<K extends keyof Events>(name: K, payload: Events[K]): void {
    throw new Error('Not implemented: TypedEmitter.emit');
  }

  listenerCount<K extends keyof Events>(name: K): number {
    throw new Error('Not implemented: TypedEmitter.listenerCount');
  }
}
