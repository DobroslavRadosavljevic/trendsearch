import type { EndpointDebugOptions } from "../../client/public-types";

import { validateSchema } from "../../core/http/validate-schema";
import {
  interestByRegionRequestSchema,
  interestOverTimeMultirangeRequestSchema,
  interestOverTimeRequestSchema,
  relatedQueriesRequestSchema,
  relatedTopicsRequestSchema,
} from "../../schemas";
import {
  type EndpointContext,
  type EndpointResultWithRaw,
  resolveCommon,
  withOptionalRaw,
} from "../shared";
import {
  buildMultirangeExplorePayload,
  fetchExploreWidget,
  fetchRawExploreWidget,
} from "../widget";

export interface CsvData {
  csv: string;
  contentType?: string;
}

type CsvResult = EndpointResultWithRaw<CsvData, string>;

export const interestOverTimeCsvEndpoint = async (
  ctx: EndpointContext,
  input: unknown,
  options?: EndpointDebugOptions
): Promise<CsvResult> => {
  const request = validateSchema({
    endpoint: "experimental.interestOverTimeCsv.request",
    schema: interestOverTimeRequestSchema,
    data: input,
  });

  const common = resolveCommon(ctx, request);
  const widget = await fetchExploreWidget({
    ctx,
    endpoint: "experimental.interestOverTimeCsv",
    request,
    widgetId: "TIMESERIES",
  });

  const csv = await ctx.requestText({
    endpoint: "experimental.interestOverTimeCsv",
    path: "/trends/api/widgetdata/multiline/csv",
    query: {
      hl: common.hl,
      tz: common.tz,
      req: JSON.stringify(widget.request),
      token: widget.token,
    },
  });

  return withOptionalRaw({
    options,
    data: {
      csv,
      contentType: "text/csv",
    },
    raw: csv,
  });
};

export const interestOverTimeMultirangeCsvEndpoint = async (
  ctx: EndpointContext,
  input: unknown,
  options?: EndpointDebugOptions
): Promise<CsvResult> => {
  const request = validateSchema({
    endpoint: "experimental.interestOverTimeMultirangeCsv.request",
    schema: interestOverTimeMultirangeRequestSchema,
    data: input,
  });

  const common = resolveCommon(ctx, request);
  const widget = await fetchRawExploreWidget({
    ctx,
    endpoint: "experimental.interestOverTimeMultirangeCsv.explore",
    responseEndpoint:
      "experimental.interestOverTimeMultirangeCsv.explore.response",
    request,
    payload: buildMultirangeExplorePayload({
      endpoint: "experimental.interestOverTimeMultirangeCsv.request",
      request,
    }),
    widgetId: "TIMESERIES",
  });

  const csv = await ctx.requestText({
    endpoint: "experimental.interestOverTimeMultirangeCsv",
    path: "/trends/api/widgetdata/multirange/csv",
    query: {
      hl: common.hl,
      tz: common.tz,
      req: JSON.stringify(widget.request),
      token: widget.token,
    },
  });

  return withOptionalRaw({
    options,
    data: {
      csv,
      contentType: "text/csv",
    },
    raw: csv,
  });
};

export const interestByRegionCsvEndpoint = async (
  ctx: EndpointContext,
  input: unknown,
  options?: EndpointDebugOptions
): Promise<CsvResult> => {
  const request = validateSchema({
    endpoint: "experimental.interestByRegionCsv.request",
    schema: interestByRegionRequestSchema,
    data: input,
  });

  const common = resolveCommon(ctx, request);
  const { resolution: _resolution, ...exploreRequest } = request;
  const widget = await fetchExploreWidget({
    ctx,
    endpoint: "experimental.interestByRegionCsv",
    request: exploreRequest,
    widgetId: "GEO_MAP",
  });

  const widgetRequest = {
    ...widget.request,
    ...(request.resolution ? { resolution: request.resolution } : {}),
  };

  const csv = await ctx.requestText({
    endpoint: "experimental.interestByRegionCsv",
    path: "/trends/api/widgetdata/comparedgeo/csv",
    query: {
      hl: common.hl,
      tz: common.tz,
      req: JSON.stringify(widgetRequest),
      token: widget.token,
    },
  });

  return withOptionalRaw({
    options,
    data: {
      csv,
      contentType: "text/csv",
    },
    raw: csv,
  });
};

export const relatedQueriesCsvEndpoint = async (
  ctx: EndpointContext,
  input: unknown,
  options?: EndpointDebugOptions
): Promise<CsvResult> => {
  const request = validateSchema({
    endpoint: "experimental.relatedQueriesCsv.request",
    schema: relatedQueriesRequestSchema,
    data: input,
  });

  const common = resolveCommon(ctx, request);
  const widget = await fetchExploreWidget({
    ctx,
    endpoint: "experimental.relatedQueriesCsv",
    request,
    widgetId: "RELATED_QUERIES",
  });

  const csv = await ctx.requestText({
    endpoint: "experimental.relatedQueriesCsv",
    path: "/trends/api/widgetdata/relatedsearches/csv",
    query: {
      hl: common.hl,
      tz: common.tz,
      req: JSON.stringify(widget.request),
      token: widget.token,
    },
  });

  return withOptionalRaw({
    options,
    data: {
      csv,
      contentType: "text/csv",
    },
    raw: csv,
  });
};

export const relatedTopicsCsvEndpoint = async (
  ctx: EndpointContext,
  input: unknown,
  options?: EndpointDebugOptions
): Promise<CsvResult> => {
  const request = validateSchema({
    endpoint: "experimental.relatedTopicsCsv.request",
    schema: relatedTopicsRequestSchema,
    data: input,
  });

  const common = resolveCommon(ctx, request);
  const widget = await fetchExploreWidget({
    ctx,
    endpoint: "experimental.relatedTopicsCsv",
    request,
    widgetId: "RELATED_TOPICS",
  });

  const csv = await ctx.requestText({
    endpoint: "experimental.relatedTopicsCsv",
    path: "/trends/api/widgetdata/relatedsearches/csv",
    query: {
      hl: common.hl,
      tz: common.tz,
      req: JSON.stringify(widget.request),
      token: widget.token,
    },
  });

  return withOptionalRaw({
    options,
    data: {
      csv,
      contentType: "text/csv",
    },
    raw: csv,
  });
};
