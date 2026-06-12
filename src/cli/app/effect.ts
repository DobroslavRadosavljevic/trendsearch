import { Effect } from "effect";

/** Adapts a Promise-based handler to Effect CLI's handler contract. */
export const promiseHandler = (handler: () => Promise<void>): Effect.Effect<void, unknown> =>
  Effect.tryPromise({
    catch: (error) => error,
    try: handler,
  });
