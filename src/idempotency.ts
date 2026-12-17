export type Handler<B, R> = (body: B) => Promise<R>;
export type IdempotentHandler<B, R> = (key: string, body: B) => Promise<R>;

interface Entry<R> {
  body: string;
  result: Promise<R>;
}

export function withIdempotency<B, R>(handler: Handler<B, R>): IdempotentHandler<B, R> {
  const entries = new Map<string, Entry<R>>();

  return (key, body) => {
    const serialized = JSON.stringify(body);
    const known = entries.get(key);
    if (known) {
      if (known.body !== serialized) {
        return Promise.reject(new Error('Idempotency key reused with a different body'));
      }
      return known.result;
    }

    const result = handler(body);
    const entry = { body: serialized, result };
    entries.set(key, entry);
    result.catch(() => {
      if (entries.get(key) === entry) entries.delete(key);
    });
    return result;
  };
}
