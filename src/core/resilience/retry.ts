import { Effect } from "effect";

import { isRateLimitError } from "../../errors";

/** Result of classifying a failed attempt for retry handling. */
export interface RetryDecision {
  /** Whether the failed attempt should be retried. */
  retryable: boolean;
  /** Optional diagnostic label for observability/tests. */
  reason?: string;
}

/** Fully resolved retry policy used by the transport. */
export interface RetryPolicy {
  /** Maximum retries after the first attempt. */
  maxRetries: number;
  /** Initial exponential backoff delay in milliseconds. */
  baseDelayMs: number;
  /** Maximum backoff delay in milliseconds. */
  maxDelayMs: number;
}

const delayForAttempt = (args: {
  attempt: number;
  baseDelayMs: number;
  maxDelayMs: number;
}): number => {
  const exponential = args.baseDelayMs * 2 ** Math.max(0, args.attempt - 1);
  const jitter = exponential * (0.5 + Math.random());
  return Math.min(args.maxDelayMs, Math.max(0, Math.round(jitter)));
};

const retryAfterDelay = (error: unknown): number | undefined => {
  if (!isRateLimitError(error)) {
    return undefined;
  }

  if (!error.retryAfterMs || error.retryAfterMs <= 0) {
    return undefined;
  }

  return Math.min(120_000, Math.max(0, error.retryAfterMs));
};

/** Runs an Effect task with retry/backoff scheduling. */
export const runWithRetryEffect = <T, E>(args: {
  task: Effect.Effect<T, E>;
  policy: RetryPolicy;
  shouldRetry: (error: E) => RetryDecision;
}): Effect.Effect<T, E> =>
  Effect.gen(function* runWithRetryEffect() {
    const maxRetries = Math.max(0, args.policy.maxRetries);
    const baseDelayMs = Math.max(0, args.policy.baseDelayMs);
    const maxDelayMs = Math.max(baseDelayMs, args.policy.maxDelayMs);

    let attempt = 0;

    while (true) {
      const result = yield* Effect.match(args.task, {
        onFailure: (error) => ({ _tag: "Failure" as const, error }),
        onSuccess: (value) => ({ _tag: "Success" as const, value }),
      });

      if (result._tag === "Success") {
        return result.value;
      }

      const decision = args.shouldRetry(result.error);
      if (!decision.retryable || attempt >= maxRetries) {
        return yield* Effect.fail(result.error);
      }

      attempt += 1;

      const retryAfterMs = retryAfterDelay(result.error);
      const backoffMs = delayForAttempt({
        attempt,
        baseDelayMs,
        maxDelayMs,
      });
      yield* Effect.sleep(Math.max(retryAfterMs ?? 0, backoffMs));
    }
  });

/**
 * Runs a Promise task with Effect-powered retry/backoff.
 *
 * The public helper stays Promise-based for the client transport while the
 * scheduling, sleeping, and retry decisions are handled through Effect.
 */
export const runWithRetry = <T>(args: {
  task: () => Promise<T>;
  policy: RetryPolicy;
  shouldRetry: (error: unknown) => RetryDecision;
}): Promise<T> =>
  Effect.runPromise(
    runWithRetryEffect({
      task: Effect.tryPromise({
        try: args.task,
        catch: (error) => error,
      }),
      policy: args.policy,
      shouldRetry: args.shouldRetry,
    })
  );
