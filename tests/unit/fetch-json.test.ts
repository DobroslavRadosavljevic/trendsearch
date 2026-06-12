import { describe, expect, it } from "@effect/vitest";

import { MemoryCookieStore } from "../../src/core/http/cookies";
import { fetchGoogleJson } from "../../src/core/http/transport";
import { RateLimiter } from "../../src/core/resilience/rate-limiter";
import { RateLimitError, TransportError } from "../../src/errors";

describe("fetchGoogleJson", () => {
  it("retries on 429 and succeeds", async () => {
    let calls = 0;
    const responses = [
      new Response("Too many requests", { status: 429 }),
      new Response(')]}\'\n{"ok":true}', { status: 200 }),
    ];

    const runtime = {
      baseUrl: "https://trends.google.com",
      cookieStore: undefined,
      fetchFn: () => {
        calls += 1;
        return Promise.resolve(responses[calls - 1] as Response);
      },
      proxyHook: undefined,
      rateLimiter: new RateLimiter({ maxConcurrent: 1, minDelayMs: 0 }),
      retryConfig: {
        baseDelayMs: 1,
        maxDelayMs: 2,
        maxRetries: 2,
      },
      timeoutMs: 1000,
      userAgent: undefined,
    } as const;

    const data = await fetchGoogleJson({
      request: {
        endpoint: "test",
        path: "/trends/api/example",
        stripGooglePrefix: true,
      },
      runtime,
    });

    expect(data).toEqual({ ok: true });
    expect(calls).toBe(2);
  });

  it("throws after retry exhaustion", async () => {
    const runtime = {
      baseUrl: "https://trends.google.com",
      cookieStore: undefined,
      fetchFn: () => Promise.resolve(new Response("Too many requests", { status: 429 })),
      proxyHook: undefined,
      rateLimiter: new RateLimiter({ maxConcurrent: 1, minDelayMs: 0 }),
      retryConfig: {
        baseDelayMs: 1,
        maxDelayMs: 1,
        maxRetries: 1,
      },
      timeoutMs: 1000,
      userAgent: undefined,
    } as const;

    await expect(
      fetchGoogleJson({
        request: {
          endpoint: "test",
          path: "/trends/api/example",
          stripGooglePrefix: true,
        },
        runtime,
      }),
    ).rejects.toBeInstanceOf(RateLimitError);
  });

  it("does not retry client errors", async () => {
    let calls = 0;

    const runtime = {
      baseUrl: "https://trends.google.com",
      cookieStore: undefined,
      fetchFn: () => {
        calls += 1;
        return Promise.resolve(new Response("Bad request", { status: 400 }));
      },
      proxyHook: undefined,
      rateLimiter: new RateLimiter({ maxConcurrent: 1, minDelayMs: 0 }),
      retryConfig: {
        baseDelayMs: 1,
        maxDelayMs: 1,
        maxRetries: 3,
      },
      timeoutMs: 1000,
      userAgent: undefined,
    } as const;

    await expect(
      fetchGoogleJson({
        request: {
          endpoint: "test",
          path: "/trends/api/example",
          stripGooglePrefix: true,
        },
        runtime,
      }),
    ).rejects.toBeInstanceOf(TransportError);

    expect(calls).toBe(1);
  });

  it("captures retry-after on 429 responses", async () => {
    const runtime = {
      baseUrl: "https://trends.google.com",
      cookieStore: undefined,
      fetchFn: () =>
        Promise.resolve(
          new Response("Too many requests", {
            headers: {
              "retry-after": "3",
            },
            status: 429,
          }),
        ),
      proxyHook: undefined,
      rateLimiter: new RateLimiter({ maxConcurrent: 1, minDelayMs: 0 }),
      retryConfig: {
        baseDelayMs: 1,
        maxDelayMs: 1,
        maxRetries: 0,
      },
      timeoutMs: 1000,
      userAgent: undefined,
    } as const;

    await expect(
      fetchGoogleJson({
        request: {
          endpoint: "test",
          path: "/trends/api/example",
          stripGooglePrefix: true,
        },
        runtime,
      }),
    ).rejects.toMatchObject({
      code: "RATE_LIMIT_ERROR",
      retryAfterMs: 3000,
      status: 429,
    });
  });

  it("sets accept-language from hl query when header is missing", async () => {
    let capturedHeaders: Headers | undefined;

    const runtime = {
      baseUrl: "https://trends.google.com",
      cookieStore: undefined,
      fetchFn: (_input: string, init?: RequestInit) => {
        capturedHeaders = new Headers(init?.headers);
        return Promise.resolve(new Response('{"ok":true}', { status: 200 }));
      },
      proxyHook: undefined,
      rateLimiter: new RateLimiter({ maxConcurrent: 1, minDelayMs: 0 }),
      retryConfig: {
        baseDelayMs: 1,
        maxDelayMs: 1,
        maxRetries: 0,
      },
      timeoutMs: 1000,
      userAgent: undefined,
    } as const;

    const data = await fetchGoogleJson({
      request: {
        endpoint: "test",
        path: "/trends/api/example",
        query: {
          hl: "cs-CZ",
        },
      },
      runtime,
    });

    expect(data).toEqual({ ok: true });
    expect(capturedHeaders?.get("accept-language")).toBe("cs-CZ");
  });

  it("does not override explicit accept-language header", async () => {
    let capturedHeaders: Headers | undefined;

    const runtime = {
      baseUrl: "https://trends.google.com",
      cookieStore: undefined,
      fetchFn: (_input: string, init?: RequestInit) => {
        capturedHeaders = new Headers(init?.headers);
        return Promise.resolve(new Response('{"ok":true}', { status: 200 }));
      },
      proxyHook: undefined,
      rateLimiter: new RateLimiter({ maxConcurrent: 1, minDelayMs: 0 }),
      retryConfig: {
        baseDelayMs: 1,
        maxDelayMs: 1,
        maxRetries: 0,
      },
      timeoutMs: 1000,
      userAgent: undefined,
    } as const;

    const data = await fetchGoogleJson({
      request: {
        endpoint: "test",
        headers: {
          "accept-language": "de-DE",
        },
        path: "/trends/api/example",
        query: {
          hl: "en-US",
        },
      },
      runtime,
    });

    expect(data).toEqual({ ok: true });
    expect(capturedHeaders?.get("accept-language")).toBe("de-DE");
  });

  it("throws TransportError for invalid JSON payloads", async () => {
    const runtime = {
      baseUrl: "https://trends.google.com",
      cookieStore: undefined,
      fetchFn: () => Promise.resolve(new Response("not-json", { status: 200 })),
      proxyHook: undefined,
      rateLimiter: new RateLimiter({ maxConcurrent: 1, minDelayMs: 0 }),
      retryConfig: {
        baseDelayMs: 1,
        maxDelayMs: 1,
        maxRetries: 0,
      },
      timeoutMs: 1000,
      userAgent: undefined,
    } as const;

    await expect(
      fetchGoogleJson({
        request: {
          endpoint: "test",
          path: "/trends/api/example",
        },
        runtime,
      }),
    ).rejects.toMatchObject({
      code: "TRANSPORT_ERROR",
      responseBody: "not-json",
    });
  });

  it("applies proxy hook URL and init overrides", async () => {
    let capturedUrl = "";
    let capturedHeader: string | null = null;

    const runtime = {
      baseUrl: "https://trends.google.com",
      cookieStore: undefined,
      fetchFn: (input: string, init?: RequestInit) => {
        capturedUrl = input;
        capturedHeader = new Headers(init?.headers).get("x-proxy");
        return Promise.resolve(new Response('{"ok":true}', { status: 200 }));
      },
      proxyHook: ({ init }: { init: RequestInit }) =>
        Promise.resolve({
          init: {
            ...init,
            headers: {
              "x-proxy": "1",
            },
          },
          url: "https://proxy.example.test/trends/api/example",
        }),
      rateLimiter: new RateLimiter({ maxConcurrent: 1, minDelayMs: 0 }),
      retryConfig: {
        baseDelayMs: 1,
        maxDelayMs: 1,
        maxRetries: 0,
      },
      timeoutMs: 1000,
      userAgent: undefined,
    } as const;

    const data = await fetchGoogleJson({
      request: {
        endpoint: "test",
        path: "/trends/api/example",
      },
      runtime,
    });

    expect(data).toEqual({ ok: true });
    expect(capturedUrl).toBe("https://proxy.example.test/trends/api/example");
    expect(capturedHeader).toBe("1");
  });

  it("sets user-agent and persists response cookies by origin", async () => {
    const cookieStore = new MemoryCookieStore();
    const capturedHeaders: (string | null)[] = [];

    const runtime = {
      baseUrl: "https://trends.google.com",
      cookieStore,
      fetchFn: (_input: string, init?: RequestInit) => {
        const headers = new Headers(init?.headers);
        capturedHeaders.push(headers.get("cookie"));
        expect(headers.get("user-agent")).toBe("trendsearch-test");
        return Promise.resolve(
          new Response('{"ok":true}', {
            headers: {
              "set-cookie": "SID=abc; Path=/; HttpOnly",
            },
            status: 200,
          }),
        );
      },
      proxyHook: undefined,
      rateLimiter: new RateLimiter({ maxConcurrent: 1, minDelayMs: 0 }),
      retryConfig: {
        baseDelayMs: 1,
        maxDelayMs: 1,
        maxRetries: 0,
      },
      timeoutMs: 1000,
      userAgent: "trendsearch-test",
    } as const;

    const fetchSequentially = async (remaining: number): Promise<void> => {
      if (remaining <= 0) {
        return;
      }

      await fetchGoogleJson({
        request: {
          endpoint: "test",
          path: "/trends/api/example",
        },
        runtime,
      });
      await fetchSequentially(remaining - 1);
    };

    await fetchSequentially(2);

    expect(capturedHeaders).toEqual([null, "SID=abc"]);
  });

  it("fails timed-out requests as TransportError", async () => {
    const runtime = {
      baseUrl: "https://trends.google.com",
      cookieStore: undefined,
      fetchFn: () => Bun.sleep(25).then(() => new Response('{"late":true}', { status: 200 })),
      proxyHook: undefined,
      rateLimiter: new RateLimiter({ maxConcurrent: 1, minDelayMs: 0 }),
      retryConfig: {
        baseDelayMs: 1,
        maxDelayMs: 1,
        maxRetries: 0,
      },
      timeoutMs: 1,
      userAgent: undefined,
    } as const;

    await expect(
      fetchGoogleJson({
        request: {
          endpoint: "test",
          path: "/trends/api/example",
        },
        runtime,
      }),
    ).rejects.toMatchObject({
      code: "TRANSPORT_ERROR",
    });
  });
});
