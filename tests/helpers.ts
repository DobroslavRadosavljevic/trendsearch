import { readFile } from "node:fs/promises";
import path from "node:path";

import type { EndpointContext } from "../src/endpoints/shared";

const root = path.resolve(import.meta.dirname);

export const fixtureText = (...parts: string[]): Promise<string> => {
  const filepath = path.join(root, "fixtures", "raw", ...parts);
  return readFile(filepath, "utf-8");
};

export const fixtureJson = async <T = unknown>(...parts: string[]): Promise<T> => {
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
    requestJson(input) {
      args.onRequestJson?.(input);
      if (!(input.endpoint in jsonByEndpoint)) {
        return Promise.reject(
          new Error(`Missing mock JSON fixture for endpoint: ${input.endpoint}`),
        );
      }
      return Promise.resolve(jsonByEndpoint[input.endpoint]);
    },
    requestText(input) {
      args.onRequestText?.(input);
      if (!(input.endpoint in textByEndpoint)) {
        return Promise.reject(
          new Error(`Missing mock text fixture for endpoint: ${input.endpoint}`),
        );
      }
      return Promise.resolve(textByEndpoint[input.endpoint] ?? "");
    },
  };
};
