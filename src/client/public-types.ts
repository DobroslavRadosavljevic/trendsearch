import type {
  CategoryPickerResponse,
  ExploreWidget,
  GeoPickerResponse,
  GeoMapData,
  InterestOverTimePoint,
  InterestOverTimeMultirangePoint,
  RelatedQueryItem,
  RelatedTopicItem,
  Topic,
  TrendingArticleItem,
  TrendingNowItem,
  TrendingRssItem,
} from "../schemas";

/**
 * Retry policy used by the HTTP transport for transient failures.
 *
 * Retries are attempted for network failures, HTTP 5xx responses, and HTTP 429
 * rate limits. HTTP 4xx request-shape errors are not retried.
 */
export interface RetryConfig {
  /** Maximum number of retries after the initial attempt. */
  maxRetries?: number;
  /** Initial exponential backoff delay in milliseconds. */
  baseDelayMs?: number;
  /** Upper bound for exponential backoff delay in milliseconds. */
  maxDelayMs?: number;
}

/**
 * Client-side request pacing configuration.
 *
 * Google Trends can throttle aggressive callers. Keep concurrency low for live
 * usage unless you provide your own session/proxy strategy.
 */
export interface RateLimitConfig {
  /** Maximum number of in-flight transport calls. */
  maxConcurrent?: number;
  /** Minimum delay between request starts in milliseconds. */
  minDelayMs?: number;
}

/**
 * Optional cookie persistence adapter used by the transport.
 *
 * Implement this interface to share Google session cookies across requests or
 * to integrate with an application-level cookie jar.
 */
export interface CookieStore {
  /** Returns the `Cookie` header value for a request URL, if any. */
  getCookieHeader: (url: string) => Promise<string | undefined>;
  /** Stores one or more upstream `Set-Cookie` headers for a response URL. */
  setCookieHeaders: (url: string, setCookieHeaders: readonly string[]) => Promise<void>;
}

/** Input passed to a proxy hook before the request is sent. */
export interface ProxyHookInput {
  /** Fully resolved request URL. */
  url: string;
  /** Fetch init object after default headers/body have been applied. */
  init: RequestInit;
}

/** Optional URL/init overrides returned by a proxy hook. */
export interface ProxyHookOutput {
  /** Replacement URL, useful for tunneling through a proxy endpoint. */
  url?: string;
  /** Replacement fetch init object. */
  init?: RequestInit;
}

/**
 * Last-mile request customization hook.
 *
 * Use this for proxying, custom agents, request signing, diagnostics, or other
 * transport integrations that must see the final URL and init object.
 */
export type ProxyHook = (input: ProxyHookInput) => ProxyHookOutput | Promise<ProxyHookOutput>;

/** Configuration accepted by {@link createClient}. */
export interface CreateClientConfig {
  /** Custom fetch implementation. Defaults to `globalThis.fetch`. */
  fetch?: typeof globalThis.fetch;
  /** Per-request timeout in milliseconds. Defaults to 15 seconds. */
  timeoutMs?: number;
  /** Google Trends origin. Override mainly for tests or controlled gateways. */
  baseUrl?: string;
  /** Default locale applied to endpoint requests when input omits `hl`. */
  hl?: string;
  /** Default timezone offset in minutes applied when input omits `tz`. */
  tz?: number;
  /** Retry policy for transient transport failures. */
  retries?: RetryConfig;
  /** Request pacing policy shared by all methods on this client. */
  rateLimit?: RateLimitConfig;
  /** Optional `User-Agent` header. */
  userAgent?: string;
  /** Optional cookie persistence adapter. */
  cookieStore?: CookieStore;
  /** Optional final request customization hook. */
  proxyHook?: ProxyHook;
}

/** Per-call debug options accepted by endpoint helpers. */
export interface EndpointDebugOptions {
  /** Include the raw upstream payload on the result when available. */
  debugRawResponse?: boolean;
}

/**
 * Standard endpoint result envelope.
 *
 * `raw` is present only when the caller passes
 * `{ debugRawResponse: true }`.
 */
export interface EndpointOutput<TData, TRaw = unknown> {
  /** Normalized, schema-validated endpoint data. */
  data: TData;
  /** Raw upstream payload, if requested and supported by the endpoint. */
  raw?: TRaw;
}

