import { validateSchema } from "../core/http/validate-schema";
import { UnexpectedResponseError } from "../errors";
import { selectWidget } from "../parsers/select-widget";
import { exploreResponseSchema } from "../schemas";
import type { ExploreRequest, ExploreWidget } from "../schemas";
import { exploreEndpoint } from "./explore";
import { resolveCommon } from "./shared";
import type { EndpointContext } from "./shared";

type WidgetId = "TIMESERIES" | "GEO_MAP" | "RELATED_QUERIES" | "RELATED_TOPICS";

interface CommonRequest {
  hl?: string;
  tz?: number;
}

/** Builds the special explore payload Google expects for multirange widgets. */
export const buildMultirangeExplorePayload = (args: {
  endpoint: string;
  request: {
    keyword: string;
    ranges: readonly { time: string; geo?: string }[];
    category?: number;
    property?: "" | "images" | "news" | "youtube" | "froogle";
  };
}) => {
  if (args.request.ranges.length < 2) {
    throw new UnexpectedResponseError({
      endpoint: args.endpoint,
      message: "Multirange requests require at least two time ranges.",
    });
  }

  return {
    category: args.request.category ?? 0,
    comparisonItem: args.request.ranges.map((range) => ({
      keyword: args.request.keyword,
      time: range.time,
      ...(range.geo ? { geo: range.geo } : {}),
    })),
    property: args.request.property ?? "",
  };
};

/** Fetches `/explore` through the public endpoint and selects one widget. */
export const fetchExploreWidget = async (args: {
  ctx: EndpointContext;
  endpoint: string;
  request: ExploreRequest;
  widgetId: WidgetId;
}): Promise<ExploreWidget> => {
  const explore = await exploreEndpoint(args.ctx, args.request);
  return selectWidget({
    endpoint: args.endpoint,
    id: args.widgetId,
    widgets: explore.data.widgets,
  });
};

/** Fetches a raw explore payload and selects one widget from the response. */
export const fetchRawExploreWidget = async (args: {
  ctx: EndpointContext;
  endpoint: string;
  responseEndpoint: string;
  request: CommonRequest;
  payload: unknown;
  widgetId: WidgetId;
}): Promise<ExploreWidget> => {
  const common = resolveCommon(args.ctx, args.request);
  const exploreJson = await args.ctx.requestJson({
    endpoint: args.endpoint,
    path: "/trends/api/explore",
    query: {
      hl: common.hl,
      req: JSON.stringify(args.payload),
      tz: common.tz,
    },
    stripGooglePrefix: true,
  });
  const explore = validateSchema({
    data: exploreJson,
    endpoint: args.responseEndpoint,
    schema: exploreResponseSchema,
  });

  return selectWidget({
    endpoint: args.endpoint,
    id: args.widgetId,
    widgets: explore.widgets,
  });
};
