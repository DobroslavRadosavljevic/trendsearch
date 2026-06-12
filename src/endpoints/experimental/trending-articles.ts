import type { EndpointDebugOptions } from "../../client/public-types";

import { validateSchema } from "../../core/http/validate-schema";
import { UnexpectedResponseError } from "../../errors";
import { extractBatchexecutePayload } from "../../parsers/parse-batchexecute";
import {
  trendingArticleItemSchema,
  trendingArticlesRequestSchema,
  trendingArticlesResponseSchema,
} from "../../schemas";
import type { TrendingArticleItem } from "../../schemas";
import { withOptionalRaw } from "../shared";
import type { EndpointContext, EndpointResultWithRaw } from "../shared";
import { findDeepArrays } from "../utils";

interface EndpointNames {
  request: string;
  response: string;
  transport: string;
}

const stableNames: EndpointNames = {
  request: "trendingArticles.request",
  response: "trendingArticles.response",
  transport: "trendingArticles",
};

const experimentalNames: EndpointNames = {
  request: "experimental.trendingArticles.request",
  response: "experimental.trendingArticles.response",
  transport: "experimental.trendingArticles",
};

const isArticleRow = (value: unknown): value is unknown[] =>
  Array.isArray(value) &&
  value.length >= 3 &&
  typeof value[0] === "string" &&
  typeof value[1] === "string";

const isArticleRows = (value: unknown[]): value is unknown[][] =>
  value.length > 0 && value.every((item) => isArticleRow(item));

const normalizeArticleRow = (row: unknown[], endpoint: string): TrendingArticleItem =>
  validateSchema({
    data: {
      image: row[4],
      pressDate: row[3],
      source: row[2],
      title: row[0],
      url: row[1],
    },
    endpoint,
    schema: trendingArticleItemSchema,
  });

export interface TrendingArticlesData {
  articles: readonly TrendingArticleItem[];
}

export type TrendingArticlesResult = EndpointResultWithRaw<TrendingArticlesData, unknown>;

const runTrendingArticlesEndpoint = async (args: {
  ctx: EndpointContext;
  input: unknown;
  options?: EndpointDebugOptions;
  names: EndpointNames;
}): Promise<TrendingArticlesResult> => {
  const request = validateSchema({
    data: args.input,
    endpoint: args.names.request,
    schema: trendingArticlesRequestSchema,
  });

  const serializedPayload = JSON.stringify([request.articleKeys, request.articleCount]);

  const fReq = JSON.stringify([[["w4opAf", serializedPayload, null, "generic"]]]);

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
    rpcId: "w4opAf",
  });

  const arrays = findDeepArrays(payload);
  const [rows] = arrays.filter(isArticleRows).toSorted((left, right) => right.length - left.length);

  if (!rows) {
    throw new UnexpectedResponseError({
      endpoint: args.names.transport,
      message: "Trending articles RPC payload did not contain article rows.",
    });
  }

  const normalized = rows.map((row) => normalizeArticleRow(row, `${args.names.response}.item`));
  const parsed = validateSchema({
    data: normalized,
    endpoint: args.names.response,
    schema: trendingArticlesResponseSchema,
  });

  return withOptionalRaw({
    data: {
      articles: parsed,
    },
    options: args.options,
    raw: payload,
  });
};

export const trendingArticlesEndpoint = (
  ctx: EndpointContext,
  input: unknown,
  options?: EndpointDebugOptions,
): Promise<TrendingArticlesResult> =>
  runTrendingArticlesEndpoint({ ctx, input, names: stableNames, options });

export const experimentalTrendingArticlesEndpoint = (
  ctx: EndpointContext,
  input: unknown,
  options?: EndpointDebugOptions,
): Promise<TrendingArticlesResult> =>
  runTrendingArticlesEndpoint({
    ctx,
    input,
    names: experimentalNames,
    options,
  });
