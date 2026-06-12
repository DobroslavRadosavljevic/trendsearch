import type { EndpointDebugOptions } from "../client/public-types";

import { validateSchema } from "../core/http/validate-schema";
import { relatedTopicsRequestSchema, relatedTopicsResponseSchema } from "../schemas";
import type { RelatedTopicItem, RelatedTopicsResponse } from "../schemas";
import { resolveCommon, withOptionalRaw } from "./shared";
import type { EndpointContext, EndpointResultWithRaw } from "./shared";
import { fetchExploreWidget } from "./widget";

export interface RelatedTopicsData {
  top: readonly RelatedTopicItem[];
  rising: readonly RelatedTopicItem[];
}

export type RelatedTopicsResult = EndpointResultWithRaw<RelatedTopicsData, RelatedTopicsResponse>;

export const relatedTopicsEndpoint = async (
  ctx: EndpointContext,
  input: unknown,
  options?: EndpointDebugOptions,
): Promise<RelatedTopicsResult> => {
  const request = validateSchema({
    data: input,
    endpoint: "relatedTopics.request",
    schema: relatedTopicsRequestSchema,
  });

  const common = resolveCommon(ctx, request);
  const widget = await fetchExploreWidget({
    ctx,
    endpoint: "relatedTopics",
    request,
    widgetId: "RELATED_TOPICS",
  });

  const responseJson = await ctx.requestJson({
    endpoint: "relatedTopics",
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
    endpoint: "relatedTopics.response",
    schema: relatedTopicsResponseSchema,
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
