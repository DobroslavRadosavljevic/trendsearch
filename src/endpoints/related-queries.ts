import type { EndpointDebugOptions } from "../client/public-types";

import { validateSchema } from "../core/http/validate-schema";
import {
  relatedQueriesRequestSchema,
  relatedQueriesResponseSchema,
  type RelatedQueriesResponse,
  type RelatedQueryItem,
} from "../schemas";
import {
  type EndpointContext,
  type EndpointResultWithRaw,
  resolveCommon,
  withOptionalRaw,
} from "./shared";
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
  options?: EndpointDebugOptions
): Promise<RelatedQueriesResult> => {
  const request = validateSchema({
    endpoint: "relatedQueries.request",
    schema: relatedQueriesRequestSchema,
    data: input,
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
      tz: common.tz,
      req: JSON.stringify(widget.request),
      token: widget.token,
    },
    stripGooglePrefix: true,
  });

  const response = validateSchema({
    endpoint: "relatedQueries.response",
    schema: relatedQueriesResponseSchema,
    data: responseJson,
  });

  return withOptionalRaw({
    options,
    data: {
      top: response.default.rankedList[0]?.rankedKeyword ?? [],
      rising: response.default.rankedList[1]?.rankedKeyword ?? [],
    },
    raw: response,
  });
};
