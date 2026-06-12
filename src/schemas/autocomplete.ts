import { Schema } from "effect";

import { commonRequestSchema, topicSchema } from "./common";

export const autocompleteRequestSchema = Schema.Struct({
  ...commonRequestSchema.fields,
  keyword: Schema.NonEmptyString,
});

export const autocompleteResponseSchema = Schema.StructWithRest(
  Schema.Struct({
    default: Schema.Struct({
      topics: Schema.Array(topicSchema),
    }),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
);

export type AutocompleteRequest = typeof autocompleteRequestSchema.Type;
export type AutocompleteResponse = typeof autocompleteResponseSchema.Type;
