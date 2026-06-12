import type { EndpointDebugOptions } from "../client/public-types";

import { validateSchema } from "../core/http/validate-schema";
import { exploreRequestSchema, exploreResponseSchema } from "../schemas";
import type { ExploreResponse, ExploreWidget } from "../schemas";
import { resolveCommon, withOptionalRaw } from "./shared";
import type { EndpointContext, EndpointResultWithRaw } from "./shared";
import { buildComparisonItems } from "./utils";

export interface ExploreData {
  widgets: readonly ExploreWidget[];
  comparisonItem: { keyword: string; geo?: string; time: string }[];
}

export type ExploreResult = EndpointResultWithRaw<ExploreData, ExploreResponse>;

export const exploreEndpoint = async (
  ctx: EndpointContext,
  input: unknown,
  options?: EndpointDebugOptions,
): Promise<ExploreResult> => {
  const request = validateSchema({
    data: input,
    endpoint: "explore.request",
    schema: exploreRequestSchema,
  });

  const common = resolveCommon(ctx, request);
  const time = request.time ?? "today 12-m";
  const comparisonItem = buildComparisonItems({
    endpoint: "explore.request",
    geo: request.geo,
    keywords: request.keywords,
    time,
  });

  const responseJson = await ctx.requestJson({
    endpoint: "explore",
    path: "/trends/api/explore",
    query: {
      hl: common.hl,
      req: JSON.stringify({
        category: request.category ?? 0,
        comparisonItem,
        property: request.property ?? "",
      }),
      tz: common.tz,
    },
    stripGooglePrefix: true,
  });

  const response = validateSchema({
    data: responseJson,
    endpoint: "explore.response",
    schema: exploreResponseSchema,
  });

  return withOptionalRaw({
    data: {
      comparisonItem,
      widgets: response.widgets,
    },
    options,
    raw: response,
  });
};
