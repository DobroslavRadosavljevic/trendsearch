import type { EndpointDebugOptions } from "../../client/public-types";

import { validateSchema } from "../../core/http/validate-schema";
import { UnexpectedResponseError } from "../../errors";
import {
  trendingRssItemSchema,
  trendingRssNewsItemSchema,
  trendingRssRequestSchema,
  trendingRssResponseSchema,
} from "../../schemas";
import type { TrendingRssItem, TrendingRssNewsItem } from "../../schemas";
import { withOptionalRaw } from "../shared";
import type { EndpointContext, EndpointResultWithRaw } from "../shared";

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
    .replaceAll(/&#(?<code>\d+);/gu, (_, code: string) => String.fromCodePoint(Number(code)))
    .replaceAll(/&#x(?<code>[\da-f]+);/giu, (_, code: string) =>
      String.fromCodePoint(Number.parseInt(code, 16)),
    )
    .replaceAll(/&(?<name>[a-z]+);/giu, (entity, name: string) => entityMap[name] ?? entity)
    .trim();

const readTag = (xml: string, tag: string): string | undefined => {
  const escaped = tag.replaceAll(/[.*+?^${}()|[\]\\]/gu, "\\$&");
  const match = new RegExp(`<${escaped}>(?<value>[\\s\\S]*?)</${escaped}>`, "u").exec(xml);
  const value = match?.[1];
  if (!value) {
    return undefined;
  }

  const decoded = decodeEntities(value);
  return decoded.length > 0 ? decoded : undefined;
};

const readBlocks = (xml: string, tag: string): string[] => {
  const escaped = tag.replaceAll(/[.*+?^${}()|[\]\\]/gu, "\\$&");
  return [...xml.matchAll(new RegExp(`<${escaped}>(?<value>[\\s\\S]*?)</${escaped}>`, "gu"))].map(
    (match) => match[1] ?? "",
  );
};

const normalizeNewsItem = (block: string): TrendingRssNewsItem =>
  validateSchema({
    data: {
      picture: readTag(block, "ht:news_item_picture"),
      snippet: readTag(block, "ht:news_item_snippet"),
      source: readTag(block, "ht:news_item_source"),
      title: readTag(block, "ht:news_item_title"),
      url: readTag(block, "ht:news_item_url"),
    },
    endpoint: "experimental.trendingRss.response.newsItem",
    schema: trendingRssNewsItemSchema,
  });

const normalizeItem = (block: string): TrendingRssItem =>
  validateSchema({
    data: {
      approxTraffic: readTag(block, "ht:approx_traffic"),
      description: readTag(block, "description"),
      link: readTag(block, "link"),
      news: readBlocks(block, "ht:news_item").map(normalizeNewsItem),
      picture: readTag(block, "ht:picture"),
      pictureSource: readTag(block, "ht:picture_source"),
      pubDate: readTag(block, "pubDate"),
      title: readTag(block, "title"),
    },
    endpoint: "experimental.trendingRss.response.item",
    schema: trendingRssItemSchema,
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
      data: itemBlocks.map(normalizeItem),
      endpoint: "experimental.trendingRss.response",
      schema: trendingRssResponseSchema,
    });
  })();

/** Fetches the live Google Trends RSS feed for a geography. */
export const trendingRssEndpoint = async (
  ctx: EndpointContext,
  input: unknown = {},
  options?: EndpointDebugOptions,
): Promise<TrendingRssResult> => {
  const request = validateSchema({
    data: input,
    endpoint: "experimental.trendingRss.request",
    schema: trendingRssRequestSchema,
  });

  const responseText = await ctx.requestText({
    endpoint: "experimental.trendingRss",
    path: "/trending/rss",
    query: {
      geo: request.geo,
    },
  });

  return withOptionalRaw({
    data: {
      items: parseTrendingRss(responseText),
    },
    options,
    raw: responseText,
  });
};
