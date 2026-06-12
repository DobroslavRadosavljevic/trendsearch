import { Data, Predicate } from "effect";

/**
 * Error emitted for network failures, non-retryable HTTP failures, timeouts, and
 * invalid JSON responses.
 */
export class TransportError extends Data.TaggedError("TransportError")<{
  /** Human-readable diagnostic message. */
  readonly message: string;
  /** Request URL associated with the failure. */
  readonly url: string;
  /** HTTP status when a response was received. */
  readonly status?: number;
  /** Truncated response body captured for diagnostics, when available. */
  readonly responseBody?: string;
  /** Original lower-level failure when this error wraps one. */
  readonly cause?: unknown;
}> {
  /** Stable machine-readable error code. */
  readonly code = "TRANSPORT_ERROR" as const;
}

/** Returns true when a value is a tagged transport error. */
export const isTransportError = (error: unknown): error is TransportError =>
  Predicate.isTagged(error, "TransportError");
