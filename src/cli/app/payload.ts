import { Schema, SchemaIssue } from "effect";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { text as readStreamText } from "node:stream/consumers";

import type { EndpointCommandDefinition } from "../commands";

import { CliUsageError } from "../errors";

const readStdin = (stdin: NodeJS.ReadableStream): Promise<string> => {
  if ("setEncoding" in stdin && typeof stdin.setEncoding === "function") {
    stdin.setEncoding("utf-8");
  }

  return readStreamText(stdin);
};

/** Parses a JSON CLI payload into unknown data. */
export const parseJsonInput = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    throw new CliUsageError({
      details: { input: text },
      message: "Invalid JSON input payload.",
    });
  }
};

/** Loads JSON payload input from a string, file path, or stdin marker. */
export const loadInputPayload = async (args: {
  input: string;
  stdin: NodeJS.ReadableStream;
}): Promise<unknown> => {
  if (args.input === "-") {
    const value = await readStdin(args.stdin);
    return parseJsonInput(value);
  }

  if (existsSync(args.input)) {
    const value = await readFile(args.input, "utf-8");
    return parseJsonInput(value);
  }

  return parseJsonInput(args.input);
};

/** Applies common locale/timezone defaults without overriding request values. */
export const withCommonRequestDefaults = (args: {
  request: unknown;
  hl?: string;
  tz?: number;
}): unknown => {
  const shouldApplyCommon = args.hl !== undefined || args.tz !== undefined;
  if (!shouldApplyCommon) {
    return args.request;
  }

  const base = args.request;
  if (base === undefined || base === null) {
    const requestDefaults: Record<string, unknown> = {};
    if (args.hl !== undefined) {
      requestDefaults.hl = args.hl;
    }
    if (args.tz !== undefined) {
      requestDefaults.tz = args.tz;
    }
    return requestDefaults;
  }

  if (typeof base !== "object" || Array.isArray(base)) {
    return base;
  }

  const draft = { ...(base as Record<string, unknown>) };

  if (args.hl !== undefined && draft.hl === undefined) {
    draft.hl = args.hl;
  }
  if (args.tz !== undefined && draft.tz === undefined) {
    draft.tz = args.tz;
  }

  return draft;
};

const formatSchemaIssue = SchemaIssue.makeFormatterDefault();

const toValidationIssues = (error: Schema.SchemaError): string[] => [
  formatSchemaIssue(error.issue),
];

/** Validates an endpoint CLI request against its Effect schema. */
export const parseRequestWithSchema = (args: {
  definition: EndpointCommandDefinition;
  request: unknown;
}): unknown => {
  try {
    const decode = Schema.decodeUnknownSync(args.definition.requestSchema, {
      errors: "all",
      onExcessProperty: "error",
    });
    return decode(args.request);
  } catch (error) {
    if (Schema.isSchemaError(error)) {
      throw new CliUsageError({
        details: {
          endpoint: args.definition.path.join(" "),
          issues: toValidationIssues(error),
        },
        message: "Request validation failed.",
      });
    }

    throw error;
  }
};
