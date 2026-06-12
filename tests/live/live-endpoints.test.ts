import { describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";

import {
  MemoryCookieStore,
  createClient,
  isEndpointUnavailableError,
  isRateLimitError,
  isTransportError,
} from "../../src";

const runLive = process.env.TRENDSEARCH_LIVE === "1";
const describeLive = runLive ? describe : describe.skip;

const logLive = (message: string): void => {
  process.stderr.write(`[live] ${message}\n`);
};

const describeError = (error: unknown): string => {
  if (error instanceof Error) {
    const tag = "_tag" in error ? ` ${(error as { _tag: string })._tag}` : "";
    return `${error.name}${tag}: ${error.message}`;
  }

  return String(error);
};

const liveStep = async <T>(
  name: string,
  task: () => Promise<T>
): Promise<T> => {
  const startedAt = Date.now();
  logLive(`start ${name}`);

  try {
    const result = await task();
    logLive(`ok ${name} ${Date.now() - startedAt}ms`);
    return result;
  } catch (error) {
    logLive(`fail ${name} ${Date.now() - startedAt}ms ${describeError(error)}`);
    throw error;
  }
};

const expectDefined = <T>(value: T | undefined, message: string): T => {
  if (value === undefined) {
    throw new Error(message);
  }
  return value;
};

const withRateLimitRetry = async <T>(
  task: () => Promise<T>,
  attempts = 6
): Promise<T> => {
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await task();
    } catch (error) {
      lastError = error;
      if (!isRateLimitError(error) || attempt === attempts - 1) {
        throw error;
      }

      const retryAfterWait =
        typeof error.retryAfterMs === "number" && error.retryAfterMs > 0
          ? error.retryAfterMs + 750
          : undefined;

      const backoffWait = Math.min(90_000, 8000 * (attempt + 1));
      const waitMs = retryAfterWait
        ? Math.max(backoffWait, retryAfterWait)
        : backoffWait;

      logLive(
        `rate-limited; retrying attempt ${attempt + 2}/${attempts} after ${waitMs}ms`
      );
      await Effect.runPromise(Effect.sleep(waitMs));
    }
  }

  throw lastError instanceof Error ? lastError : new Error(String(lastError));
};

const ignoreKnownExperimentalInstability = (
  error: unknown,
  allowedStatuses: number[]
): void => {
  if (
    isEndpointUnavailableError(error) &&
    typeof error.status === "number" &&
    allowedStatuses.includes(error.status)
  ) {
    return;
  }

  if (
    isRateLimitError(error) &&
    typeof error.status === "number" &&
    allowedStatuses.includes(error.status)
  ) {
    return;
  }

  if (
    isTransportError(error) &&
    typeof error.status === "number" &&
    allowedStatuses.includes(error.status)
  ) {
    return;
  }

  throw error;
};

