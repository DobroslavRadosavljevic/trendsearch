import type { EndpointDebugOptions } from "../../client/public-types";

import { validateSchema } from "../../core/http/validate-schema";
import {
  interestOverTimeMultirangeRequestSchema,
  interestOverTimeMultirangeResponseSchema,
} from "../../schemas";
import type {
  InterestOverTimeMultirangePoint,
  InterestOverTimeMultirangeResponse,
} from "../../schemas";
import { resolveCommon, withOptionalRaw } from "../shared";
import type { EndpointContext, EndpointResultWithRaw } from "../shared";
import { buildMultirangeExplorePayload, fetchRawExploreWidget } from "../widget";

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
  options?: EndpointDebugOptions,
): Promise<InterestOverTimeMultirangeResult> => {
  const request = validateSchema({
    data: input,
    endpoint: "experimental.interestOverTimeMultirange.request",
    schema: interestOverTimeMultirangeRequestSchema,
  });

  const common = resolveCommon(ctx, request);
  const widget = await fetchRawExploreWidget({
    ctx,
    endpoint: "experimental.interestOverTimeMultirange.explore",
    payload: buildMultirangeExplorePayload({
      endpoint: "experimental.interestOverTimeMultirange.request",
      request,
    }),
    request,
    responseEndpoint: "experimental.interestOverTimeMultirange.explore.response",
    widgetId: "TIMESERIES",
  });

  const responseJson = await ctx.requestJson({
    endpoint: "experimental.interestOverTimeMultirange",
    path: "/trends/api/widgetdata/multirange",
    query: {
      hl: common.hl,
      req: JSON.stringify(widget.request),
      token: widget.token,
      tz: common.tz,
    },
    stripGooglePrefix: true,
  });

  const response = validateSchema({
    data: responseJson,
    endpoint: "experimental.interestOverTimeMultirange.response",
    schema: interestOverTimeMultirangeResponseSchema,
  });

  return withOptionalRaw({
    data: {
      timeline: response.default.timelineData,
    },
    options,
    raw: response,
  });
};
