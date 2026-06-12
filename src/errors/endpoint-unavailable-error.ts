import { Data, Predicate } from "effect";

/**
 * Error emitted for legacy Google routes that are known to be intermittently or
 * permanently unavailable.
 */
export class EndpointUnavailableError extends Data.TaggedError(
  "EndpointUnavailableError"
)<{
  /** Logical endpoint name. */
  readonly endpoint: string;
  /** HTTP status returned by Google, when known. */
  readonly status?: number;
  /** Suggested replacement endpoint names. */
  readonly replacements?: readonly string[];
}> {
  /** Stable machine-readable error code. */
  readonly code = "ENDPOINT_UNAVAILABLE_ERROR" as const;

  /** Human-readable diagnostic message. */
  get message(): string {
    const replacementHint =
      (this.replacements ?? []).length > 0
        ? ` Use '${(this.replacements ?? []).join("', '")}' instead.`
        : "";

    return `Endpoint '${this.endpoint}' is unavailable${this.status ? ` (HTTP ${this.status})` : ""}.${replacementHint}`;
  }
}

/** Returns true when a value is a tagged endpoint-unavailable error. */
export const isEndpointUnavailableError = (
  error: unknown
): error is EndpointUnavailableError =>
  Predicate.isTagged(error, "EndpointUnavailableError");
