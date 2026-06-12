import { Schema } from "effect";

import { resolutionSchema } from "./common";
import { exploreRequestSchema } from "./explore";

export const interestByRegionRequestSchema = Schema.Struct({
  ...exploreRequestSchema.fields,
  resolution: Schema.optional(resolutionSchema),
});

export const geoMapDataSchema = Schema.StructWithRest(
  Schema.Struct({
    coordinates: Schema.optional(
      Schema.Struct({
        lat: Schema.Number,
        lng: Schema.Number,
      }),
    ),
    formattedValue: Schema.optional(Schema.Array(Schema.String)),
    geoCode: Schema.optional(Schema.String),
    geoName: Schema.String,
    hasData: Schema.optional(Schema.Array(Schema.Boolean)),
    maxValueIndex: Schema.optional(Schema.Number),
    value: Schema.Array(Schema.Number),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
);

export const interestByRegionResponseSchema = Schema.StructWithRest(
  Schema.Struct({
    default: Schema.Struct({
      geoMapData: Schema.Array(geoMapDataSchema),
    }),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
);

export type InterestByRegionRequest = typeof interestByRegionRequestSchema.Type;
export type GeoMapData = typeof geoMapDataSchema.Type;
export type InterestByRegionResponse = typeof interestByRegionResponseSchema.Type;
