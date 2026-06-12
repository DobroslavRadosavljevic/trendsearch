import type { EndpointDebugOptions } from "../../client/public-types";

import { validateSchema } from "../../core/http/validate-schema";
import { UnexpectedResponseError } from "../../errors";
import { extractBatchexecutePayload } from "../../parsers/parse-batchexecute";
import {
  trendingNowItemSchema,
  trendingNowRequestSchema,
  trendingNowResponseSchema,
} from "../../schemas";
import type { ArticleKey, TrendingNowItem, TrendingNowResponse } from "../../schemas";
import { withOptionalRaw } from "../shared";
import type { EndpointContext, EndpointResultWithRaw } from "../shared";
import { findDeepArrays } from "../utils";

interface EndpointNames {
  request: string;
  response: string;
  transport: string;
}

const stableNames: EndpointNames = {
  request: "trendingNow.request",
  response: "trendingNow.response",
  transport: "trendingNow",
};

const experimentalNames: EndpointNames = {
  request: "experimental.trendingNow.request",
  response: "experimental.trendingNow.response",
  transport: "experimental.trendingNow",
};

const isArticleKey = (value: unknown): value is ArticleKey =>
  Array.isArray(value) &&
  value.length === 3 &&
  typeof value[0] === "number" &&
  typeof value[1] === "string" &&
  typeof value[2] === "string";

const isTrendingRow = (value: unknown): value is unknown[] =>
  Array.isArray(value) &&
  typeof value[0] === "string" &&
  value.length > 8 &&
  (typeof value[6] === "number" || typeof value[6] === "string");

const isTrendingRows = (value: unknown[]): value is unknown[][] =>
  value.length > 0 && value.every((item) => isTrendingRow(item));

const toFiniteNumber = (value: unknown): number | unknown => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : value;
};

const normalizeTrendingRow = (row: unknown[], endpoint: string): TrendingNowItem => {
  const activeTimestamp =
    Array.isArray(row[3]) && typeof row[3][0] === "number"
      ? row[3][0]
      : Math.floor(Date.now() / 1000);

  const relatedKeywords = Array.isArray(row[9])
    ? row[9].filter((item): item is string => typeof item === "string")
    : [];

  const articleKeys = Array.isArray(row[11]) ? row[11].filter(isArticleKey) : [];

  return validateSchema({
    data: {
      activeTime: new Date(activeTimestamp * 1000).toISOString(),
      articleKeys,
      keyword: row[0],
      relatedKeywords,
      traffic: toFiniteNumber(row[6] ?? 0),
      trafficGrowthRate: toFiniteNumber(row[8] ?? 0),
    },
    endpoint,
    schema: trendingNowItemSchema,
  });
};

export interface TrendingNowData {
  items: TrendingNowResponse;
}

export type TrendingNowResult = EndpointResultWithRaw<TrendingNowData, unknown>;

const runTrendingNowEndpoint = async (args: {
  ctx: EndpointContext;
  input: unknown;
  options?: EndpointDebugOptions;
  names: EndpointNames;
}): Promise<TrendingNowResult> => {
  const request = validateSchema({
    data: args.input,
    endpoint: args.names.request,
    schema: trendingNowRequestSchema,
  });

  const serializedPayload = JSON.stringify([
    null,
    null,
    request.geo,
    0,
    request.language,
    request.hours,
    1,
  ]);

  const fReq = JSON.stringify([[["i0OFE", serializedPayload, null, "generic"]]]);

  const responseText = await args.ctx.requestText({
    body: new URLSearchParams({ "f.req": fReq }).toString(),
    endpoint: args.names.transport,
    headers: {
      "content-type": "application/x-www-form-urlencoded;charset=UTF-8",
    },
    method: "POST",
    path: "/_/TrendsUi/data/batchexecute",
  });

  const payload = extractBatchexecutePayload({
    endpoint: args.names.transport,
    responseText,
    rpcId: "i0OFE",
  });

  const arrays = findDeepArrays(payload);
  const [rows] = arrays
    .filter(isTrendingRows)
    .toSorted((left, right) => right.length - left.length);

  if (!rows) {
    throw new UnexpectedResponseError({
      endpoint: args.names.transport,
      message: "Trending now RPC payload did not contain trend rows.",
    });
  }

  const normalized = rows.map((row) => normalizeTrendingRow(row, `${args.names.response}.item`));
  const parsed = validateSchema({
    data: normalized,
    endpoint: args.names.response,
    schema: trendingNowResponseSchema,
  });

  return withOptionalRaw({
    data: {
      items: parsed,
    },
    options: args.options,
    raw: payload,
  });
};

export const trendingNowEndpoint = (
  ctx: EndpointContext,
  input: unknown,
  options?: EndpointDebugOptions,
): Promise<TrendingNowResult> =>
  runTrendingNowEndpoint({ ctx, input, names: stableNames, options });

export const experimentalTrendingNowEndpoint = (
  ctx: EndpointContext,
  input: unknown,
  options?: EndpointDebugOptions,
): Promise<TrendingNowResult> =>
  runTrendingNowEndpoint({ ctx, input, names: experimentalNames, options });
