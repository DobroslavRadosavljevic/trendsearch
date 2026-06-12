import type { EndpointDebugOptions } from "../../client/public-types";

import { validateSchema } from "../../core/http/validate-schema";
import { geoPickerResponseSchema, pickerRequestSchema } from "../../schemas";
import type { GeoPickerResponse } from "../../schemas";
import { withOptionalRaw } from "../shared";
import type { EndpointContext, EndpointResultWithRaw } from "../shared";

export interface GeoPickerData {
  items: GeoPickerResponse;
}

export type GeoPickerResult = EndpointResultWithRaw<GeoPickerData, GeoPickerResponse>;

export const geoPickerEndpoint = async (
  ctx: EndpointContext,
  input?: unknown,
  options?: EndpointDebugOptions,
): Promise<GeoPickerResult> => {
  const request = validateSchema({
    data: input,
    endpoint: "experimental.geoPicker.request",
    schema: pickerRequestSchema,
  });

  const responseJson = await ctx.requestJson({
    endpoint: "experimental.geoPicker",
    path: "/trends/api/explore/pickers/geo",
    query: {
      hl: request?.hl ?? ctx.defaultHl,
    },
    stripGooglePrefix: true,
  });

  const response = validateSchema({
    data: responseJson,
    endpoint: "experimental.geoPicker.response",
    schema: geoPickerResponseSchema,
  });

  return withOptionalRaw({
    data: { items: response },
    options,
    raw: response,
  });
};
