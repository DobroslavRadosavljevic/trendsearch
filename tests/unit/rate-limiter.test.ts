import { describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";

import { RateLimiter } from "../../src/core/resilience/rate-limiter";

describe("RateLimiter", () => {
  it.live("limits concurrent tasks", () =>
    Effect.gen(function* testEffect() {
      const limiter = new RateLimiter({ maxConcurrent: 1, minDelayMs: 0 });
      const order: number[] = [];

      yield* Effect.all(
        [
          limiter.scheduleEffect(
            Effect.gen(function* firstTask() {
              order.push(1);
              yield* Effect.sleep(10);
              order.push(2);
            })
          ),
          limiter.scheduleEffect(
            Effect.sync(() => {
              order.push(3);
            })
          ),
        ],
        { concurrency: "unbounded" }
      );

      expect(order).toEqual([1, 2, 3]);
    })
  );

  it.live("applies minimum delay between task starts", () =>
    Effect.gen(function* testEffect() {
      const minDelayMs = 30;
      const limiter = new RateLimiter({ maxConcurrent: 3, minDelayMs });
      const starts: number[] = [];
      const t0 = Date.now();

      yield* Effect.all(
        [
          limiter.scheduleEffect(
            Effect.sync(() => {
              starts.push(Date.now() - t0);
            })
          ),
          limiter.scheduleEffect(
            Effect.sync(() => {
              starts.push(Date.now() - t0);
            })
          ),
          limiter.scheduleEffect(
            Effect.sync(() => {
              starts.push(Date.now() - t0);
            })
          ),
        ],
        { concurrency: "unbounded" }
      );

      expect(starts.length).toBe(3);
      const [firstStart, secondStart, thirdStart] = starts as [
        number,
        number,
        number,
      ];

      expect(secondStart).toBeGreaterThanOrEqual(firstStart + 20);
      expect(thirdStart).toBeGreaterThanOrEqual(secondStart + 20);
    })
  );
});
