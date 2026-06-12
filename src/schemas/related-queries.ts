import { Schema } from "effect";

import { exploreRequestSchema } from "./explore";

export const relatedQueriesRequestSchema = exploreRequestSchema;

export const relatedQueryItemSchema = Schema.StructWithRest(
  Schema.Struct({
    formattedValue: Schema.optional(Schema.String),
    hasData: Schema.optional(Schema.Boolean),
    link: Schema.optional(Schema.String),
    query: Schema.String,
    value: Schema.Number,
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
);

const rankedQueryListSchema = Schema.StructWithRest(
  Schema.Struct({
    rankedKeyword: Schema.Array(relatedQueryItemSchema),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
);

export const relatedQueriesResponseSchema = Schema.StructWithRest(
  Schema.Struct({
    default: Schema.Struct({
      rankedList: Schema.Array(rankedQueryListSchema),
    }),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
);

export type RelatedQueriesRequest = typeof relatedQueriesRequestSchema.Type;
export type RelatedQueryItem = typeof relatedQueryItemSchema.Type;
export type RelatedQueriesResponse = typeof relatedQueriesResponseSchema.Type;
