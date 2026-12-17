export type Listener<T> = (payload: T) => void;
export type Unsubscribe = () => void;

interface Subscription<T> {
  listener: Listener<T>;
}

// The event source of the progress module. Ready: do not change.
export class TypedEmitter<Events extends Record<string, unknown>> {
  private subscriptions: { [K in keyof Events]?: Array<Subscription<Events[K]>> } = {};

  on<K extends keyof Events>(name: K, listener: Listener<Events[K]>): Unsubscribe {
    const subscription = { listener };
    (this.subscriptions[name] ??= []).push(subscription);
    return () => {
      this.subscriptions[name] = (this.subscriptions[name] ?? []).filter((item) => item !== subscription);
    };
  }

  // Removes the first subscription of exactly this function object.
  off<K extends keyof Events>(name: K, listener: Listener<Events[K]>): void {
    const list = this.subscriptions[name] ?? [];
    const index = list.findIndex((item) => item.listener === listener);
    if (index !== -1) this.subscriptions[name] = list.filter((_, i) => i !== index);
  }

  emit<K extends keyof Events>(name: K, payload: Events[K]): void {
    for (const { listener } of [...(this.subscriptions[name] ?? [])]) listener(payload);
  }

  listenerCount<K extends keyof Events>(name: K): number {
    return this.subscriptions[name]?.length ?? 0;
  }
}
