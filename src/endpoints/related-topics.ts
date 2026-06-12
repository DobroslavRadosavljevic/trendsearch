import type { EndpointDebugOptions } from "../client/public-types";

import { validateSchema } from "../core/http/validate-schema";
import {
  relatedTopicsRequestSchema,
  relatedTopicsResponseSchema,
  type RelatedTopicItem,
  type RelatedTopicsResponse,
} from "../schemas";
import {
  type EndpointContext,
  type EndpointResultWithRaw,
  resolveCommon,
  withOptionalRaw,
} from "./shared";
import { fetchExploreWidget } from "./widget";

export interface RelatedTopicsData {
  top: readonly RelatedTopicItem[];
  rising: readonly RelatedTopicItem[];
}

export type RelatedTopicsResult = EndpointResultWithRaw<
  RelatedTopicsData,
  RelatedTopicsResponse
>;

export const relatedTopicsEndpoint = async (
  ctx: EndpointContext,
  input: unknown,
  options?: EndpointDebugOptions
): Promise<RelatedTopicsResult> => {
  const request = validateSchema({
    endpoint: "relatedTopics.request",
    schema: relatedTopicsRequestSchema,
    data: input,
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
      tz: common.tz,
      req: JSON.stringify(widget.request),
      token: widget.token,
    },
    stripGooglePrefix: true,
  });

  const response = validateSchema({
    endpoint: "relatedTopics.response",
    schema: relatedTopicsResponseSchema,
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
