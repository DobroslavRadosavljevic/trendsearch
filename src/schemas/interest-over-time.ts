import { Schema } from "effect";

import { exploreRequestSchema } from "./explore";

export const interestOverTimeRequestSchema = exploreRequestSchema;

export const interestOverTimePointSchema = Schema.StructWithRest(
  Schema.Struct({
    time: Schema.String,
    formattedTime: Schema.optional(Schema.String),
    formattedAxisTime: Schema.optional(Schema.String),
    value: Schema.Array(Schema.Number),
    formattedValue: Schema.optional(
      Schema.Array(Schema.Union([Schema.String, Schema.Number]))
    ),
    hasData: Schema.optional(Schema.Array(Schema.Boolean)),
    isPartial: Schema.optional(Schema.Union([Schema.Boolean, Schema.String])),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)]
);

export const interestOverTimeResponseSchema = Schema.StructWithRest(
  Schema.Struct({
    default: Schema.Struct({
      timelineData: Schema.Array(interestOverTimePointSchema),
    }),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)]
);

export type InterestOverTimeRequest = typeof interestOverTimeRequestSchema.Type;
export type InterestOverTimePoint = typeof interestOverTimePointSchema.Type;
export type InterestOverTimeResponse =
  typeof interestOverTimeResponseSchema.Type;
