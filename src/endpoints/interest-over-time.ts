import type { EndpointDebugOptions } from "../client/public-types";

import { validateSchema } from "../core/http/validate-schema";
import { interestOverTimeRequestSchema, interestOverTimeResponseSchema } from "../schemas";
import type { InterestOverTimePoint, InterestOverTimeResponse } from "../schemas";
import { resolveCommon, withOptionalRaw } from "./shared";
import type { EndpointContext, EndpointResultWithRaw } from "./shared";
import { fetchExploreWidget } from "./widget";

export interface InterestOverTimeData {
  timeline: readonly InterestOverTimePoint[];
}

export type InterestOverTimeResult = EndpointResultWithRaw<
  InterestOverTimeData,
  InterestOverTimeResponse
>;

export const interestOverTimeEndpoint = async (
  ctx: EndpointContext,
  input: unknown,
  options?: EndpointDebugOptions,
): Promise<InterestOverTimeResult> => {
  const request = validateSchema({
    data: input,
    endpoint: "interestOverTime.request",
    schema: interestOverTimeRequestSchema,
  });

  const common = resolveCommon(ctx, request);
  const widget = await fetchExploreWidget({
    ctx,
    endpoint: "interestOverTime",
    request,
    widgetId: "TIMESERIES",
  });

  const responseJson = await ctx.requestJson({
    endpoint: "interestOverTime",
    path: "/trends/api/widgetdata/multiline",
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
    endpoint: "interestOverTime.response",
    schema: interestOverTimeResponseSchema,
  });

  return withOptionalRaw({
    data: {
      timeline: response.default.timelineData,
    },
    options,
    raw: response,
  });
};
