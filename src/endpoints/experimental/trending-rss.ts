import type { EndpointDebugOptions } from "../../client/public-types";

import { validateSchema } from "../../core/http/validate-schema";
import { UnexpectedResponseError } from "../../errors";
import {
  trendingRssItemSchema,
  trendingRssNewsItemSchema,
  trendingRssRequestSchema,
  trendingRssResponseSchema,
  type TrendingRssItem,
  type TrendingRssNewsItem,
} from "../../schemas";
import {
  type EndpointContext,
  type EndpointResultWithRaw,
  withOptionalRaw,
} from "../shared";

export interface TrendingRssData {
  /** Current RSS trend entries for the requested geography. */
  items: readonly TrendingRssItem[];
}

/** Result envelope for the experimental RSS endpoint. */
export type TrendingRssResult = EndpointResultWithRaw<TrendingRssData, string>;

const entityMap: Record<string, string> = {
  amp: "&",
  apos: "'",
  gt: ">",
  lt: "<",
  quot: '"',
};

const decodeEntities = (value: string): string =>
  value
    .replaceAll("<![CDATA[", "")
    .replaceAll("]]>", "")
    .replaceAll(/&#(\d+);/g, (_, code: string) =>
      String.fromCodePoint(Number(code))
    )
    .replaceAll(/&#x([\da-f]+);/gi, (_, code: string) =>
      String.fromCodePoint(Number.parseInt(code, 16))
    )
    .replaceAll(
      /&([a-z]+);/gi,
      (entity, name: string) => entityMap[name] ?? entity
    )
    .trim();

const readTag = (xml: string, tag: string): string | undefined => {
  const escaped = tag.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp(`<${escaped}>([\\s\\S]*?)</${escaped}>`).exec(xml);
  const value = match?.[1];
  if (!value) {
    return undefined;
  }

  const decoded = decodeEntities(value);
  return decoded.length > 0 ? decoded : undefined;
};

const readBlocks = (xml: string, tag: string): string[] => {
  const escaped = tag.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return [
    ...xml.matchAll(new RegExp(`<${escaped}>([\\s\\S]*?)</${escaped}>`, "g")),
  ].map((match) => match[1] ?? "");
};

const normalizeNewsItem = (block: string): TrendingRssNewsItem =>
  validateSchema({
    endpoint: "experimental.trendingRss.response.newsItem",
    schema: trendingRssNewsItemSchema,
    data: {
      title: readTag(block, "ht:news_item_title"),
      url: readTag(block, "ht:news_item_url"),
      source: readTag(block, "ht:news_item_source"),
      picture: readTag(block, "ht:news_item_picture"),
      snippet: readTag(block, "ht:news_item_snippet"),
    },
  });

const normalizeItem = (block: string): TrendingRssItem =>
  validateSchema({
    endpoint: "experimental.trendingRss.response.item",
    schema: trendingRssItemSchema,
    data: {
      title: readTag(block, "title"),
      approxTraffic: readTag(block, "ht:approx_traffic"),
      description: readTag(block, "description"),
      link: readTag(block, "link"),
      pubDate: readTag(block, "pubDate"),
      picture: readTag(block, "ht:picture"),
      pictureSource: readTag(block, "ht:picture_source"),
      news: readBlocks(block, "ht:news_item").map(normalizeNewsItem),
    },
  });

/** Parses and validates Google Trends RSS XML into normalized items. */
export const parseTrendingRss = (xml: string): readonly TrendingRssItem[] =>
  (() => {
    const itemBlocks = readBlocks(xml, "item");
    if (itemBlocks.length === 0) {
      throw new UnexpectedResponseError({
        endpoint: "experimental.trendingRss",
        message: "Google Trends RSS response did not contain any items.",
      });
    }

    return validateSchema({
      endpoint: "experimental.trendingRss.response",
      schema: trendingRssResponseSchema,
      data: itemBlocks.map(normalizeItem),
    });
  })();

/** Fetches the live Google Trends RSS feed for a geography. */
export const trendingRssEndpoint = async (
  ctx: EndpointContext,
  input: unknown = {},
  options?: EndpointDebugOptions
): Promise<TrendingRssResult> => {
  const request = validateSchema({
    endpoint: "experimental.trendingRss.request",
    schema: trendingRssRequestSchema,
    data: input,
  });

  const responseText = await ctx.requestText({
    endpoint: "experimental.trendingRss",
    path: "/trending/rss",
    query: {
      geo: request.geo,
    },
  });

  return withOptionalRaw({
    options,
    data: {
      items: parseTrendingRss(responseText),
    },
    raw: responseText,
  });
};
