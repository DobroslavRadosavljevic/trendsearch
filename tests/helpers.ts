import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { EndpointContext } from "../src/endpoints/shared";

const root = resolve(dirname(fileURLToPath(import.meta.url)));

export const fixtureText = async (...parts: string[]): Promise<string> => {
  const filepath = join(root, "fixtures", "raw", ...parts);
  return readFile(filepath, "utf8");
};

export const fixtureJson = async <T = unknown>(
  ...parts: string[]
): Promise<T> => {
  const text = await fixtureText(...parts);
  return JSON.parse(text) as T;
};

export const createMockContext = (args: {
  jsonByEndpoint?: Record<string, unknown>;
  textByEndpoint?: Record<string, string>;
  defaultHl?: string;
  defaultTz?: number;
  onRequestJson?: Parameters<EndpointContext["requestJson"]>[0] extends infer T
    ? (input: T) => void
    : never;
  onRequestText?: Parameters<EndpointContext["requestText"]>[0] extends infer T
    ? (input: T) => void
    : never;
}): EndpointContext => {
  const jsonByEndpoint = args.jsonByEndpoint ?? {};
  const textByEndpoint = args.textByEndpoint ?? {};

  return {
    defaultHl: args.defaultHl ?? "en-US",
    defaultTz: args.defaultTz ?? 240,
    async requestJson(input) {
      args.onRequestJson?.(input);
      if (!(input.endpoint in jsonByEndpoint)) {
        throw new Error(
          `Missing mock JSON fixture for endpoint: ${input.endpoint}`
        );
      }
      return jsonByEndpoint[input.endpoint];
    },
    async requestText(input) {
      args.onRequestText?.(input);
      if (!(input.endpoint in textByEndpoint)) {
        throw new Error(
          `Missing mock text fixture for endpoint: ${input.endpoint}`
        );
      }
      return textByEndpoint[input.endpoint] ?? "";
    },
  };
};
