import { Schema, SchemaIssue } from "effect";

import { SchemaValidationError } from "../../errors";

const formatIssue = SchemaIssue.makeFormatterDefault();

const toIssues = (error: Schema.SchemaError): string[] => [
  formatIssue(error.issue),
];

/**
 * Decodes unknown input with Effect Schema and wraps schema errors in the
 * package error taxonomy.
 */
export const validateSchema = <TSchema extends Schema.Top>(args: {
  endpoint: string;
  schema: TSchema & Schema.Decoder<unknown>;
  data: unknown;
}): TSchema["Type"] => {
  try {
    return Schema.decodeUnknownSync(args.schema, {
      errors: "all",
      onExcessProperty: args.endpoint.endsWith(".request")
        ? "error"
        : "preserve",
    })(args.data);
  } catch (error) {
    if (error instanceof Schema.SchemaError) {
      throw new SchemaValidationError({
        endpoint: args.endpoint,
        issues: toIssues(error),
        cause: error,
      });
    }

    throw new SchemaValidationError({
      endpoint: args.endpoint,
      issues: [error instanceof Error ? error.message : String(error)],
      cause: error,
    });
  }
};
