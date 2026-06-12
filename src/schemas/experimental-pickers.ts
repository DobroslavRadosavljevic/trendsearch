import { Schema } from "effect";

export const pickerRequestSchema = Schema.optional(
  Schema.Struct({
    hl: Schema.optional(Schema.String.check(Schema.isMinLength(2))),
  }),
);

export const pickerNodeSchema = Schema.StructWithRest(
  Schema.Struct({
    children: Schema.optional(Schema.Array(Schema.Unknown)),
    id: Schema.optional(Schema.Union([Schema.String, Schema.Number])),
    name: Schema.optional(Schema.String),
    type: Schema.optional(Schema.String),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
);

export const geoPickerResponseSchema = Schema.StructWithRest(
  Schema.Struct({
    children: Schema.optional(Schema.Array(pickerNodeSchema)),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
);

export const categoryPickerResponseSchema = Schema.StructWithRest(
  Schema.Struct({
    children: Schema.optional(Schema.Array(pickerNodeSchema)),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
);

export type GeoPickerRequest = typeof pickerRequestSchema.Type;
export type CategoryPickerRequest = typeof pickerRequestSchema.Type;
export type GeoPickerResponse = typeof geoPickerResponseSchema.Type;
export type CategoryPickerResponse = typeof categoryPickerResponseSchema.Type;
export type PickerNode = typeof pickerNodeSchema.Type;
