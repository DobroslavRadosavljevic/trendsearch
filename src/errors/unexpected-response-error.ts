import { Data, Predicate } from "effect";

/** Error emitted when a response is syntactically valid but missing expected data. */
export class UnexpectedResponseError extends Data.TaggedError(
  "UnexpectedResponseError"
)<{
  /** Logical endpoint name that observed the unexpected shape. */
  readonly endpoint: string;
  /** Human-readable diagnostic message. */
  readonly message: string;
  /** Original lower-level failure when this error wraps one. */
  readonly cause?: unknown;
}> {
  /** Stable machine-readable error code. */
  readonly code = "UNEXPECTED_RESPONSE_ERROR" as const;
}

/** Returns true when a value is a tagged unexpected-response error. */
export const isUnexpectedResponseError = (
  error: unknown
): error is UnexpectedResponseError =>
  Predicate.isTagged(error, "UnexpectedResponseError");
