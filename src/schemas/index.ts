import { Schema } from "effect";

import { autocompleteRequestSchema, autocompleteResponseSchema } from "./autocomplete";
import type { AutocompleteRequest, AutocompleteResponse } from "./autocomplete";
import { googlePropertySchema, resolutionSchema, topicSchema, exploreWidgetSchema } from "./common";
import type { ExploreWidget, GoogleProperty, Resolution, Topic } from "./common";
import {
  pickerRequestSchema,
  geoPickerResponseSchema,
  categoryPickerResponseSchema,
  pickerNodeSchema,
} from "./experimental-pickers";
import type {
  GeoPickerRequest,
  CategoryPickerRequest,
  GeoPickerResponse,
  CategoryPickerResponse,
  PickerNode,
} from "./experimental-pickers";
import {
  trendingArticlesRequestSchema,
  trendingArticleItemSchema,
  trendingArticlesResponseSchema,
} from "./experimental-trending-articles";
import type {
  TrendingArticlesRequest,
  TrendingArticleItem,
  TrendingArticlesResponse,
} from "./experimental-trending-articles";
import {
  articleKeySchema,
  trendingNowRequestSchema,
  trendingNowItemSchema,
  trendingNowResponseSchema,
} from "./experimental-trending-now";
import type {
  ArticleKey,
  TrendingNowRequest,
  TrendingNowItem,
  TrendingNowResponse,
} from "./experimental-trending-now";
import {
  trendingRssItemSchema,
  trendingRssNewsItemSchema,
  trendingRssRequestSchema,
  trendingRssResponseSchema,
} from "./experimental-trending-rss";
import type {
  TrendingRssItem,
  TrendingRssNewsItem,
  TrendingRssRequest,
  TrendingRssResponse,
} from "./experimental-trending-rss";
import { exploreRequestSchema, exploreResponseSchema } from "./explore";
import type { ExploreRequest, ExploreResponse } from "./explore";
import {
  interestByRegionRequestSchema,
  interestByRegionResponseSchema,
  geoMapDataSchema,
} from "./interest-by-region";
import type {
  InterestByRegionRequest,
  InterestByRegionResponse,
  GeoMapData,
} from "./interest-by-region";
import {
  interestOverTimeRequestSchema,
  interestOverTimeResponseSchema,
  interestOverTimePointSchema,
} from "./interest-over-time";
import type {
  InterestOverTimeRequest,
  InterestOverTimeResponse,
  InterestOverTimePoint,
} from "./interest-over-time";
import {
  interestOverTimeMultirangeRequestSchema,
  interestOverTimeMultirangeResponseSchema,
  multirangeColumnDataSchema,
  multirangeRangeSchema,
  interestOverTimeMultirangePointSchema,
} from "./interest-over-time-multirange";
import type {
  InterestOverTimeMultirangeRequest,
  InterestOverTimeMultirangeResponse,
  InterestOverTimeMultirangePoint,
  MultirangeColumnData,
  MultirangeRange,
} from "./interest-over-time-multirange";
import {
  relatedQueriesRequestSchema,
  relatedQueriesResponseSchema,
  relatedQueryItemSchema,
} from "./related-queries";
import type {
  RelatedQueriesRequest,
  RelatedQueriesResponse,
  RelatedQueryItem,
} from "./related-queries";
import {
  relatedTopicsRequestSchema,
  relatedTopicsResponseSchema,
  relatedTopicItemSchema,
} from "./related-topics";
import type {
  RelatedTopicsRequest,
  RelatedTopicsResponse,
  RelatedTopicItem,
} from "./related-topics";

export {
  autocompleteRequestSchema,
  autocompleteResponseSchema,
  articleKeySchema,
  categoryPickerResponseSchema,
  exploreRequestSchema,
  exploreResponseSchema,
  exploreWidgetSchema,
  geoMapDataSchema,
  geoPickerResponseSchema,
  googlePropertySchema,
  interestByRegionRequestSchema,
  interestByRegionResponseSchema,
  interestOverTimePointSchema,
  interestOverTimeRequestSchema,
  interestOverTimeResponseSchema,
  interestOverTimeMultirangePointSchema,
  interestOverTimeMultirangeRequestSchema,
  interestOverTimeMultirangeResponseSchema,
  multirangeColumnDataSchema,
  multirangeRangeSchema,
  pickerNodeSchema,
  pickerRequestSchema,
  relatedQueriesRequestSchema,
  relatedQueriesResponseSchema,
  relatedQueryItemSchema,
  relatedTopicItemSchema,
  relatedTopicsRequestSchema,
  relatedTopicsResponseSchema,
  resolutionSchema,
  topicSchema,
  trendingArticleItemSchema,
  trendingArticlesRequestSchema,
  trendingArticlesResponseSchema,
  trendingRssItemSchema,
  trendingRssNewsItemSchema,
  trendingRssRequestSchema,
  trendingRssResponseSchema,
  trendingNowItemSchema,
  trendingNowRequestSchema,
  trendingNowResponseSchema,
  Schema,
};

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
};

/**
 * Namespace containing every exported Effect Schema plus the `Schema` module.
 *
 * Consumers can use this object for runtime validation without importing
 * individual schema files.
 */
export const schemas = {
  Schema,
  articleKeySchema,
  autocompleteRequestSchema,
  autocompleteResponseSchema,
  categoryPickerResponseSchema,
  exploreRequestSchema,
  exploreResponseSchema,
  exploreWidgetSchema,
  geoMapDataSchema,
  geoPickerResponseSchema,
  googlePropertySchema,
  interestByRegionRequestSchema,
  interestByRegionResponseSchema,
  interestOverTimeMultirangePointSchema,
  interestOverTimeMultirangeRequestSchema,
  interestOverTimeMultirangeResponseSchema,
  interestOverTimePointSchema,
  interestOverTimeRequestSchema,
  interestOverTimeResponseSchema,
  multirangeColumnDataSchema,
  multirangeRangeSchema,
  pickerNodeSchema,
  pickerRequestSchema,
  relatedQueriesRequestSchema,
  relatedQueriesResponseSchema,
  relatedQueryItemSchema,
  relatedTopicItemSchema,
  relatedTopicsRequestSchema,
  relatedTopicsResponseSchema,
  resolutionSchema,
  topicSchema,
  trendingArticleItemSchema,
  trendingArticlesRequestSchema,
  trendingArticlesResponseSchema,
  trendingNowItemSchema,
  trendingNowRequestSchema,
  trendingNowResponseSchema,
  trendingRssItemSchema,
  trendingRssNewsItemSchema,
  trendingRssRequestSchema,
  trendingRssResponseSchema,
};
