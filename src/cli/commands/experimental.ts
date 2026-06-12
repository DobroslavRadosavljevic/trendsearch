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
    id: "experimental.interestOverTimeMultirange",
    path: ["experimental", "interest-over-time-multirange"],
    summary: "Fetch experimental interest over time (multirange).",
    requestSchema: schemas.interestOverTimeMultirangeRequestSchema,
    options: [
      ...exploreLikeOptions.filter((option) => option.key !== "time"),
      {
        key: "ranges",
        flags: "--ranges <ranges>",
        description: "Comma-separated time ranges.",
        type: "string-array",
      },
    ],
    args: [{ label: "[keyword]", description: "Keyword." }],
    buildRequest: buildMultirangeRequest,
    invoke: (client, request, debug) =>
      client.experimental.interestOverTimeMultirange(
        asRequest<
          Parameters<
            TrendSearchClient["experimental"]["interestOverTimeMultirange"]
          >[0]
        >(request),
        debug
      ),
  },
  {
    id: "experimental.interestOverTimeCsv",
    path: ["experimental", "interest-over-time-csv"],
    summary: "Fetch experimental interest over time CSV.",
    requestSchema: schemas.interestOverTimeRequestSchema,
    options: exploreLikeOptions,
    args: [{ label: "[keywords...]", description: "Keyword list." }],
    buildRequest: buildExploreLikeRequest,
    invoke: (client, request, debug) =>
      client.experimental.interestOverTimeCsv(
        asRequest<
          Parameters<
            TrendSearchClient["experimental"]["interestOverTimeCsv"]
          >[0]
        >(request),
        debug
      ),
  },
  {
    id: "experimental.interestOverTimeMultirangeCsv",
    path: ["experimental", "interest-over-time-multirange-csv"],
    summary: "Fetch experimental interest over time multirange CSV.",
    requestSchema: schemas.interestOverTimeMultirangeRequestSchema,
    options: [
      ...exploreLikeOptions.filter((option) => option.key !== "time"),
      {
        key: "ranges",
        flags: "--ranges <ranges>",
        description: "Comma-separated time ranges.",
        type: "string-array",
      },
    ],
    args: [{ label: "[keyword]", description: "Keyword." }],
    buildRequest: buildMultirangeRequest,
    invoke: (client, request, debug) =>
      client.experimental.interestOverTimeMultirangeCsv(
        asRequest<
          Parameters<
            TrendSearchClient["experimental"]["interestOverTimeMultirangeCsv"]
          >[0]
        >(request),
        debug
      ),
  },
  {
    id: "experimental.interestByRegionCsv",
    path: ["experimental", "interest-by-region-csv"],
    summary: "Fetch experimental interest by region CSV.",
    requestSchema: schemas.interestByRegionRequestSchema,
    options: [
      ...exploreLikeOptions,
      {
        key: "resolution",
        flags: "--resolution <resolution>",
        description: "Geo resolution (COUNTRY, REGION, CITY, DMA).",
        type: "string",
        choices: ["COUNTRY", "REGION", "CITY", "DMA"],
      },
    ],
    args: [{ label: "[keywords...]", description: "Keyword list." }],
    buildRequest: (ctx) => ({
      ...(buildExploreLikeRequest(ctx) as Record<string, unknown>),
      resolution: readString(ctx.options.resolution),
    }),
    invoke: (client, request, debug) =>
      client.experimental.interestByRegionCsv(
        asRequest<
          Parameters<
            TrendSearchClient["experimental"]["interestByRegionCsv"]
          >[0]
        >(request),
        debug
      ),
  },
  {
    id: "experimental.relatedQueriesCsv",
    path: ["experimental", "related-queries-csv"],
    summary: "Fetch experimental related queries CSV.",
    requestSchema: schemas.relatedQueriesRequestSchema,
    options: exploreLikeOptions,
    args: [{ label: "[keywords...]", description: "Keyword list." }],
    buildRequest: buildExploreLikeRequest,
    invoke: (client, request, debug) =>
      client.experimental.relatedQueriesCsv(
        asRequest<
          Parameters<TrendSearchClient["experimental"]["relatedQueriesCsv"]>[0]
        >(request),
        debug
      ),
  },
  {
    id: "experimental.relatedTopicsCsv",
    path: ["experimental", "related-topics-csv"],
    summary: "Fetch experimental related topics CSV.",
    requestSchema: schemas.relatedTopicsRequestSchema,
    options: exploreLikeOptions,
    args: [{ label: "[keywords...]", description: "Keyword list." }],
    buildRequest: buildExploreLikeRequest,
    invoke: (client, request, debug) =>
      client.experimental.relatedTopicsCsv(
        asRequest<
          Parameters<TrendSearchClient["experimental"]["relatedTopicsCsv"]>[0]
        >(request),
        debug
      ),
  },
  {
    id: "experimental.trendingNow",
    path: ["experimental", "trending-now"],
    summary: "Fetch experimental trending now topics.",
    requestSchema: schemas.trendingNowRequestSchema,
    options: [
      {
        key: "geo",
        flags: "--geo <geo>",
        description: "Geo code.",
        type: "string",
      },
      {
        key: "language",
        flags: "--language <language>",
        description: "Language code.",
        type: "string",
      },
      {
        key: "hours",
        flags: "--hours <hours>",
        description: "Window in hours.",
        type: "number",
      },
    ],
    args: [],
    buildRequest: (ctx) => ({
      geo: readString(ctx.options.geo),
      language: readString(ctx.options.language),
      hours: readNumber(ctx.options.hours),
    }),
    invoke: (client, request, debug) =>
      client.experimental.trendingNow(
        asRequest<
          Parameters<TrendSearchClient["experimental"]["trendingNow"]>[0]
        >(request),
        debug
      ),
  },
  {
    id: "experimental.trendingArticles",
    path: ["experimental", "trending-articles"],
    summary: "Fetch experimental trending articles.",
    requestSchema: schemas.trendingArticlesRequestSchema,
    options: [
      {
        key: "articleKey",
        flags: "--article-key <key>",
        description: "Article key tuple.",
        type: "string-array-raw",
      },
      {
        key: "articleCount",
        flags: "--article-count <count>",
        description: "Maximum article count.",
        type: "number",
      },
    ],
    args: [],
    buildRequest: (ctx) => ({
      articleKeys: toRawStringArray(ctx.options.articleKey).map(
        parseArticleKey
      ),
      articleCount: readNumber(ctx.options.articleCount),
    }),
    invoke: (client, request, debug) =>
      client.experimental.trendingArticles(
        asRequest<
          Parameters<TrendSearchClient["experimental"]["trendingArticles"]>[0]
        >(request),
        debug
      ),
  },
  {
    id: "experimental.trendingRss",
    path: ["experimental", "trending-rss"],
    summary: "Fetch experimental trending RSS entries.",
    requestSchema: schemas.trendingRssRequestSchema,
    options: [
      {
        key: "geo",
        flags: "--geo <geo>",
        description: "Geo code.",
        type: "string",
      },
    ],
    args: [],
    buildRequest: (ctx) => ({
      geo: readString(ctx.options.geo),
    }),
    invoke: (client, request, debug) =>
      client.experimental.trendingRss(
        asRequest<
          Parameters<TrendSearchClient["experimental"]["trendingRss"]>[0]
        >(request),
        debug
      ),
  },
  {
    id: "experimental.geoPicker",
    path: ["experimental", "geo-picker"],
    summary: "Fetch experimental geo picker.",
    requestSchema: pickerRequestSchema,
    options: [],
    args: [],
    buildRequest: () => ({}),
    invoke: (client, request, debug) =>
      client.experimental.geoPicker(
        asRequest<
          Parameters<TrendSearchClient["experimental"]["geoPicker"]>[0]
        >(request),
        debug
      ),
  },
  {
    id: "experimental.categoryPicker",
    path: ["experimental", "category-picker"],
    summary: "Fetch experimental category picker.",
    requestSchema: pickerRequestSchema,
    options: [],
    args: [],
    buildRequest: () => ({}),
    invoke: (client, request, debug) =>
      client.experimental.categoryPicker(
        asRequest<
          Parameters<TrendSearchClient["experimental"]["categoryPicker"]>[0]
        >(request),
        debug
      ),
  },
];
