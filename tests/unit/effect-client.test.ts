import { describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";

import { createClient as createPromiseClient } from "../../src";
import { createClient, TrendSearch, TrendSearchLive } from "../../src/effect";
import { isTransportError, TransportError } from "../../src/errors";
import { fixtureJson } from "../helpers";

const createMockFetch = (
  handler: (input: string | URL | Request, init?: RequestInit) => Promise<Response>,
): typeof globalThis.fetch =>
  Object.assign(handler, {
    preconnect: () => false,
  });

describe("effect client", () => {
  it("mirrors the Promise client endpoint keys", () => {
    const promiseClient = createPromiseClient({
      fetch: createMockFetch(() => Promise.resolve(Response.json({}))),
    });
    const effectClient = createClient({
      fetch: createMockFetch(() => Promise.resolve(Response.json({}))),
    });

    expect(Object.keys(effectClient).toSorted()).toEqual(Object.keys(promiseClient).toSorted());
    expect(Object.keys(effectClient.experimental).toSorted()).toEqual(
      Object.keys(promiseClient.experimental).toSorted(),
    );
  });

  it.live("returns lazy Effect endpoint results", () =>
    Effect.gen(function* testEffect() {
      const autocomplete = yield* Effect.promise(() => fixtureJson("autocomplete", "ok.json"));
      let calls = 0;
      const client = createClient({
        fetch: createMockFetch(() => {
          calls += 1;
          return Promise.resolve(
            Response.json(autocomplete, {
              headers: { "content-type": "application/json" },
            }),
          );
        }),
        rateLimit: { maxConcurrent: 1, minDelayMs: 0 },
        retries: { maxRetries: 0 },
      });

      const effect = client.autocomplete({ keyword: "typescript" });
      expect(calls).toBe(0);

      const result = yield* effect;

      expect(calls).toBe(1);
      expect(result.data.topics[0]?.title).toBe("TypeScript");
    }),
  );

  it.live("maps local callback failures into tagged transport errors", () =>
    Effect.gen(function* testEffect() {
      const client = createClient({
        cookieStore: {
          getCookieHeader() {
            return Promise.resolve(undefined as string | undefined);
          },
          setCookieHeaders() {
            return Promise.reject(new Error("boom"));
          },
        },
        fetch: createMockFetch(() =>
          Promise.resolve(
            Response.json(
              { default: { topics: [] } },
              {
                headers: { "set-cookie": "sid=test" },
              },
            ),
          ),
        ),
        rateLimit: { maxConcurrent: 1, minDelayMs: 0 },
        retries: { maxRetries: 0 },
      });

      const error = yield* Effect.flip(client.autocomplete({ keyword: "typescript" }));

      expect(error).toBeInstanceOf(TransportError);
      expect(isTransportError(error)).toBe(true);
      expect(error._tag).toBe("TransportError");
      expect(error.cause).toBeInstanceOf(Error);
    }),
  );

  it.live("supports catchTag and layer-based service access", () =>
    Effect.gen(function* testEffect() {
      const client = yield* TrendSearch;
      const fallback = yield* client
        .autocomplete({ keyword: "typescript" })
        .pipe(Effect.catchTag("TransportError", () => Effect.succeed({ data: { topics: [] } })));

      expect(fallback.data.topics).toEqual([]);
    }).pipe(
      Effect.provide(
        TrendSearch.layer({
          fetch: createMockFetch(() => Promise.reject(new Error("network unavailable"))),
          rateLimit: { maxConcurrent: 1, minDelayMs: 0 },
          retries: { maxRetries: 0 },
        }),
      ),
    ),
  );

  it.live("keeps TrendSearchLive as a layer alias", () =>
    Effect.gen(function* testEffect() {
      const client = yield* TrendSearch;
      const result = yield* client.autocomplete({ keyword: "typescript" });
      expect(result.data.topics).toEqual([]);
    }).pipe(
      Effect.provide(
        TrendSearchLive({
          fetch: createMockFetch(() => Promise.resolve(Response.json({ default: { topics: [] } }))),
          rateLimit: { maxConcurrent: 1, minDelayMs: 0 },
          retries: { maxRetries: 0 },
        }),
      ),
    ),
  );
});
