import { Data, Predicate } from "effect";

/**
 * Error emitted when Effect Schema rejects either user input or an upstream
 * Google response.
 */
export class SchemaValidationError extends Data.TaggedError(
  "SchemaValidationError"
)<{
  /** Logical endpoint/schema name that failed validation. */
  readonly endpoint: string;
  /** Human-readable Effect Schema issue messages. */
  readonly issues: readonly string[];
  /** Original schema failure or unexpected validation exception. */
  readonly cause?: unknown;
}> {
  /** Stable machine-readable error code. */
  readonly code = "SCHEMA_VALIDATION_ERROR" as const;

  /** Human-readable diagnostic message. */
  get message(): string {
    return `Schema validation failed for endpoint '${this.endpoint}'.`;
  }
}

/** Returns true when a value is a tagged schema-validation error. */
export const isSchemaValidationError = (
  error: unknown
): error is SchemaValidationError =>
  Predicate.isTagged(error, "SchemaValidationError");
