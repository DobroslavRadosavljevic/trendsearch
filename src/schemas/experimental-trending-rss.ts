import { Effect, Schema } from "effect";

/** Request accepted by the experimental Google Trends RSS endpoint. */
export const trendingRssRequestSchema = Schema.Struct({
  geo: Schema.NonEmptyString.pipe(
    Schema.optional,
    Schema.withDecodingDefault(Effect.succeed("US")),
  ),
});

/** News article item embedded inside one Google Trends RSS entry. */
export const trendingRssNewsItemSchema = Schema.Struct({
  picture: Schema.optional(Schema.String),
  snippet: Schema.optional(Schema.String),
  source: Schema.optional(Schema.String),
  title: Schema.NonEmptyString,
  url: Schema.NonEmptyString,
});

/** Normalized Google Trends RSS entry. */
export const trendingRssItemSchema = Schema.Struct({
  approxTraffic: Schema.optional(Schema.String),
  description: Schema.optional(Schema.String),
  link: Schema.optional(Schema.String),
  news: Schema.Array(trendingRssNewsItemSchema),
  picture: Schema.optional(Schema.String),
  pictureSource: Schema.optional(Schema.String),
  pubDate: Schema.optional(Schema.String),
  title: Schema.NonEmptyString,
});

/** Response payload returned by `experimental.trendingRss`. */
export const trendingRssResponseSchema = Schema.Array(trendingRssItemSchema);

/** Input type accepted by `experimental.trendingRss`. */
export type TrendingRssRequest = typeof trendingRssRequestSchema.Type;
/** News article linked from a Google Trends RSS entry. */
export type TrendingRssNewsItem = typeof trendingRssNewsItemSchema.Type;
/** Normalized Google Trends RSS entry. */
export type TrendingRssItem = typeof trendingRssItemSchema.Type;
/** Normalized Google Trends RSS response. */
export type TrendingRssResponse = typeof trendingRssResponseSchema.Type;
