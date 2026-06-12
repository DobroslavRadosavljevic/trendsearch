import { Predicate } from "effect";

/** Stable machine-readable package error codes. */
export type TrendSearchErrorCode =
  | "ENDPOINT_UNAVAILABLE_ERROR"
  | "RATE_LIMIT_ERROR"
  | "SCHEMA_VALIDATION_ERROR"
  | "TRANSPORT_ERROR"
  | "UNEXPECTED_RESPONSE_ERROR";

/** Tags used by Effect-native trendsearch errors. */
export type TrendSearchErrorTag =
  | "EndpointUnavailableError"
  | "RateLimitError"
  | "SchemaValidationError"
  | "TransportError"
  | "UnexpectedResponseError";

/** Shared structural shape for every intentionally emitted package error. */
export interface TrendSearchError {
  /** Effect tag used by `Effect.catchTag` and structural narrowing. */
  readonly _tag: TrendSearchErrorTag;
  /** Human-readable diagnostic message. */
  readonly message: string;
  /** Stable machine-readable error code. */
  readonly code: TrendSearchErrorCode;
}

const trendSearchErrorTags = new Set<string>([
  "EndpointUnavailableError",
  "RateLimitError",
  "SchemaValidationError",
  "TransportError",
  "UnexpectedResponseError",
]);

/** Returns true when a value is one of trendsearch's tagged Effect errors. */
export const isTrendSearchError = (error: unknown): error is TrendSearchError =>
  typeof (error as { _tag?: unknown })._tag === "string" &&
  trendSearchErrorTags.has((error as { _tag: string })._tag) &&
  Predicate.isTagged(error, (error as { _tag: TrendSearchErrorTag })._tag);
