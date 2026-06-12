import type { EndpointDebugOptions } from "../client/public-types";

import { validateSchema } from "../core/http/validate-schema";
import {
  interestByRegionRequestSchema,
  interestByRegionResponseSchema,
  type GeoMapData,
  type InterestByRegionResponse,
} from "../schemas";
import {
  type EndpointContext,
  type EndpointResultWithRaw,
  resolveCommon,
  withOptionalRaw,
} from "./shared";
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
  options?: EndpointDebugOptions
): Promise<InterestByRegionResult> => {
  const request = validateSchema({
    endpoint: "interestByRegion.request",
    schema: interestByRegionRequestSchema,
    data: input,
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
      tz: common.tz,
      req: JSON.stringify(widgetRequest),
      token: widget.token,
    },
    stripGooglePrefix: true,
  });

  const response = validateSchema({
    endpoint: "interestByRegion.response",
    schema: interestByRegionResponseSchema,
    data: responseJson,
  });

  return withOptionalRaw({
    options,
    data: {
      regions: response.default.geoMapData,
    },
    raw: response,
  });
};
