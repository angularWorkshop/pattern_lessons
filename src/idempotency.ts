export type Handler<B, R> = (body: B) => Promise<R>;
export type IdempotentHandler<B, R> = (key: string, body: B) => Promise<R>;

// TODO: wrap the handler so that a request repeated with the same key
// gets the answer of the first one instead of being handled twice.
export function withIdempotency<B, R>(handler: Handler<B, R>): IdempotentHandler<B, R> {
  void handler;
  throw new Error('Not implemented: withIdempotency');
}
