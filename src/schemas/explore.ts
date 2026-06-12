import { Schema } from "effect";

import { commonRequestSchema, exploreWidgetSchema, googlePropertySchema } from "./common";

const nonEmptyString = Schema.NonEmptyString;

export const exploreRequestSchema = Schema.Struct({
  ...commonRequestSchema.fields,
  category: Schema.optional(Schema.Int.check(Schema.isGreaterThanOrEqualTo(0))),
  geo: Schema.optional(Schema.Union([nonEmptyString, Schema.NonEmptyArray(nonEmptyString)])),
  keywords: Schema.NonEmptyArray(nonEmptyString),
  property: Schema.optional(googlePropertySchema),
  time: Schema.optional(nonEmptyString),
});

export const exploreResponseSchema = Schema.StructWithRest(
  Schema.Struct({
    widgets: Schema.Array(exploreWidgetSchema),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
);

export type ExploreRequest = typeof exploreRequestSchema.Type;
export type ExploreResponse = typeof exploreResponseSchema.Type;
