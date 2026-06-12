import type { EndpointDebugOptions } from "../../client/public-types";

import { validateSchema } from "../../core/http/validate-schema";
import {
  interestOverTimeMultirangeRequestSchema,
  interestOverTimeMultirangeResponseSchema,
  type InterestOverTimeMultirangePoint,
  type InterestOverTimeMultirangeResponse,
} from "../../schemas";
import {
  type EndpointContext,
  type EndpointResultWithRaw,
  resolveCommon,
  withOptionalRaw,
} from "../shared";
import {
  buildMultirangeExplorePayload,
  fetchRawExploreWidget,
} from "../widget";

export interface InterestOverTimeMultirangeData {
  timeline: readonly InterestOverTimeMultirangePoint[];
}

export type InterestOverTimeMultirangeResult = EndpointResultWithRaw<
  InterestOverTimeMultirangeData,
  InterestOverTimeMultirangeResponse
>;

export const interestOverTimeMultirangeEndpoint = async (
  ctx: EndpointContext,
  input: unknown,
  options?: EndpointDebugOptions
): Promise<InterestOverTimeMultirangeResult> => {
  const request = validateSchema({
    endpoint: "experimental.interestOverTimeMultirange.request",
    schema: interestOverTimeMultirangeRequestSchema,
    data: input,
  });

  const common = resolveCommon(ctx, request);
  const widget = await fetchRawExploreWidget({
    ctx,
    endpoint: "experimental.interestOverTimeMultirange.explore",
    responseEndpoint:
      "experimental.interestOverTimeMultirange.explore.response",
    request,
    payload: buildMultirangeExplorePayload({
      endpoint: "experimental.interestOverTimeMultirange.request",
      request,
    }),
    widgetId: "TIMESERIES",
  });

  const responseJson = await ctx.requestJson({
    endpoint: "experimental.interestOverTimeMultirange",
    path: "/trends/api/widgetdata/multirange",
    query: {
      hl: common.hl,
      tz: common.tz,
      req: JSON.stringify(widget.request),
      token: widget.token,
    },
    stripGooglePrefix: true,
  });

  const response = validateSchema({
    endpoint: "experimental.interestOverTimeMultirange.response",
    schema: interestOverTimeMultirangeResponseSchema,
    data: responseJson,
  });

  return withOptionalRaw({
    options,
    data: {
      timeline: response.default.timelineData,
    },
    raw: response,
  });
};
