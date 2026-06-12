# Migration Guide: `google-trends-api` -> `trendsearch`

`trendsearch` is a modern, ESM-only, strict-typed SDK with native `fetch` + Effect Schema.

## Key Differences

- No callback API. The main `trendsearch` import is Promise-based; native Effect users can import from `trendsearch/effect`.
- No JSON-string return values. Methods return typed objects.
- Strict schema validation by default.
- Experimental RPC endpoints are namespaced under `experimental`.
- `trendingNow` and `trendingArticles` are stable root methods.

## Method Mapping

| `google-trends-api`                  | `trendsearch`                                    |
| ------------------------------------ | ------------------------------------------------ |
| `autoComplete({ keyword })`          | `autocomplete({ keyword })`                      |
| `interestOverTime({ keyword, ... })` | `interestOverTime({ keywords: [keyword], ... })` |
| `interestByRegion({ keyword, ... })` | `interestByRegion({ keywords: [keyword], ... })` |
| `relatedQueries({ keyword, ... })`   | `relatedQueries({ keywords: [keyword], ... })`   |
| `relatedTopics({ keyword, ... })`    | `relatedTopics({ keywords: [keyword], ... })`    |

## Unsupported Legacy Endpoints

The old `google-trends-api` daily/realtime/top-charts surfaces are not carried
forward because the unauthenticated Google routes now return `404` in live
checks.

| Legacy method / route     | Migration path                                     |
| ------------------------- | -------------------------------------------------- |
| `dailyTrends`             | Use `trendingNow` or `experimental.trendingRss`.   |
| `realTimeTrends`          | Use `trendingNow` and `trendingArticles`.          |
| `topCharts`               | No supported replacement in the current API.       |
| `hotTrends` legacy routes | No supported replacement; routes are removed/dead. |

## Before / After

### Autocomplete

```ts
// before
const raw = await googleTrends.autoComplete({ keyword: "typescri" });
const parsed = JSON.parse(raw);

// after
const result = await autocomplete({ keyword: "typescri" });
console.log(result.data.topics);
```

### Interest Over Time

```ts
// before
const raw = await googleTrends.interestOverTime({
  keyword: "typescript",
  geo: "US",
});
const parsed = JSON.parse(raw);

// after
const result = await interestOverTime({
  keywords: ["typescript"],
  geo: "US",
});
console.log(result.data.timeline);
```

## Client Configuration Migration

`agent`/proxy/cookie usage migrates to `createClient` options:

```ts
import { createClient, MemoryCookieStore } from "trendsearch";

const client = createClient({
  userAgent: "...",
  cookieStore: new MemoryCookieStore(),
  proxyHook: async ({ url, init }) => ({ url, init }),
});
```

## Debug Raw Payloads

```ts
const result = await relatedQueries(
  { keywords: ["typescript"], geo: "US" },
  { debugRawResponse: true }
);

console.log(result.raw);
```

## Error Handling

```ts
import {
  RateLimitError,
  SchemaValidationError,
  UnexpectedResponseError,
} from "trendsearch";

try {
  await interestOverTime({ keywords: ["typescript"] });
} catch (error) {
  if (error instanceof RateLimitError) {
    // handle throttling
  }
  if (error instanceof SchemaValidationError) {
    // handle upstream payload drift
  }
  if (error instanceof UnexpectedResponseError) {
    // handle syntactically valid upstream data with missing expected fields
  }
}
```
