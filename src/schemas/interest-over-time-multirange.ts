import { Schema } from "effect";

import { commonRequestSchema, googlePropertySchema } from "./common";

const nonEmptyString = Schema.NonEmptyString;

export const multirangeRangeSchema = Schema.Struct({
  time: nonEmptyString,
  geo: Schema.optional(nonEmptyString),
});

export const interestOverTimeMultirangeRequestSchema = Schema.Struct({
  ...commonRequestSchema.fields,
  keyword: nonEmptyString,
  ranges: Schema.NonEmptyArray(multirangeRangeSchema),
  category: Schema.optional(Schema.Int.check(Schema.isGreaterThanOrEqualTo(0))),
  property: Schema.optional(googlePropertySchema),
});

export const multirangeColumnDataSchema = Schema.StructWithRest(
  Schema.Struct({
    time: Schema.optional(Schema.String),
    formattedTime: Schema.optional(Schema.String),
    value: Schema.optional(
      Schema.Union([Schema.Number, Schema.Array(Schema.Number)])
    ),
    formattedValue: Schema.optional(
      Schema.Union([Schema.String, Schema.Array(Schema.String)])
    ),
    hasData: Schema.optional(Schema.Boolean),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)]
);

export const interestOverTimeMultirangePointSchema = Schema.StructWithRest(
  Schema.Struct({
    time: Schema.optional(Schema.String),
    formattedTime: Schema.optional(Schema.String),
    columnData: Schema.optional(Schema.Array(multirangeColumnDataSchema)),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)]
);

const multirangeDefaultSchema = Schema.StructWithRest(
  Schema.Struct({
    timelineData: Schema.Array(interestOverTimeMultirangePointSchema),
    averages: Schema.optional(Schema.Array(Schema.Number)),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)]
);

export const interestOverTimeMultirangeResponseSchema = Schema.StructWithRest(
  Schema.Struct({
    default: multirangeDefaultSchema,
  }),
  [Schema.Record(Schema.String, Schema.Unknown)]
);

export type InterestOverTimeMultirangeRequest =
  typeof interestOverTimeMultirangeRequestSchema.Type;
export type MultirangeRange = typeof multirangeRangeSchema.Type;
export type MultirangeColumnData = typeof multirangeColumnDataSchema.Type;
export type InterestOverTimeMultirangePoint =
  typeof interestOverTimeMultirangePointSchema.Type;
export type InterestOverTimeMultirangeResponse =
  typeof interestOverTimeMultirangeResponseSchema.Type;
