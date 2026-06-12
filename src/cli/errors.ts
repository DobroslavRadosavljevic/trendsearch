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
  ok: 0,
  unknown: 1,
  usage: 2,
  endpointUnavailable: 3,
  rateLimited: 4,
  transport: 5,
  schemaDrift: 6,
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
      message: usageError.message,
      details: usageError.details,
      exitCode: EXIT_CODES.usage,
    };
  }

  if (isEndpointUnavailableError(error)) {
    return {
      code: error.code,
      message: error.message,
      details: {
        endpoint: error.endpoint,
        status: error.status,
        replacements: error.replacements ?? [],
      },
      exitCode: EXIT_CODES.endpointUnavailable,
    };
  }

  if (isRateLimitError(error)) {
    return {
      code: error.code,
      message: error.message,
      details: {
        status: error.status,
        url: error.url,
        retryAfterMs: error.retryAfterMs,
      },
      exitCode: EXIT_CODES.rateLimited,
    };
  }

  if (isTransportError(error)) {
    return {
      code: error.code,
      message: error.message,
      details: {
        status: error.status,
        url: error.url,
        responseBody: error.responseBody,
      },
      exitCode: EXIT_CODES.transport,
    };
  }

  if (isSchemaValidationError(error) || isUnexpectedResponseError(error)) {
    return {
      code: error.code,
      message: error.message,
      details: isSchemaValidationError(error)
        ? {
            endpoint: error.endpoint,
            issues: error.issues,
          }
        : {
            endpoint: error.endpoint,
          },
      exitCode: EXIT_CODES.schemaDrift,
    };
  }

  if (CliError.isCliError(error)) {
    return {
      code: "USAGE_ERROR",
      message: error.message,
      details: {
        cliTag: error._tag,
      },
      exitCode: EXIT_CODES.usage,
    };
  }

  if (error instanceof Error) {
    return {
      code: "UNKNOWN_ERROR",
      message: error.message,
      exitCode: EXIT_CODES.unknown,
    };
  }

  return {
    code: "UNKNOWN_ERROR",
    message: String(error),
    exitCode: EXIT_CODES.unknown,
  };
};

/** Maps arbitrary thrown values to stable CLI error envelopes. */
export const normalizeCliError = (error: unknown): NormalizedCliError =>
  fromUnknownError(error);
