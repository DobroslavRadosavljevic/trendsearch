import { Schema } from "effect";

import {
  commonRequestSchema,
  exploreWidgetSchema,
  googlePropertySchema,
} from "./common";

const nonEmptyString = Schema.NonEmptyString;

export const exploreRequestSchema = Schema.Struct({
  ...commonRequestSchema.fields,
  keywords: Schema.NonEmptyArray(nonEmptyString),
  geo: Schema.optional(
    Schema.Union([nonEmptyString, Schema.NonEmptyArray(nonEmptyString)])
  ),
  time: Schema.optional(nonEmptyString),
  category: Schema.optional(Schema.Int.check(Schema.isGreaterThanOrEqualTo(0))),
  property: Schema.optional(googlePropertySchema),
});

export const exploreResponseSchema = Schema.StructWithRest(
  Schema.Struct({
    widgets: Schema.Array(exploreWidgetSchema),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)]
);

export type ExploreRequest = typeof exploreRequestSchema.Type;
export type ExploreResponse = typeof exploreResponseSchema.Type;
