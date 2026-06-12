import type { ArticleKey } from "../../schemas";
import type { BuildRequestContext } from "./types";

import { CliUsageError } from "../errors";

/** Casts manifest request payloads to the concrete client method input type. */
export const asRequest = <T>(value: unknown): T => value as T;

/** Reads a non-empty string from parsed CLI input. */
export const readString = (value: unknown): string | undefined =>
  typeof value === "string" && value.length > 0 ? value : undefined;

/** Reads a finite number from parsed CLI input. */
export const readNumber = (value: unknown): number | undefined => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value !== "string") {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

/** Reads a date-like CLI value, preserving non-numeric date strings. */
export const readDateLike = (value: unknown): number | string | undefined => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return undefined;
  }

  if (/^\d+$/u.test(trimmed)) {
    const parsed = Number(trimmed);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return trimmed;
};

/** Reads comma-separated or repeated string values. */
export const toStringArray = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value
      .filter((item): item is string => typeof item === "string")
      .flatMap((item) =>
        item
          .split(",")
          .map((part) => part.trim())
          .filter((part) => part.length > 0),
      );
  }

  if (typeof value === "string") {
    return value
      .split(",")
      .map((part) => part.trim())
      .filter((part) => part.length > 0);
  }

  return [];
};

/** Reads repeated string values without comma splitting. */
export const toRawStringArray = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }

  if (typeof value === "string") {
    return [value];
  }

  return [];
};

/** Converts one or many geo values into the request shape used by schemas. */
export const withGeo = (values: string[]): string | string[] | undefined => {
  if (values.length === 0) {
    return undefined;
  }

  if (values.length === 1) {
    return values[0];
  }

  return values;
};

/** Parses the article key tuple accepted by trending-article commands. */
export const parseArticleKey = (value: string): ArticleKey => {
  const trimmed = value.trim();
  if (trimmed.startsWith("[")) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed) as unknown;
    } catch {
      throw new CliUsageError({
        details: { value },
        message: `Invalid article key JSON: ${value}`,
      });
    }

    if (
      Array.isArray(parsed) &&
      parsed.length === 3 &&
      typeof parsed[0] === "number" &&
      typeof parsed[1] === "string" &&
      parsed[1].trim().length > 0 &&
      typeof parsed[2] === "string" &&
      parsed[2].trim().length > 0
    ) {
      return [parsed[0], parsed[1], parsed[2]];
    }

    throw new CliUsageError({
      details: { value },
      message: `Invalid article key JSON: ${value}`,
    });
  }

  const parts = trimmed.split(",").map((part) => part.trim());
  if (parts.length !== 3) {
    throw new CliUsageError({
      details: { value },
      message: `Invalid article key: ${value}`,
    });
  }

  const index = Number(parts[0]);
  if (!Number.isFinite(index)) {
    throw new CliUsageError({
      details: { value },
      message: `Invalid article key index: ${parts[0]}`,
    });
  }

  if ((parts[1] ?? "").length === 0 || (parts[2] ?? "").length === 0) {
    throw new CliUsageError({
      details: { value },
      message: `Invalid article key: tuple string fields cannot be empty.`,
    });
  }

  return [index, parts[1] ?? "", parts[2] ?? ""];
};

/** Builds the shared request shape used by explore-derived commands. */
export const buildExploreLikeRequest = (ctx: BuildRequestContext): unknown => {
  const keywords = toStringArray(ctx.positionals[0]);
  return {
    category: readNumber(ctx.options.category),
    geo: withGeo(toStringArray(ctx.options.geo)),
    keywords,
    property: readString(ctx.options.property),
    time: readString(ctx.options.time),
  };
};

/** Builds the request shape for Google Trends multi-range widgets. */
export const buildMultirangeRequest = (ctx: BuildRequestContext): unknown => ({
  category: readNumber(ctx.options.category),
  keyword: readString(ctx.positionals[0]),
  property: readString(ctx.options.property),
  ranges: toStringArray(ctx.options.ranges).map((time) => ({ time })),
});
