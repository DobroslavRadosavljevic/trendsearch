import { Schema } from "effect";

import { topicSchema } from "./common";
import { exploreRequestSchema } from "./explore";

export const relatedTopicsRequestSchema = exploreRequestSchema;

export const relatedTopicItemSchema = Schema.StructWithRest(
  Schema.Struct({
    formattedValue: Schema.optional(Schema.String),
    hasData: Schema.optional(Schema.Boolean),
    link: Schema.optional(Schema.String),
    topic: topicSchema,
    value: Schema.Union([Schema.Number, Schema.String]),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
);

const rankedTopicListSchema = Schema.StructWithRest(
  Schema.Struct({
    rankedKeyword: Schema.Array(relatedTopicItemSchema),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
);

export const relatedTopicsResponseSchema = Schema.StructWithRest(
  Schema.Struct({
    default: Schema.Struct({
      rankedList: Schema.Array(rankedTopicListSchema),
    }),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
);

export type RelatedTopicsRequest = typeof relatedTopicsRequestSchema.Type;
export type RelatedTopicItem = typeof relatedTopicItemSchema.Type;
export type RelatedTopicsResponse = typeof relatedTopicsResponseSchema.Type;
