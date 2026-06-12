import { Effect } from "effect";

import type {
  CookieStore,
  ProxyHook,
  ProxyHookOutput,
  RequestConfig,
  RetryConfig,
} from "../../client/public-types";
import type { RateLimiter } from "../resilience/rate-limiter";

import {
  isRateLimitError,
  isTransportError,
  isTrendSearchError,
  RateLimitError,
  TransportError,
} from "../../errors";
import { runWithRetryEffect } from "../resilience/retry";
import { buildUrl } from "./build-url";
import { getSetCookieHeaders } from "./cookies";
import { stripGooglePrefix } from "./strip-prefix";

/** Shared transport runtime resolved by `createClient`. */
export interface FetchRuntime {
  baseUrl: string;
  fetchFn: (input: string, init?: RequestInit) => Promise<Response>;
  timeoutMs: number;
  userAgent?: string;
  cookieStore?: CookieStore;
  proxyHook?: ProxyHook;
  retryConfig: Required<RetryConfig>;
  rateLimiter: RateLimiter;
}

const toRetryDecision = (error: unknown) => {
  if (isRateLimitError(error)) {
    return { retryable: true, reason: "rate-limit" };
  }

  if (isTransportError(error)) {
    if (!error.status) {
      return { retryable: true, reason: "network" };
    }

    if (error.status >= 500) {
      return { retryable: true, reason: "server-error" };
    }

    return { retryable: false, reason: "client-error" };
  }

  return { retryable: false, reason: "unknown" };
};

const truncate = (text: string, maxLength = 400): string => {
  if (text.length <= maxLength) {
    return text;
  }

  return `${text.slice(0, maxLength)}...`;
};

const readResponseText = async (response: Response): Promise<string> => {
  try {
    return await response.text();
  } catch {
    return "";
  }
};

const parseRetryAfterMs = (value: string | null): number | undefined => {
  if (!value) {
    return undefined;
  }

  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return undefined;
  }

  const seconds = Number(trimmed);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.round(seconds * 1000);
  }

  const dateMs = Date.parse(trimmed);
  if (!Number.isNaN(dateMs)) {
    return Math.max(0, dateMs - Date.now());
  }

  return undefined;
};

const buildRequest = (args: {
  runtime: FetchRuntime;
  request: RequestConfig;
}): Effect.Effect<{ url: string; init: RequestInit }, unknown> =>
  Effect.gen(function* buildRequest() {
    const url = buildUrl({
      baseUrl: args.runtime.baseUrl,
      path: args.request.path,
      query: args.request.query,
    });

    const headers = new Headers(args.request.headers);

    if (args.runtime.userAgent && !headers.has("user-agent")) {
      headers.set("user-agent", args.runtime.userAgent);
    }

    if (!headers.has("accept-language")) {
      const language = args.request.query?.hl;
      if (typeof language === "string" && language.trim().length > 0) {
        headers.set("accept-language", language);
      }
    }

    if (args.runtime.cookieStore) {
      const cookieHeader = yield* Effect.tryPromise({
        try: async () => args.runtime.cookieStore?.getCookieHeader(url),
        catch: (error) =>
          new TransportError({
            message: `Cookie store failed before calling ${args.request.endpoint}.`,
            url,
            cause: error,
          }),
      });
      if (cookieHeader && !headers.has("cookie")) {
        headers.set("cookie", cookieHeader);
      }
    }

    const init: RequestInit = {
      method: args.request.method ?? "GET",
      headers,
      body: args.request.body,
    };

    if (!args.runtime.proxyHook) {
      return { url, init };
    }

    const proxied = yield* Effect.tryPromise({
      try: async (): Promise<ProxyHookOutput> =>
        args.runtime.proxyHook?.({ url, init }) ?? {},
      catch: (error) =>
        new TransportError({
          message: `Proxy hook failed before calling ${args.request.endpoint}.`,
          url,
          cause: error,
        }),
    });
    return {
      url: proxied.url ?? url,
      init: proxied.init ?? init,
    };
  });

