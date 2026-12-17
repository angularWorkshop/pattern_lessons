export type Listener<T> = (payload: T) => void;
export type Unsubscribe = () => void;

export class TypedEmitter<Events extends Record<string, unknown>> {
  private listeners: { [K in keyof Events]?: Array<Listener<Events[K]>> } = {};

  on<K extends keyof Events>(name: K, listener: Listener<Events[K]>): Unsubscribe {
    const subscription: Listener<Events[K]> = (payload) => listener(payload);
    (this.listeners[name] ??= []).push(subscription);
    return () => {
      this.listeners[name] = (this.listeners[name] ?? []).filter((item) => item !== subscription);
    };
  }

  once<K extends keyof Events>(name: K, listener: Listener<Events[K]>): Unsubscribe {
    const off = this.on(name, (payload) => {
      off();
      listener(payload);
    });
    return off;
  }

  emit<K extends keyof Events>(name: K, payload: Events[K]): void {
    for (const listener of [...(this.listeners[name] ?? [])]) listener(payload);
  }

  listenerCount<K extends keyof Events>(name: K): number {
    return this.listeners[name]?.length ?? 0;
  }
}
