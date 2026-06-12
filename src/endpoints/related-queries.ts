import type { EndpointDebugOptions } from "../client/public-types";

import { validateSchema } from "../core/http/validate-schema";
import { relatedQueriesRequestSchema, relatedQueriesResponseSchema } from "../schemas";
import type { RelatedQueriesResponse, RelatedQueryItem } from "../schemas";
import { resolveCommon, withOptionalRaw } from "./shared";
import type { EndpointContext, EndpointResultWithRaw } from "./shared";
import { fetchExploreWidget } from "./widget";

export interface RelatedQueriesData {
  top: readonly RelatedQueryItem[];
  rising: readonly RelatedQueryItem[];
}

export type RelatedQueriesResult = EndpointResultWithRaw<
  RelatedQueriesData,
  RelatedQueriesResponse
>;

export const relatedQueriesEndpoint = async (
  ctx: EndpointContext,
  input: unknown,
  options?: EndpointDebugOptions,
): Promise<RelatedQueriesResult> => {
  const request = validateSchema({
    data: input,
    endpoint: "relatedQueries.request",
    schema: relatedQueriesRequestSchema,
  });

  const common = resolveCommon(ctx, request);
  const widget = await fetchExploreWidget({
    ctx,
    endpoint: "relatedQueries",
    request,
    widgetId: "RELATED_QUERIES",
  });

  const responseJson = await ctx.requestJson({
    endpoint: "relatedQueries",
    path: "/trends/api/widgetdata/relatedsearches",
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
    endpoint: "relatedQueries.response",
    schema: relatedQueriesResponseSchema,
  });

  return withOptionalRaw({
    data: {
      rising: response.default.rankedList[1]?.rankedKeyword ?? [],
      top: response.default.rankedList[0]?.rankedKeyword ?? [],
    },
    options,
    raw: response,
  });
};
