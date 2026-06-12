import { createClient } from "./client/create-client";

export {
  type CookieStore,
  type CreateClientConfig,
  type EndpointDebugOptions,
  type EndpointOutput,
  type ProxyHook,
  type ProxyHookInput,
  type ProxyHookOutput,
  type RateLimitConfig,
  type RequestConfig,
  type RetryConfig,
  type TrendSearchClient,
} from "./client/public-types";
export { MemoryCookieStore } from "./core/http/cookies";
export {
  EndpointUnavailableError,
  isEndpointUnavailableError,
  isRateLimitError,
  isSchemaValidationError,
  isTransportError,
  isTrendSearchError,
  isUnexpectedResponseError,
  RateLimitError,
  SchemaValidationError,
  TransportError,
  UnexpectedResponseError,
} from "./errors";
export type {
  TrendSearchError,
  TrendSearchErrorCode,
  TrendSearchErrorTag,
} from "./errors";
export { schemas } from "./schemas";
export type {
  ArticleKey,
  AutocompleteRequest,
  AutocompleteResponse,
  CategoryPickerRequest,
  CategoryPickerResponse,
  ExploreRequest,
  ExploreResponse,
  ExploreWidget,
  GeoMapData,
  GeoPickerRequest,
  GeoPickerResponse,
  GoogleProperty,
  InterestByRegionRequest,
  InterestByRegionResponse,
  InterestOverTimePoint,
  InterestOverTimeRequest,
  InterestOverTimeResponse,
  InterestOverTimeMultirangePoint,
  InterestOverTimeMultirangeRequest,
  InterestOverTimeMultirangeResponse,
  MultirangeColumnData,
  MultirangeRange,
  PickerNode,
  RelatedQueriesRequest,
  RelatedQueriesResponse,
  RelatedQueryItem,
  RelatedTopicItem,
  RelatedTopicsRequest,
  RelatedTopicsResponse,
  Resolution,
  Topic,
  TrendingArticleItem,
  TrendingArticlesRequest,
  TrendingArticlesResponse,
  TrendingNowItem,
  TrendingNowRequest,
  TrendingNowResponse,
  TrendingRssItem,
  TrendingRssNewsItem,
  TrendingRssRequest,
  TrendingRssResponse,
} from "./schemas";

/** Create an isolated client with custom defaults, retry, rate limit, cookies, or proxy behavior. */
export { createClient };

const defaultClient = createClient();

/** Default singleton `autocomplete` helper. Use `createClient` for custom transport settings. */
export const { autocomplete } = defaultClient;
/** Default singleton `explore` helper. Use `createClient` for custom transport settings. */
export const { explore } = defaultClient;
/** Default singleton `interestOverTime` helper. Use `createClient` for custom transport settings. */
export const { interestOverTime } = defaultClient;
/** Default singleton `interestByRegion` helper. Use `createClient` for custom transport settings. */
export const { interestByRegion } = defaultClient;
/** Default singleton `relatedQueries` helper. Use `createClient` for custom transport settings. */
export const { relatedQueries } = defaultClient;
/** Default singleton `relatedTopics` helper. Use `createClient` for custom transport settings. */
export const { relatedTopics } = defaultClient;
/** Default singleton `trendingNow` helper. */
export const { trendingNow } = defaultClient;
/** Default singleton `trendingArticles` helper. */
export const { trendingArticles } = defaultClient;

/** Default singleton experimental endpoint namespace. */
export const { experimental } = defaultClient;
