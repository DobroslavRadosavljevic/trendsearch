import type { EndpointDebugOptions } from "../client/public-types";

import { validateSchema } from "../core/http/validate-schema";
import { interestByRegionRequestSchema, interestByRegionResponseSchema } from "../schemas";
import type { GeoMapData, InterestByRegionResponse } from "../schemas";
import { resolveCommon, withOptionalRaw } from "./shared";
import type { EndpointContext, EndpointResultWithRaw } from "./shared";
import { fetchExploreWidget } from "./widget";

export interface InterestByRegionData {
  regions: readonly GeoMapData[];
}

export type InterestByRegionResult = EndpointResultWithRaw<
  InterestByRegionData,
  InterestByRegionResponse
>;

export const interestByRegionEndpoint = async (
  ctx: EndpointContext,
  input: unknown,
  options?: EndpointDebugOptions,
): Promise<InterestByRegionResult> => {
  const request = validateSchema({
    data: input,
    endpoint: "interestByRegion.request",
    schema: interestByRegionRequestSchema,
  });

  const common = resolveCommon(ctx, request);
  const { resolution: _resolution, ...exploreRequest } = request;
  const widget = await fetchExploreWidget({
    ctx,
    endpoint: "interestByRegion",
    request: exploreRequest,
    widgetId: "GEO_MAP",
  });

  const widgetRequest = {
    ...widget.request,
    ...(request.resolution ? { resolution: request.resolution } : {}),
  };

  const responseJson = await ctx.requestJson({
    endpoint: "interestByRegion",
    path: "/trends/api/widgetdata/comparedgeo",
    query: {
      hl: common.hl,
      req: JSON.stringify(widgetRequest),
      token: widget.token,
      tz: common.tz,
    },
    stripGooglePrefix: true,
  });

  const response = validateSchema({
    data: responseJson,
    endpoint: "interestByRegion.response",
    schema: interestByRegionResponseSchema,
  });

  return withOptionalRaw({
    data: {
      regions: response.default.geoMapData,
    },
    options,
    raw: response,
  });
};
