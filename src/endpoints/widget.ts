import { validateSchema } from "../core/http/validate-schema";
import { UnexpectedResponseError } from "../errors";
import { selectWidget } from "../parsers/select-widget";
import {
  exploreResponseSchema,
  type ExploreRequest,
  type ExploreWidget,
} from "../schemas";
import { exploreEndpoint } from "./explore";
import { type EndpointContext, resolveCommon } from "./shared";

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
    comparisonItem: args.request.ranges.map((range) => ({
      keyword: args.request.keyword,
      time: range.time,
      ...(range.geo ? { geo: range.geo } : {}),
    })),
    category: args.request.category ?? 0,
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
    widgets: explore.data.widgets,
    id: args.widgetId,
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
      tz: common.tz,
      req: JSON.stringify(args.payload),
    },
    stripGooglePrefix: true,
  });
  const explore = validateSchema({
    endpoint: args.responseEndpoint,
    schema: exploreResponseSchema,
    data: exploreJson,
  });

  return selectWidget({
    endpoint: args.endpoint,
    widgets: explore.widgets,
    id: args.widgetId,
  });
};