/**
 * Typed Google Trends client.
 *
 * Stable methods are available at the root. Undocumented or more volatile
 * Google endpoints live under `experimental` so callers can opt into their
 * higher drift risk explicitly.
 */
export interface TrendSearchClient {
  /** Search Google Trends topics matching a keyword prefix. */
  autocomplete: (
    input: { keyword: string; hl?: string; tz?: number },
    options?: EndpointDebugOptions,
  ) => Promise<EndpointOutput<{ topics: readonly Topic[] }>>;
  /** Fetch explore widgets and comparison metadata for one or more keywords. */
  explore: (
    input: {
      keywords: readonly string[];
      geo?: string | readonly string[];
      time?: string;
      category?: number;
      property?: "" | "images" | "news" | "youtube" | "froogle";
      hl?: string;
      tz?: number;
    },
    options?: EndpointDebugOptions,
  ) => Promise<
    EndpointOutput<{
      widgets: readonly ExploreWidget[];
      comparisonItem: readonly {
        keyword: string;
        geo?: string;
        time: string;
      }[];
    }>
  >;
  /** Fetch timeline interest values for the selected keywords. */
  interestOverTime: (
    input: {
      keywords: readonly string[];
      geo?: string | readonly string[];
      time?: string;
      category?: number;
      property?: "" | "images" | "news" | "youtube" | "froogle";
      hl?: string;
      tz?: number;
    },
    options?: EndpointDebugOptions,
  ) => Promise<EndpointOutput<{ timeline: readonly InterestOverTimePoint[] }>>;
  /** Fetch geographic interest data for the selected keywords. */
  interestByRegion: (
    input: {
      keywords: readonly string[];
      geo?: string | readonly string[];
      time?: string;
      category?: number;
      property?: "" | "images" | "news" | "youtube" | "froogle";
      resolution?: "COUNTRY" | "REGION" | "CITY" | "DMA";
      hl?: string;
      tz?: number;
    },
    options?: EndpointDebugOptions,
  ) => Promise<EndpointOutput<{ regions: readonly GeoMapData[] }>>;
  /** Fetch top and rising related search queries. */
  relatedQueries: (
    input: {
      keywords: readonly string[];
      geo?: string | readonly string[];
      time?: string;
      category?: number;
      property?: "" | "images" | "news" | "youtube" | "froogle";
      hl?: string;
      tz?: number;
    },
    options?: EndpointDebugOptions,
  ) => Promise<
    EndpointOutput<{
      top: readonly RelatedQueryItem[];
      rising: readonly RelatedQueryItem[];
    }>
  >;
  /** Fetch top and rising related topics. */
  relatedTopics: (
    input: {
      keywords: readonly string[];
      geo?: string | readonly string[];
      time?: string;
      category?: number;
      property?: "" | "images" | "news" | "youtube" | "froogle";
      hl?: string;
      tz?: number;
    },
    options?: EndpointDebugOptions,
  ) => Promise<
    EndpointOutput<{
      top: readonly RelatedTopicItem[];
      rising: readonly RelatedTopicItem[];
    }>
  >;
  /** Fetch current trending searches from the newer Trends UI RPC route. */
  trendingNow: (
    input: { geo?: string; language?: string; hours?: 4 | 24 | 48 | 168 },
    options?: EndpointDebugOptions,
  ) => Promise<EndpointOutput<{ items: readonly TrendingNowItem[] }>>;
  /** Fetch articles for article keys returned by `trendingNow`. */
  trendingArticles: (
    input: {
      articleKeys: readonly (readonly [number, string, string])[];
      articleCount?: number;
    },
    options?: EndpointDebugOptions,
  ) => Promise<EndpointOutput<{ articles: readonly TrendingArticleItem[] }>>;
  /** Experimental and undocumented endpoint wrappers. */
  experimental: {
    /** Experimental alias for root `trendingNow`. */
    trendingNow: (
      input: { geo?: string; language?: string; hours?: 4 | 24 | 48 | 168 },
      options?: EndpointDebugOptions,
    ) => Promise<EndpointOutput<{ items: readonly TrendingNowItem[] }>>;
    /** Experimental alias for root `trendingArticles`. */
    trendingArticles: (
      input: {
        articleKeys: readonly (readonly [number, string, string])[];
        articleCount?: number;
      },
      options?: EndpointDebugOptions,
    ) => Promise<EndpointOutput<{ articles: readonly TrendingArticleItem[] }>>;
    /** Fetch current Google Trends RSS entries for a geography. */
    trendingRss: (
      input?: { geo?: string },
      options?: EndpointDebugOptions,
    ) => Promise<EndpointOutput<{ items: readonly TrendingRssItem[] }, string>>;
    /** Fetch the Google Trends geography picker tree. */
    geoPicker: (
      input?: { hl?: string },
      options?: EndpointDebugOptions,
    ) => Promise<EndpointOutput<{ items: GeoPickerResponse }>>;
    /** Fetch the Google Trends category picker tree. */
    categoryPicker: (
      input?: { hl?: string },
      options?: EndpointDebugOptions,
    ) => Promise<EndpointOutput<{ items: CategoryPickerResponse }>>;
    /** Fetch multi-range interest-over-time data. */
    interestOverTimeMultirange: (
      input: {
        keyword: string;
        ranges: readonly { time: string; geo?: string }[];
        category?: number;
        property?: "" | "images" | "news" | "youtube" | "froogle";
        hl?: string;
        tz?: number;
      },
      options?: EndpointDebugOptions,
    ) => Promise<
      EndpointOutput<{
        timeline: readonly InterestOverTimeMultirangePoint[];
      }>
    >;
    /** Fetch raw CSV for the interest-over-time widget. */
    interestOverTimeCsv: (
      input: {
        keywords: readonly string[];
        geo?: string | readonly string[];
        time?: string;
        category?: number;
        property?: "" | "images" | "news" | "youtube" | "froogle";
        hl?: string;
        tz?: number;
      },
      options?: EndpointDebugOptions,
    ) => Promise<EndpointOutput<{ csv: string; contentType?: string }>>;
    /** Fetch raw CSV for the multi-range interest-over-time widget. */
    interestOverTimeMultirangeCsv: (
      input: {
        keyword: string;
        ranges: readonly { time: string; geo?: string }[];
        category?: number;
        property?: "" | "images" | "news" | "youtube" | "froogle";
        hl?: string;
        tz?: number;
      },
      options?: EndpointDebugOptions,
    ) => Promise<EndpointOutput<{ csv: string; contentType?: string }>>;
    /** Fetch raw CSV for the interest-by-region widget. */
    interestByRegionCsv: (
      input: {
        keywords: readonly string[];
        geo?: string | readonly string[];
        time?: string;
        category?: number;
        property?: "" | "images" | "news" | "youtube" | "froogle";
        resolution?: "COUNTRY" | "REGION" | "CITY" | "DMA";
        hl?: string;
        tz?: number;
      },
      options?: EndpointDebugOptions,
    ) => Promise<EndpointOutput<{ csv: string; contentType?: string }>>;
    /** Fetch raw CSV for related queries. */
    relatedQueriesCsv: (
      input: {
        keywords: readonly string[];
        geo?: string | readonly string[];
        time?: string;
        category?: number;
        property?: "" | "images" | "news" | "youtube" | "froogle";
        hl?: string;
        tz?: number;
      },
      options?: EndpointDebugOptions,
    ) => Promise<EndpointOutput<{ csv: string; contentType?: string }>>;
    /** Fetch raw CSV for related topics. */
    relatedTopicsCsv: (
      input: {
        keywords: readonly string[];
        geo?: string | readonly string[];
        time?: string;
        category?: number;
        property?: "" | "images" | "news" | "youtube" | "froogle";
        hl?: string;
        tz?: number;
      },
      options?: EndpointDebugOptions,
    ) => Promise<EndpointOutput<{ csv: string; contentType?: string }>>;
  };
}

/** Internal normalized request shape used by endpoint implementations. */
export interface RequestConfig {
  /** Logical endpoint name for diagnostics and error messages. */
  endpoint: string;
  /** Path relative to the configured Google Trends base URL. */
  path: string;
  /** HTTP method. Defaults to `GET`. */
  method?: "GET" | "POST";
  /** Query parameters; `undefined` and `null` values are omitted. */
  query?: Record<string, string | number | boolean | undefined | null>;
  /** Request headers before cookie/proxy/user-agent enrichment. */
  headers?: Record<string, string>;
  /** Serialized request body for POST endpoints. */
  body?: string;
  /** Whether to strip Google's anti-XSSI JSON prefix before parsing. */
  stripGooglePrefix?: boolean;
}
