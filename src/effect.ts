import { createEffectClient } from "./client/effect-client";

export {
  createEffectClient,
  type EffectTrendSearchClient,
  TrendSearch,
  type TrendSearchFailure,
  TrendSearchLive,
} from "./client/effect-client";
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
  InterestOverTimeMultirangePoint,
  InterestOverTimeMultirangeRequest,
  InterestOverTimeMultirangeResponse,
  InterestOverTimePoint,
  InterestOverTimeRequest,
  InterestOverTimeResponse,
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

/** Create an isolated native Effect client. */
export { createEffectClient as createClient };

const defaultClient = createEffectClient();

/** Default singleton Effect `autocomplete` helper. */
export const { autocomplete } = defaultClient;
/** Default singleton Effect `explore` helper. */
export const { explore } = defaultClient;
/** Default singleton Effect `interestOverTime` helper. */
export const { interestOverTime } = defaultClient;
/** Default singleton Effect `interestByRegion` helper. */
export const { interestByRegion } = defaultClient;
/** Default singleton Effect `relatedQueries` helper. */
export const { relatedQueries } = defaultClient;
/** Default singleton Effect `relatedTopics` helper. */
export const { relatedTopics } = defaultClient;
/** Default singleton Effect `trendingNow` helper. */
export const { trendingNow } = defaultClient;
/** Default singleton Effect `trendingArticles` helper. */
export const { trendingArticles } = defaultClient;

/** Default singleton experimental Effect endpoint namespace. */
export const { experimental } = defaultClient;
