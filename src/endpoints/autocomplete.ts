import type { EndpointDebugOptions } from "../client/public-types";

import { validateSchema } from "../core/http/validate-schema";
import { autocompleteRequestSchema, autocompleteResponseSchema } from "../schemas";
import type { AutocompleteResponse, Topic } from "../schemas";
import { resolveCommon, withOptionalRaw } from "./shared";
import type { EndpointContext, EndpointResultWithRaw } from "./shared";

export interface AutocompleteData {
  topics: readonly Topic[];
}

export type AutocompleteResult = EndpointResultWithRaw<AutocompleteData, AutocompleteResponse>;

export const autocompleteEndpoint = async (
  ctx: EndpointContext,
  input: unknown,
  options?: EndpointDebugOptions,
): Promise<AutocompleteResult> => {
  const request = validateSchema({
    data: input,
    endpoint: "autocomplete.request",
    schema: autocompleteRequestSchema,
  });
  const common = resolveCommon(ctx, request);

  const responseJson = await ctx.requestJson({
    endpoint: "autocomplete",
    path: `/trends/api/autocomplete/${encodeURIComponent(request.keyword)}`,
    query: {
      hl: common.hl,
      tz: common.tz,
    },
    stripGooglePrefix: true,
  });

  const response = validateSchema({
    data: responseJson,
    endpoint: "autocomplete.response",
    schema: autocompleteResponseSchema,
  });

  return withOptionalRaw({
    data: { topics: response.default.topics },
    options,
    raw: response,
  });
};
