import { describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";

import { runWithRetryEffect } from "../../src/core/resilience/retry";
import { RateLimitError } from "../../src/errors";

describe("runWithRetry", () => {
  it.live("retries a retryable failure and eventually resolves", () =>
    Effect.gen(function* testEffect() {
      let calls = 0;
      const result = yield* runWithRetryEffect({
        policy: {
          baseDelayMs: 1,
          maxDelayMs: 4,
          maxRetries: 3,
        },
        shouldRetry: () => ({ retryable: true }),
        task: Effect.try({
          catch: (error) => error,
          try: () => {
            calls += 1;
            if (calls === 1) {
              throw new Error("retry me");
            }
            return "ok";
          },
        }),
      });

      expect(result).toBe("ok");
      expect(calls).toBe(2);
    }),
  );

  it.live("does not retry non-retryable errors", () =>
    Effect.gen(function* testEffect() {
      let calls = 0;
      const error = yield* Effect.flip(
        runWithRetryEffect({
          policy: {
            baseDelayMs: 1,
            maxDelayMs: 4,
            maxRetries: 3,
          },
          shouldRetry: () => ({ retryable: false }),
          task: Effect.try({
            catch: (cause) => cause,
            try: () => {
              calls += 1;
              throw new Error("stop");
            },
          }),
        }),
      );

      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).toBe("stop");
      expect(calls).toBe(1);
    }),
  );

  it.live("surfaces the original error when retries are exhausted", () =>
    Effect.gen(function* testEffect() {
      const terminal = new Error("still failing");
      let calls = 0;
      const error = yield* Effect.flip(
        runWithRetryEffect({
          policy: {
            baseDelayMs: 1,
            maxDelayMs: 4,
            maxRetries: 2,
          },
          shouldRetry: () => ({ retryable: true }),
          task: Effect.try({
            catch: (cause) => cause,
            try: () => {
              calls += 1;
              throw terminal;
            },
          }),
        }),
      );

      expect(error).toBe(terminal);
      expect(calls).toBe(3);
    }),
  );

  it.live("uses Retry-After when it is larger than exponential backoff", () =>
    Effect.gen(function* testEffect() {
      let calls = 0;
      const result = yield* runWithRetryEffect({
        policy: {
          baseDelayMs: 1,
          maxDelayMs: 1,
          maxRetries: 1,
        },
        shouldRetry: () => ({ retryable: true }),
        task: Effect.try({
          catch: (error) => error,
          try: () => {
            calls += 1;
            if (calls === 1) {
              throw new RateLimitError({
                message: "slow down",
                retryAfterMs: 5,
                status: 429,
                url: "https://example.com",
              });
            }
            return "ok";
          },
        }),
      });

      expect(result).toBe("ok");
      expect(calls).toBe(2);
    }),
  );
});
