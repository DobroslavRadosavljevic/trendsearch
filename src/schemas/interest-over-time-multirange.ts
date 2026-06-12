import { Schema } from "effect";

import { commonRequestSchema, googlePropertySchema } from "./common";

const nonEmptyString = Schema.NonEmptyString;

export const multirangeRangeSchema = Schema.Struct({
  geo: Schema.optional(nonEmptyString),
  time: nonEmptyString,
});

export const interestOverTimeMultirangeRequestSchema = Schema.Struct({
  ...commonRequestSchema.fields,
  category: Schema.optional(Schema.Int.check(Schema.isGreaterThanOrEqualTo(0))),
  keyword: nonEmptyString,
  property: Schema.optional(googlePropertySchema),
  ranges: Schema.NonEmptyArray(multirangeRangeSchema),
});

export const multirangeColumnDataSchema = Schema.StructWithRest(
  Schema.Struct({
    formattedTime: Schema.optional(Schema.String),
    formattedValue: Schema.optional(Schema.Union([Schema.String, Schema.Array(Schema.String)])),
    hasData: Schema.optional(Schema.Boolean),
    time: Schema.optional(Schema.String),
    value: Schema.optional(Schema.Union([Schema.Number, Schema.Array(Schema.Number)])),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
);

export const interestOverTimeMultirangePointSchema = Schema.StructWithRest(
  Schema.Struct({
    columnData: Schema.optional(Schema.Array(multirangeColumnDataSchema)),
    formattedTime: Schema.optional(Schema.String),
    time: Schema.optional(Schema.String),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
);

const multirangeDefaultSchema = Schema.StructWithRest(
  Schema.Struct({
    averages: Schema.optional(Schema.Array(Schema.Number)),
    timelineData: Schema.Array(interestOverTimeMultirangePointSchema),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
);

export const interestOverTimeMultirangeResponseSchema = Schema.StructWithRest(
  Schema.Struct({
    default: multirangeDefaultSchema,
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
);

export type InterestOverTimeMultirangeRequest = typeof interestOverTimeMultirangeRequestSchema.Type;
export type MultirangeRange = typeof multirangeRangeSchema.Type;
export type MultirangeColumnData = typeof multirangeColumnDataSchema.Type;
export type InterestOverTimeMultirangePoint = typeof interestOverTimeMultirangePointSchema.Type;
export type InterestOverTimeMultirangeResponse =
  typeof interestOverTimeMultirangeResponseSchema.Type;
