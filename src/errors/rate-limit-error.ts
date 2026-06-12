import { Data, Predicate } from "effect";

/** Error emitted when Google Trends responds with HTTP 429. */
export class RateLimitError extends Data.TaggedError("RateLimitError")<{
  /** Request URL that was rate limited. */
  readonly url: string;
  /** HTTP status, normally `429`. */
  readonly status?: number;
  /** Server-provided retry delay in milliseconds, when present. */
  readonly retryAfterMs?: number;
  /** Human-readable diagnostic message. */
  readonly message: string;
}> {
  /** Stable machine-readable error code. */
  readonly code = "RATE_LIMIT_ERROR" as const;
}

/** Returns true when a value is a tagged rate-limit error. */
export const isRateLimitError = (error: unknown): error is RateLimitError =>
  Predicate.isTagged(error, "RateLimitError");
