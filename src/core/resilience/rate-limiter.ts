import { Deferred, Effect, Semaphore } from "effect";

/**
 * Effect-backed concurrency and pacing limiter.
 *
 * A single instance is shared by every endpoint method on a client, preventing
 * bursts that commonly trigger Google Trends throttling.
 */
export class RateLimiter {
  private readonly minDelayMs: number;
  private readonly semaphore: Semaphore.Semaphore;
  private nextStartMs = 0;
  private pacing: Deferred.Deferred<null> | undefined;

  constructor(args: { maxConcurrent: number; minDelayMs: number }) {
    this.minDelayMs = Math.max(0, args.minDelayMs);
    this.semaphore = Semaphore.makeUnsafe(Math.max(1, args.maxConcurrent));
  }

  private reserveStartEffect(): Effect.Effect<void, unknown> {
    const previous = this.pacing;
    const reservation = Deferred.makeUnsafe<null>();

    this.pacing = reservation;

    return Effect.gen(
      function* reserveStartEffect(this: RateLimiter) {
        if (previous) {
          yield* Deferred.await(previous);
        }

        if (this.minDelayMs <= 0) {
          return;
        }

        const waitMs = yield* Effect.sync(() => {
          const now = Date.now();
          const delay = Math.max(0, this.nextStartMs - now);
          this.nextStartMs = Math.max(now, this.nextStartMs) + this.minDelayMs;
          return delay;
        });

        if (waitMs > 0) {
          yield* Effect.sleep(waitMs);
        }
      }.bind(this),
    ).pipe(
      Effect.ensuring(
        Effect.gen(
          function* releaseReservation(this: RateLimiter) {
            yield* Deferred.succeed(reservation, null);
            if (this.pacing === reservation) {
              this.pacing = undefined;
            }
          }.bind(this),
        ),
      ),
    );
  }

  /** Schedules an Effect after acquiring a concurrency permit and pacing slot. */
  scheduleEffect<T, E>(task: Effect.Effect<T, E>): Effect.Effect<T, E | unknown> {
    return this.semaphore.withPermit(Effect.flatMap(this.reserveStartEffect(), () => task));
  }

  /** Schedules a task after acquiring a concurrency permit and pacing slot. */
  schedule<T>(task: () => Promise<T>): Promise<T> {
    return Effect.runPromise(
      this.scheduleEffect(
        Effect.tryPromise({
          catch: (error) => error,
          try: task,
        }),
      ),
    );
  }
}
