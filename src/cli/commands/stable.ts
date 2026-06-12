import type { TrendSearchClient } from "../../client/public-types";
import type { EndpointCommandDefinition } from "./types";

import { schemas } from "../../schemas";
import { exploreLikeOptions } from "./options";
import {
  asRequest,
  buildExploreLikeRequest,
  parseArticleKey,
  readNumber,
  readString,
  toRawStringArray,
} from "./request";

/** Stable endpoint commands exposed at the CLI root. */
export const stableCommands: EndpointCommandDefinition[] = [
  {
    id: "autocomplete",
    path: ["autocomplete"],
    summary: "Autocomplete topics by keyword.",
    requestSchema: schemas.autocompleteRequestSchema,
    options: [],
    args: [{ label: "[keyword]", description: "Keyword to autocomplete." }],
    buildRequest: (ctx) => ({
      keyword: readString(ctx.positionals[0]),
    }),
    invoke: (client, request, debug) =>
      client.autocomplete(
        asRequest<Parameters<TrendSearchClient["autocomplete"]>[0]>(request),
        debug
      ),
  },
  {
    id: "explore",
    path: ["explore"],
    summary: "Fetch explore widgets.",
    requestSchema: schemas.exploreRequestSchema,
    options: exploreLikeOptions,
    args: [{ label: "[keywords...]", description: "Keyword list." }],
    buildRequest: buildExploreLikeRequest,
    invoke: (client, request, debug) =>
      client.explore(
        asRequest<Parameters<TrendSearchClient["explore"]>[0]>(request),
        debug
      ),
  },
  {
    id: "interestOverTime",
    path: ["interest-over-time"],
    summary: "Fetch interest over time.",
    requestSchema: schemas.interestOverTimeRequestSchema,
    options: exploreLikeOptions,
    args: [{ label: "[keywords...]", description: "Keyword list." }],
    buildRequest: buildExploreLikeRequest,
    invoke: (client, request, debug) =>
      client.interestOverTime(
        asRequest<Parameters<TrendSearchClient["interestOverTime"]>[0]>(
          request
        ),
        debug
      ),
  },
  {
    id: "interestByRegion",
    path: ["interest-by-region"],
    summary: "Fetch interest by region.",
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
      client.interestByRegion(
        asRequest<Parameters<TrendSearchClient["interestByRegion"]>[0]>(
          request
        ),
        debug
      ),
  },
  {
    id: "relatedQueries",
    path: ["related-queries"],
    summary: "Fetch related queries.",
    requestSchema: schemas.relatedQueriesRequestSchema,
    options: exploreLikeOptions,
    args: [{ label: "[keywords...]", description: "Keyword list." }],
    buildRequest: buildExploreLikeRequest,
    invoke: (client, request, debug) =>
      client.relatedQueries(
        asRequest<Parameters<TrendSearchClient["relatedQueries"]>[0]>(request),
        debug
      ),
  },
  {
    id: "relatedTopics",
    path: ["related-topics"],
    summary: "Fetch related topics.",
    requestSchema: schemas.relatedTopicsRequestSchema,
    options: exploreLikeOptions,
    args: [{ label: "[keywords...]", description: "Keyword list." }],
    buildRequest: buildExploreLikeRequest,
    invoke: (client, request, debug) =>
      client.relatedTopics(
        asRequest<Parameters<TrendSearchClient["relatedTopics"]>[0]>(request),
        debug
      ),
  },
  {
    id: "trendingNow",
    path: ["trending-now"],
    summary: "Fetch trending now topics.",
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
      client.trendingNow(
        asRequest<Parameters<TrendSearchClient["trendingNow"]>[0]>(request),
        debug
      ),
  },
  {
    id: "trendingArticles",
    path: ["trending-articles"],
    summary: "Fetch trending articles from article keys.",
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
      client.trendingArticles(
        asRequest<Parameters<TrendSearchClient["trendingArticles"]>[0]>(
          request
        ),
        debug
      ),
  },
];