describeLive("live endpoints", () => {
  const client = createClient({
    rateLimit: {
      maxConcurrent: 1,
      minDelayMs: 5000,
    },
    retries: {
      maxRetries: 5,
      baseDelayMs: 2500,
      maxDelayMs: 45_000,
    },
    timeoutMs: 30_000,
    cookieStore: new MemoryCookieStore(),
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36",
  });

  it("covers stable + experimental endpoint matrix", async () => {
    const autocomplete = await liveStep("autocomplete", () =>
      withRateLimitRetry(() => client.autocomplete({ keyword: "typescript" }))
    );
    expect(autocomplete.data.topics.length).toBeGreaterThan(0);

    const explore = await liveStep("explore", () =>
      withRateLimitRetry(() =>
        client.explore({
          keywords: ["typescript"],
          geo: "US",
          time: "today 3-m",
        })
      )
    );
    expect(explore.data.widgets.length).toBeGreaterThan(0);

    const interestOverTime = await liveStep("interestOverTime", () =>
      withRateLimitRetry(() =>
        client.interestOverTime({
          keywords: ["typescript"],
          geo: "US",
          time: "today 3-m",
        })
      )
    );
    expect(interestOverTime.data.timeline.length).toBeGreaterThan(0);

    const byRegion = await liveStep("interestByRegion", () =>
      withRateLimitRetry(() =>
        client.interestByRegion({
          keywords: ["typescript"],
          geo: "US",
          resolution: "REGION",
        })
      )
    );
    expect(byRegion.data.regions.length).toBeGreaterThan(0);

    const relatedQueries = await liveStep("relatedQueries", () =>
      withRateLimitRetry(() =>
        client.relatedQueries({
          keywords: ["typescript"],
          geo: "US",
          time: "today 3-m",
        })
      )
    );
    expect(Array.isArray(relatedQueries.data.top)).toBe(true);
    expect(Array.isArray(relatedQueries.data.rising)).toBe(true);

    const relatedTopics = await liveStep("relatedTopics", () =>
      withRateLimitRetry(() =>
        client.relatedTopics({
          keywords: ["typescript"],
          geo: "US",
          time: "today 3-m",
        })
      )
    );
    expect(Array.isArray(relatedTopics.data.top)).toBe(true);
    expect(Array.isArray(relatedTopics.data.rising)).toBe(true);

    const trendingNow = await liveStep("trendingNow", () =>
      withRateLimitRetry(() =>
        client.trendingNow({
          geo: "US",
          language: "en",
          hours: 24,
        })
      )
    );
    expect(trendingNow.data.items.length).toBeGreaterThan(0);

    const [stableFirstItem] = trendingNow.data.items;
    const stableItem = expectDefined(
      stableFirstItem,
      "Expected stable trendingNow to return at least one item."
    );
    expect(stableItem.articleKeys.length).toBeGreaterThan(0);

    const trendingArticles = await liveStep("trendingArticles", () =>
      withRateLimitRetry(() =>
        client.trendingArticles({
          articleKeys: stableItem.articleKeys.slice(0, 1),
          articleCount: 2,
        })
      )
    );
    expect(trendingArticles.data.articles.length).toBeGreaterThan(0);

    const aliasNow = await liveStep("experimental.trendingNow", () =>
      withRateLimitRetry(() =>
        client.experimental.trendingNow({
          geo: "US",
          language: "en",
          hours: 24,
        })
      )
    );
    expect(aliasNow.data.items.length).toBeGreaterThan(0);

    const [experimentalFirstItem] = aliasNow.data.items;
    const experimentalItem = expectDefined(
      experimentalFirstItem,
      "Expected experimental trendingNow to return at least one item."
    );
    expect(experimentalItem.articleKeys.length).toBeGreaterThan(0);

    const aliasArticles = await liveStep("experimental.trendingArticles", () =>
      withRateLimitRetry(() =>
        client.experimental.trendingArticles({
          articleKeys: experimentalItem.articleKeys.slice(0, 1),
          articleCount: 2,
        })
      )
    );
    expect(aliasArticles.data.articles.length).toBeGreaterThan(0);

    const trendingRss = await liveStep("experimental.trendingRss", () =>
      withRateLimitRetry(() => client.experimental.trendingRss({ geo: "US" }))
    );
    expect(trendingRss.data.items.length).toBeGreaterThan(0);
    const rssItem = expectDefined(
      trendingRss.data.items[0],
      "Expected trending RSS to return at least one item."
    );
    expect(rssItem.title.length).toBeGreaterThan(0);
    expect(
      [rssItem.pubDate, rssItem.approxTraffic].filter(Boolean).length
    ).toBeGreaterThan(0);
    for (const news of rssItem.news) {
      expect(news.title.length).toBeGreaterThan(0);
      expect(news.url.length).toBeGreaterThan(0);
    }

    const geoPicker = await liveStep("experimental.geoPicker", () =>
      withRateLimitRetry(() => client.experimental.geoPicker({ hl: "en-US" }))
    );
    const geoChildren = expectDefined(
      geoPicker.data.items.children,
      "Expected geo picker children."
    );
    expect(geoChildren.length).toBeGreaterThan(0);

    const categoryPicker = await liveStep("experimental.categoryPicker", () =>
      withRateLimitRetry(() =>
        client.experimental.categoryPicker({
          hl: "en-US",
        })
      )
    );
    const categoryChildren = expectDefined(
      categoryPicker.data.items.children,
      "Expected category picker children."
    );
    expect(categoryChildren.length).toBeGreaterThan(0);

    const multirangeCount = await liveStep(
      "experimental.interestOverTimeMultirange",
      () =>
        withRateLimitRetry(() =>
          client.experimental.interestOverTimeMultirange({
            keyword: "typescript",
            ranges: [
              { time: "2024-01-01 2024-02-01", geo: "US" },
              { time: "2024-03-01 2024-04-01", geo: "US" },
            ],
          })
        )
    )
      .then((result) => result.data.timeline.length)
      .catch((error) => {
        ignoreKnownExperimentalInstability(error, [400, 401, 404, 410, 429]);
        logLive(
          `skip experimental.interestOverTimeMultirange known instability ${describeError(error)}`
        );
        return -1;
      });
    expect(multirangeCount).not.toBe(0);

    try {
      const interestCsv = await liveStep(
        "experimental.interestOverTimeCsv",
        () =>
          withRateLimitRetry(() =>
            client.experimental.interestOverTimeCsv({
              keywords: ["typescript"],
              geo: "US",
              time: "today 3-m",
            })
          )
      );
      expect(interestCsv.data.csv.length).toBeGreaterThan(0);
    } catch (error) {
      ignoreKnownExperimentalInstability(error, [400, 401, 404, 410, 429]);
      logLive(
        `skip experimental.interestOverTimeCsv known instability ${describeError(error)}`
      );
    }

    try {
      const multirangeCsv = await liveStep(
        "experimental.interestOverTimeMultirangeCsv",
        () =>
          withRateLimitRetry(() =>
            client.experimental.interestOverTimeMultirangeCsv({
              keyword: "typescript",
              ranges: [
                { time: "2024-01-01 2024-02-01", geo: "US" },
                { time: "2024-03-01 2024-04-01", geo: "US" },
              ],
            })
          )
      );
      expect(multirangeCsv.data.csv.length).toBeGreaterThan(0);
    } catch (error) {
      ignoreKnownExperimentalInstability(error, [400, 401, 404, 410, 429]);
      logLive(
        `skip experimental.interestOverTimeMultirangeCsv known instability ${describeError(error)}`
      );
    }

    try {
      const byRegionCsv = await liveStep(
        "experimental.interestByRegionCsv",
        () =>
          withRateLimitRetry(() =>
            client.experimental.interestByRegionCsv({
              keywords: ["typescript"],
              geo: "US",
              resolution: "REGION",
            })
          )
      );
      expect(byRegionCsv.data.csv.length).toBeGreaterThan(0);
    } catch (error) {
      ignoreKnownExperimentalInstability(error, [400, 401, 404, 410, 429]);
      logLive(
        `skip experimental.interestByRegionCsv known instability ${describeError(error)}`
      );
    }

    try {
      const relatedQueriesCsv = await liveStep(
        "experimental.relatedQueriesCsv",
        () =>
          withRateLimitRetry(() =>
            client.experimental.relatedQueriesCsv({
              keywords: ["typescript"],
              geo: "US",
              time: "today 3-m",
            })
          )
      );
      expect(relatedQueriesCsv.data.csv.length).toBeGreaterThan(0);
    } catch (error) {
      ignoreKnownExperimentalInstability(error, [400, 401, 404, 410, 429]);
      logLive(
        `skip experimental.relatedQueriesCsv known instability ${describeError(error)}`
      );
    }

    try {
      const relatedTopicsCsv = await liveStep(
        "experimental.relatedTopicsCsv",
        () =>
          withRateLimitRetry(() =>
            client.experimental.relatedTopicsCsv({
              keywords: ["typescript"],
              geo: "US",
              time: "today 3-m",
            })
          )
      );
      expect(relatedTopicsCsv.data.csv.length).toBeGreaterThan(0);
    } catch (error) {
      ignoreKnownExperimentalInstability(error, [400, 401, 404, 410, 429]);
      logLive(
        `skip experimental.relatedTopicsCsv known instability ${describeError(error)}`
      );
    }
  }, 900_000);
});