export const requestOnceEffect = (args: {
  runtime: FetchRuntime;
  request: RequestConfig;
}): Effect.Effect<string, unknown> =>
  Effect.gen(function* requestOnce() {
    const { url, init } = yield* buildRequest(args);

    const response = yield* Effect.tryPromise({
      try: (signal) =>
        args.runtime.fetchFn(url, {
          ...init,
          signal,
        }),
      catch: (error) => {
        if (isTrendSearchError(error)) {
          return error;
        }

        const message = error instanceof Error ? error.message : String(error);
        return new TransportError({
          message: `Network error while calling ${args.request.endpoint}: ${message}`,
          url,
          cause: error,
        });
      },
    }).pipe(
      Effect.timeout(args.runtime.timeoutMs),
      Effect.mapError((error) => {
        if (isTrendSearchError(error)) {
          return error;
        }

        return new TransportError({
          message: `Network error while calling ${args.request.endpoint}: request timed out after ${args.runtime.timeoutMs}ms`,
          url,
          cause: error,
        });
      })
    );

    if (args.runtime.cookieStore) {
      const setCookies = getSetCookieHeaders(response.headers);
      if (setCookies.length > 0) {
        yield* Effect.tryPromise({
          try: () =>
            args.runtime.cookieStore?.setCookieHeaders(url, setCookies) ??
            Promise.resolve(),
          catch: (error) =>
            new TransportError({
              message: `Cookie store failed after calling ${args.request.endpoint}.`,
              url,
              cause: error,
            }),
        });
      }
    }

    const text = yield* Effect.tryPromise({
      try: () => readResponseText(response),
      catch: () => "",
    });

    if (!response.ok) {
      if (response.status === 429) {
        const retryAfterMs = parseRetryAfterMs(
          response.headers.get("retry-after")
        );

        const retryHint =
          typeof retryAfterMs === "number"
            ? ` Upstream asked to retry after ~${Math.ceil(retryAfterMs / 1000)}s.`
            : "";

        return yield* Effect.fail(
          new RateLimitError({
            message: `Rate limited on ${args.request.endpoint} (HTTP 429). Increase delay/backoff and reduce request concurrency.${retryHint}`,
            status: response.status,
            url,
            retryAfterMs,
          })
        );
      }

      const detail =
        response.status === 401
          ? " Upstream rejected the request; refresh session cookies and verify request shape."
          : "";

      return yield* Effect.fail(
        new TransportError({
          message: `HTTP ${response.status} while calling ${args.request.endpoint}.${detail}`,
          url,
          status: response.status,
          responseBody: truncate(text),
        })
      );
    }

    return text;
  });

/** Fetches text through rate limiting, retry, timeout, cookie, and proxy layers. */
export const fetchTextEffect = (args: {
  runtime: FetchRuntime;
  request: RequestConfig;
}): Effect.Effect<string, unknown> =>
  runWithRetryEffect({
    task: args.runtime.rateLimiter.scheduleEffect(requestOnceEffect(args)),
    policy: args.runtime.retryConfig,
    shouldRetry: toRetryDecision,
  });

/** Fetches text through rate limiting, retry, timeout, cookie, and proxy layers. */
export const fetchText = (args: {
  runtime: FetchRuntime;
  request: RequestConfig;
}): Promise<string> => Effect.runPromise(fetchTextEffect(args));

/** Fetches and parses a Google Trends JSON response. */
export const fetchGoogleJsonEffect = (args: {
  runtime: FetchRuntime;
  request: RequestConfig;
}): Effect.Effect<unknown, unknown> =>
  Effect.gen(function* fetchGoogleJsonEffect() {
    const text = yield* fetchTextEffect(args);
    const payload = args.request.stripGooglePrefix
      ? stripGooglePrefix(text)
      : text;

    try {
      return JSON.parse(payload);
    } catch (error) {
      return yield* Effect.fail(
        new TransportError({
          message: `Invalid JSON received from ${args.request.endpoint}.`,
          url: buildUrl({
            baseUrl: args.runtime.baseUrl,
            path: args.request.path,
            query: args.request.query,
          }),
          responseBody: truncate(payload),
          cause: error,
        })
      );
    }
  });

/** Fetches and parses a Google Trends JSON response. */
export const fetchGoogleJson = (args: {
  runtime: FetchRuntime;
  request: RequestConfig;
}): Promise<unknown> => Effect.runPromise(fetchGoogleJsonEffect(args));
