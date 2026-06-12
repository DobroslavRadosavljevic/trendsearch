import { Effect, Schema } from "effect";

import { articleKeySchema } from "./experimental-trending-now";

export const trendingArticlesRequestSchema = Schema.Struct({
  articleKeys: Schema.NonEmptyArray(articleKeySchema),
  articleCount: Schema.Int.check(
    Schema.isGreaterThan(0),
    Schema.isLessThanOrEqualTo(100)
  ).pipe(Schema.optional, Schema.withDecodingDefault(Effect.succeed(5))),
});

export const trendingArticleItemSchema = Schema.Struct({
  title: Schema.String,
  url: Schema.String,
  source: Schema.String,
  pressDate: Schema.optional(Schema.Array(Schema.Number)),
  image: Schema.optional(Schema.String),
});

export const trendingArticlesResponseSchema = Schema.Array(
  trendingArticleItemSchema
);

export type TrendingArticlesRequest = typeof trendingArticlesRequestSchema.Type;
export type TrendingArticleItem = typeof trendingArticleItemSchema.Type;
export type TrendingArticlesResponse =
  typeof trendingArticlesResponseSchema.Type;
