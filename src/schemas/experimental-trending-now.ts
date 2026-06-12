import { Effect, Schema } from "effect";

export const articleKeySchema = Schema.Tuple([Schema.Number, Schema.String, Schema.String]);

export const trendingNowRequestSchema = Schema.Struct({
  geo: Schema.NonEmptyString.pipe(
    Schema.optional,
    Schema.withDecodingDefault(Effect.succeed("US")),
  ),
  hours: Schema.Literals([4, 24, 48, 168]).pipe(
    Schema.optional,
    Schema.withDecodingDefault(Effect.succeed(24)),
  ),
  language: Schema.String.check(Schema.isMinLength(2)).pipe(
    Schema.optional,
    Schema.withDecodingDefault(Effect.succeed("en")),
  ),
});

export const trendingNowItemSchema = Schema.Struct({
  activeTime: Schema.String,
  articleKeys: Schema.Array(articleKeySchema),
  keyword: Schema.String,
  relatedKeywords: Schema.Array(Schema.String),
  traffic: Schema.Number,
  trafficGrowthRate: Schema.Number,
});

export const trendingNowResponseSchema = Schema.Array(trendingNowItemSchema);

export type ArticleKey = typeof articleKeySchema.Type;
export type TrendingNowRequest = typeof trendingNowRequestSchema.Type;
export type TrendingNowItem = typeof trendingNowItemSchema.Type;
export type TrendingNowResponse = typeof trendingNowResponseSchema.Type;
