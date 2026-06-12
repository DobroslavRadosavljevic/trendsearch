import { Data } from "effect";
import { CliError } from "effect/unstable/cli";

import {
  isEndpointUnavailableError,
  isRateLimitError,
  isSchemaValidationError,
  isTransportError,
  isUnexpectedResponseError,
} from "../errors";

/** Stable CLI process exit codes. */
export const EXIT_CODES = {
  endpointUnavailable: 3,
  ok: 0,
  rateLimited: 4,
  schemaDrift: 6,
  transport: 5,
  unknown: 1,
  usage: 2,
} as const;

/** Union of all CLI exit code values. */
export type ExitCode = (typeof EXIT_CODES)[keyof typeof EXIT_CODES];

/** Error used for invalid CLI arguments, flags, input JSON, or request bodies. */
export class CliUsageError extends Data.TaggedError("CliUsageError")<{
  /** Human-readable diagnostic message. */
  readonly message: string;
  /** Optional structured details rendered in JSON/JSONL output modes. */
  readonly details?: unknown;
}> {}

/** Serialized form of an error suitable for CLI output envelopes. */
export interface NormalizedCliError {
  /** Stable machine-readable error code. */
  code: string;
  /** Human-readable error message. */
  message: string;
  /** Optional structured metadata. */
  details?: unknown;
  /** Process exit code associated with the error. */
  exitCode: ExitCode;
}

const fromUnknownError = (error: unknown): NormalizedCliError => {
  if (
    typeof error === "object" &&
    error !== null &&
    (error as { _tag?: unknown })._tag === "CliUsageError"
  ) {
    const usageError = error as CliUsageError;
    return {
      code: "USAGE_ERROR",
      details: usageError.details,
      exitCode: EXIT_CODES.usage,
      message: usageError.message,
    };
  }

  if (isEndpointUnavailableError(error)) {
    return {
      code: error.code,
      details: {
        endpoint: error.endpoint,
        replacements: error.replacements ?? [],
        status: error.status,
      },
      exitCode: EXIT_CODES.endpointUnavailable,
      message: error.message,
    };
  }

  if (isRateLimitError(error)) {
    return {
      code: error.code,
      details: {
        retryAfterMs: error.retryAfterMs,
        status: error.status,
        url: error.url,
      },
      exitCode: EXIT_CODES.rateLimited,
      message: error.message,
    };
  }

  if (isTransportError(error)) {
    return {
      code: error.code,
      details: {
        responseBody: error.responseBody,
        status: error.status,
        url: error.url,
      },
      exitCode: EXIT_CODES.transport,
      message: error.message,
    };
  }

  if (isSchemaValidationError(error) || isUnexpectedResponseError(error)) {
    return {
      code: error.code,
      details: isSchemaValidationError(error)
        ? {
            endpoint: error.endpoint,
            issues: error.issues,
          }
        : {
            endpoint: error.endpoint,
          },
      exitCode: EXIT_CODES.schemaDrift,
      message: error.message,
    };
  }

  if (CliError.isCliError(error)) {
    return {
      code: "USAGE_ERROR",
      details: {
        cliTag: error._tag,
      },
      exitCode: EXIT_CODES.usage,
      message: error.message,
    };
  }

  if (error instanceof Error) {
    return {
      code: "UNKNOWN_ERROR",
      exitCode: EXIT_CODES.unknown,
      message: error.message,
    };
  }

  return {
    code: "UNKNOWN_ERROR",
    exitCode: EXIT_CODES.unknown,
    message: String(error),
  };
};

/** Maps arbitrary thrown values to stable CLI error envelopes. */
export const normalizeCliError = (error: unknown): NormalizedCliError => fromUnknownError(error);
