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
    args: [{ description: "Keyword to autocomplete.", label: "[keyword]" }],
    buildRequest: (ctx) => ({
      keyword: readString(ctx.positionals[0]),
    }),
    id: "autocomplete",
    invoke: (client, request, debug) =>
      client.autocomplete(
        asRequest<Parameters<TrendSearchClient["autocomplete"]>[0]>(request),
        debug,
      ),
    options: [],
    path: ["autocomplete"],
    requestSchema: schemas.autocompleteRequestSchema,
    summary: "Autocomplete topics by keyword.",
  },
  {
    args: [{ description: "Keyword list.", label: "[keywords...]" }],
    buildRequest: buildExploreLikeRequest,
    id: "explore",
    invoke: (client, request, debug) =>
      client.explore(asRequest<Parameters<TrendSearchClient["explore"]>[0]>(request), debug),
    options: exploreLikeOptions,
    path: ["explore"],
    requestSchema: schemas.exploreRequestSchema,
    summary: "Fetch explore widgets.",
  },
  {
    args: [{ description: "Keyword list.", label: "[keywords...]" }],
    buildRequest: buildExploreLikeRequest,
    id: "interestOverTime",
    invoke: (client, request, debug) =>
      client.interestOverTime(
        asRequest<Parameters<TrendSearchClient["interestOverTime"]>[0]>(request),
        debug,
      ),
    options: exploreLikeOptions,
    path: ["interest-over-time"],
    requestSchema: schemas.interestOverTimeRequestSchema,
    summary: "Fetch interest over time.",
  },
  {
    args: [{ description: "Keyword list.", label: "[keywords...]" }],
    buildRequest: (ctx) => ({
      ...(buildExploreLikeRequest(ctx) as Record<string, unknown>),
      resolution: readString(ctx.options.resolution),
    }),
    id: "interestByRegion",
    invoke: (client, request, debug) =>
      client.interestByRegion(
        asRequest<Parameters<TrendSearchClient["interestByRegion"]>[0]>(request),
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
    path: ["interest-by-region"],
    requestSchema: schemas.interestByRegionRequestSchema,
    summary: "Fetch interest by region.",
  },
  {
    args: [{ description: "Keyword list.", label: "[keywords...]" }],
    buildRequest: buildExploreLikeRequest,
    id: "relatedQueries",
    invoke: (client, request, debug) =>
      client.relatedQueries(
        asRequest<Parameters<TrendSearchClient["relatedQueries"]>[0]>(request),
        debug,
      ),
    options: exploreLikeOptions,
    path: ["related-queries"],
    requestSchema: schemas.relatedQueriesRequestSchema,
    summary: "Fetch related queries.",
  },
  {
    args: [{ description: "Keyword list.", label: "[keywords...]" }],
    buildRequest: buildExploreLikeRequest,
    id: "relatedTopics",
    invoke: (client, request, debug) =>
      client.relatedTopics(
        asRequest<Parameters<TrendSearchClient["relatedTopics"]>[0]>(request),
        debug,
      ),
    options: exploreLikeOptions,
    path: ["related-topics"],
    requestSchema: schemas.relatedTopicsRequestSchema,
    summary: "Fetch related topics.",
  },
  {
    args: [],
    buildRequest: (ctx) => ({
      geo: readString(ctx.options.geo),
      hours: readNumber(ctx.options.hours),
      language: readString(ctx.options.language),
    }),
    id: "trendingNow",
    invoke: (client, request, debug) =>
      client.trendingNow(
        asRequest<Parameters<TrendSearchClient["trendingNow"]>[0]>(request),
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
    path: ["trending-now"],
    requestSchema: schemas.trendingNowRequestSchema,
    summary: "Fetch trending now topics.",
  },
  {
    args: [],
    buildRequest: (ctx) => ({
      articleCount: readNumber(ctx.options.articleCount),
      articleKeys: toRawStringArray(ctx.options.articleKey).map(parseArticleKey),
    }),
    id: "trendingArticles",
    invoke: (client, request, debug) =>
      client.trendingArticles(
        asRequest<Parameters<TrendSearchClient["trendingArticles"]>[0]>(request),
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
    path: ["trending-articles"],
    requestSchema: schemas.trendingArticlesRequestSchema,
    summary: "Fetch trending articles from article keys.",
  },
];
