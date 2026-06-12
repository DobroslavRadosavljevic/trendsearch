import type { TrendSearchClient } from "../../client/public-types";
import type { EndpointCommandDefinition } from "./types";

import { pickerRequestSchema, schemas } from "../../schemas";
import { exploreLikeOptions } from "./options";
import {
  asRequest,
  buildExploreLikeRequest,
  buildMultirangeRequest,
  parseArticleKey,
  readNumber,
  readString,
  toRawStringArray,
} from "./request";

/** Experimental endpoint commands grouped under `trendsearch experimental`. */
export const experimentalCommands: EndpointCommandDefinition[] = [
  {
    args: [{ description: "Keyword.", label: "[keyword]" }],
    buildRequest: buildMultirangeRequest,
    id: "experimental.interestOverTimeMultirange",
    invoke: (client, request, debug) =>
      client.experimental.interestOverTimeMultirange(
        asRequest<Parameters<TrendSearchClient["experimental"]["interestOverTimeMultirange"]>[0]>(
          request,
        ),
        debug,
      ),
    options: [
      ...exploreLikeOptions.filter((option) => option.key !== "time"),
      {
        description: "Comma-separated time ranges.",
        flags: "--ranges <ranges>",
        key: "ranges",
        type: "string-array",
      },
    ],
    path: ["experimental", "interest-over-time-multirange"],
    requestSchema: schemas.interestOverTimeMultirangeRequestSchema,
    summary: "Fetch experimental interest over time (multirange).",
  },
  {
    args: [{ description: "Keyword list.", label: "[keywords...]" }],
    buildRequest: buildExploreLikeRequest,
    id: "experimental.interestOverTimeCsv",
    invoke: (client, request, debug) =>
      client.experimental.interestOverTimeCsv(
        asRequest<Parameters<TrendSearchClient["experimental"]["interestOverTimeCsv"]>[0]>(request),
        debug,
      ),
    options: exploreLikeOptions,
    path: ["experimental", "interest-over-time-csv"],
    requestSchema: schemas.interestOverTimeRequestSchema,
    summary: "Fetch experimental interest over time CSV.",
  },
  {
    args: [{ description: "Keyword.", label: "[keyword]" }],
    buildRequest: buildMultirangeRequest,
    id: "experimental.interestOverTimeMultirangeCsv",
    invoke: (client, request, debug) =>
      client.experimental.interestOverTimeMultirangeCsv(
        asRequest<
          Parameters<TrendSearchClient["experimental"]["interestOverTimeMultirangeCsv"]>[0]
        >(request),
        debug,
      ),
    options: [
      ...exploreLikeOptions.filter((option) => option.key !== "time"),
      {
        description: "Comma-separated time ranges.",
        flags: "--ranges <ranges>",
        key: "ranges",
        type: "string-array",
      },
    ],
    path: ["experimental", "interest-over-time-multirange-csv"],
    requestSchema: schemas.interestOverTimeMultirangeRequestSchema,
    summary: "Fetch experimental interest over time multirange CSV.",
  },
  {
    args: [{ description: "Keyword list.", label: "[keywords...]" }],
    buildRequest: (ctx) => ({
      ...(buildExploreLikeRequest(ctx) as Record<string, unknown>),
      resolution: readString(ctx.options.resolution),
    }),
    id: "experimental.interestByRegionCsv",
    invoke: (client, request, debug) =>
      client.experimental.interestByRegionCsv(
        asRequest<Parameters<TrendSearchClient["experimental"]["interestByRegionCsv"]>[0]>(request),
        debug,
      ),
    options: [
      ...exploreLikeOptions,
      {
        choices: ["COUNTRY", "REGION", "CITY", "DMA"],
        description: "Geo resolution (COUNTRY, REGION, CITY, DMA).",
        flags: "--resolution <resolution>",
        key: "resolution",
        type: "string",
      },
    ],
    path: ["experimental", "interest-by-region-csv"],
    requestSchema: schemas.interestByRegionRequestSchema,
    summary: "Fetch experimental interest by region CSV.",
  },
  {
    args: [{ description: "Keyword list.", label: "[keywords...]" }],
    buildRequest: buildExploreLikeRequest,
    id: "experimental.relatedQueriesCsv",
    invoke: (client, request, debug) =>
      client.experimental.relatedQueriesCsv(
        asRequest<Parameters<TrendSearchClient["experimental"]["relatedQueriesCsv"]>[0]>(request),
        debug,
      ),
    options: exploreLikeOptions,
    path: ["experimental", "related-queries-csv"],
    requestSchema: schemas.relatedQueriesRequestSchema,
    summary: "Fetch experimental related queries CSV.",
  },
  {
    args: [{ description: "Keyword list.", label: "[keywords...]" }],
    buildRequest: buildExploreLikeRequest,
    id: "experimental.relatedTopicsCsv",
    invoke: (client, request, debug) =>
      client.experimental.relatedTopicsCsv(
        asRequest<Parameters<TrendSearchClient["experimental"]["relatedTopicsCsv"]>[0]>(request),
        debug,
      ),
    options: exploreLikeOptions,
    path: ["experimental", "related-topics-csv"],
    requestSchema: schemas.relatedTopicsRequestSchema,
    summary: "Fetch experimental related topics CSV.",
  },
  {
    args: [],
    buildRequest: (ctx) => ({
      geo: readString(ctx.options.geo),
      hours: readNumber(ctx.options.hours),
      language: readString(ctx.options.language),
    }),
    id: "experimental.trendingNow",
    invoke: (client, request, debug) =>
      client.experimental.trendingNow(
        asRequest<Parameters<TrendSearchClient["experimental"]["trendingNow"]>[0]>(request),
        debug,
      ),
    options: [
      {
        description: "Geo code.",
        flags: "--geo <geo>",
        key: "geo",
        type: "string",
      },
      {
        description: "Language code.",
        flags: "--language <language>",
        key: "language",
        type: "string",
      },
      {
        description: "Window in hours.",
        flags: "--hours <hours>",
        key: "hours",
        type: "number",
      },
    ],
    path: ["experimental", "trending-now"],
    requestSchema: schemas.trendingNowRequestSchema,
    summary: "Fetch experimental trending now topics.",
  },
  {
    args: [],
    buildRequest: (ctx) => ({
      articleCount: readNumber(ctx.options.articleCount),
      articleKeys: toRawStringArray(ctx.options.articleKey).map(parseArticleKey),
    }),
    id: "experimental.trendingArticles",
    invoke: (client, request, debug) =>
      client.experimental.trendingArticles(
        asRequest<Parameters<TrendSearchClient["experimental"]["trendingArticles"]>[0]>(request),
        debug,
      ),
    options: [
      {
        description: "Article key tuple.",
        flags: "--article-key <key>",
        key: "articleKey",
        type: "string-array-raw",
      },
      {
        description: "Maximum article count.",
        flags: "--article-count <count>",
        key: "articleCount",
        type: "number",
      },
    ],
    path: ["experimental", "trending-articles"],
    requestSchema: schemas.trendingArticlesRequestSchema,
    summary: "Fetch experimental trending articles.",
  },
  {
    args: [],
    buildRequest: (ctx) => ({
      geo: readString(ctx.options.geo),
    }),
    id: "experimental.trendingRss",
    invoke: (client, request, debug) =>
      client.experimental.trendingRss(
        asRequest<Parameters<TrendSearchClient["experimental"]["trendingRss"]>[0]>(request),
        debug,
      ),
    options: [
      {
        description: "Geo code.",
        flags: "--geo <geo>",
        key: "geo",
        type: "string",
      },
    ],
    path: ["experimental", "trending-rss"],
    requestSchema: schemas.trendingRssRequestSchema,
    summary: "Fetch experimental trending RSS entries.",
  },
  {
    args: [],
    buildRequest: () => ({}),
    id: "experimental.geoPicker",
    invoke: (client, request, debug) =>
      client.experimental.geoPicker(
        asRequest<Parameters<TrendSearchClient["experimental"]["geoPicker"]>[0]>(request),
        debug,
      ),
    options: [],
    path: ["experimental", "geo-picker"],
    requestSchema: pickerRequestSchema,
    summary: "Fetch experimental geo picker.",
  },
  {
    args: [],
    buildRequest: () => ({}),
    id: "experimental.categoryPicker",
    invoke: (client, request, debug) =>
      client.experimental.categoryPicker(
        asRequest<Parameters<TrendSearchClient["experimental"]["categoryPicker"]>[0]>(request),
        debug,
      ),
    options: [],
    path: ["experimental", "category-picker"],
    requestSchema: pickerRequestSchema,
    summary: "Fetch experimental category picker.",
  },
];
