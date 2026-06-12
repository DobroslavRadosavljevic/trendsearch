import type { EndpointDebugOptions } from "../../client/public-types";

import { validateSchema } from "../../core/http/validate-schema";
import { categoryPickerResponseSchema, pickerRequestSchema } from "../../schemas";
import type { CategoryPickerResponse } from "../../schemas";
import { withOptionalRaw } from "../shared";
import type { EndpointContext, EndpointResultWithRaw } from "../shared";

export interface CategoryPickerData {
  items: CategoryPickerResponse;
}

export type CategoryPickerResult = EndpointResultWithRaw<
  CategoryPickerData,
  CategoryPickerResponse
>;

export const categoryPickerEndpoint = async (
  ctx: EndpointContext,
  input?: unknown,
  options?: EndpointDebugOptions,
): Promise<CategoryPickerResult> => {
  const request = validateSchema({
    data: input,
    endpoint: "experimental.categoryPicker.request",
    schema: pickerRequestSchema,
  });

  const responseJson = await ctx.requestJson({
    endpoint: "experimental.categoryPicker",
    path: "/trends/api/explore/pickers/category",
    query: {
      hl: request?.hl ?? ctx.defaultHl,
    },
    stripGooglePrefix: true,
  });

  const response = validateSchema({
    data: responseJson,
    endpoint: "experimental.categoryPicker.response",
    schema: categoryPickerResponseSchema,
  });

  return withOptionalRaw({
    data: { items: response },
    options,
    raw: response,
  });
};
