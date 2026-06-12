import { Schema } from "effect";

export const googlePropertySchema = Schema.Literals([
  "",
  "images",
  "news",
  "youtube",
  "froogle",
]);

export const resolutionSchema = Schema.Literals([
  "COUNTRY",
  "REGION",
  "CITY",
  "DMA",
]);

export const localeSchema = Schema.String.check(Schema.isMinLength(2));

export const commonRequestSchema = Schema.Struct({
  hl: Schema.optional(localeSchema),
  tz: Schema.optional(Schema.Int),
});

export const topicSchema = Schema.Struct({
  mid: Schema.String,
  title: Schema.String,
  type: Schema.String,
});

export const exploreWidgetSchema = Schema.StructWithRest(
  Schema.Struct({
    request: Schema.optional(Schema.Record(Schema.String, Schema.Unknown)),
    token: Schema.optional(Schema.String),
    id: Schema.String,
    title: Schema.optional(Schema.String),
    type: Schema.optional(Schema.String),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)]
);

export type GoogleProperty = typeof googlePropertySchema.Type;
export type Resolution = typeof resolutionSchema.Type;
export type Topic = typeof topicSchema.Type;
export type ExploreWidget = typeof exploreWidgetSchema.Type;
