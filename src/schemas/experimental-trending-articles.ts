import { Effect, Schema } from "effect";

import { articleKeySchema } from "./experimental-trending-now";

export const trendingArticlesRequestSchema = Schema.Struct({
  articleCount: Schema.Int.check(Schema.isGreaterThan(0), Schema.isLessThanOrEqualTo(100)).pipe(
    Schema.optional,
    Schema.withDecodingDefault(Effect.succeed(5)),
  ),
  articleKeys: Schema.NonEmptyArray(articleKeySchema),
});

export const trendingArticleItemSchema = Schema.Struct({
  image: Schema.optional(Schema.String),
  pressDate: Schema.optional(Schema.Array(Schema.Number)),
  source: Schema.String,
  title: Schema.String,
  url: Schema.String,
});

export const trendingArticlesResponseSchema = Schema.Array(trendingArticleItemSchema);

export type TrendingArticlesRequest = typeof trendingArticlesRequestSchema.Type;
export type TrendingArticleItem = typeof trendingArticleItemSchema.Type;
export type TrendingArticlesResponse = typeof trendingArticlesResponseSchema.Type;
