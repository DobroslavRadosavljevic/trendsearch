import type { CliConfigStore } from "../../src/cli/config";
import type { CliIo, WritableLike } from "../../src/cli/output";
import type { TrendSearchClient } from "../../src/client/public-types";

export interface MemoryWritable extends WritableLike {
  read: () => string;
  clear: () => void;
}

export const createMemoryWritable = (isTTY = false): MemoryWritable => {
  let buffer = "";

  return {
    clear() {
      buffer = "";
    },
    isTTY,
    read() {
      return buffer;
    },
    write(chunk: string) {
      buffer += chunk;
      return true;
    },
  };
};

export const createMemoryIo = (args?: {
  stdoutIsTTY?: boolean;
  stderrIsTTY?: boolean;
}): {
  io: CliIo;
  stdout: MemoryWritable;
  stderr: MemoryWritable;
} => {
  const stdout = createMemoryWritable(args?.stdoutIsTTY ?? false);
  const stderr = createMemoryWritable(args?.stderrIsTTY ?? false);

  return {
    io: {
      stderr,
      stdout,
    },
    stderr,
    stdout,
  };
};

export const createMemoryStore = (initial: Record<string, unknown> = {}): CliConfigStore => {
  const store = new Map<string, unknown>(Object.entries(initial));

  return {
    all: () => Object.fromEntries(store.entries()),
    clear: () => {
      store.clear();
    },
    delete: (key) => {
      store.delete(key);
    },
    get: (key) => store.get(key),
    set: (key, value) => {
      store.set(key, value);
    },
  };
};

export const createMockClient = (args: {
  onCall: (name: string, input: unknown) => Promise<unknown> | unknown;
}): TrendSearchClient => {
  const call =
    (name: string) =>
    (input: unknown): Promise<unknown> => {
      try {
        return Promise.resolve(args.onCall(name, input));
      } catch (error) {
        return Promise.reject(error);
      }
    };

  return {
    autocomplete: call("autocomplete") as TrendSearchClient["autocomplete"],
    experimental: {
      categoryPicker: call(
        "experimental.categoryPicker",
      ) as TrendSearchClient["experimental"]["categoryPicker"],
      geoPicker: call("experimental.geoPicker") as TrendSearchClient["experimental"]["geoPicker"],
      interestByRegionCsv: call(
        "experimental.interestByRegionCsv",
      ) as TrendSearchClient["experimental"]["interestByRegionCsv"],
      interestOverTimeCsv: call(
        "experimental.interestOverTimeCsv",
      ) as TrendSearchClient["experimental"]["interestOverTimeCsv"],
      interestOverTimeMultirange: call(
        "experimental.interestOverTimeMultirange",
      ) as TrendSearchClient["experimental"]["interestOverTimeMultirange"],
      interestOverTimeMultirangeCsv: call(
        "experimental.interestOverTimeMultirangeCsv",
      ) as TrendSearchClient["experimental"]["interestOverTimeMultirangeCsv"],
      relatedQueriesCsv: call(
        "experimental.relatedQueriesCsv",
      ) as TrendSearchClient["experimental"]["relatedQueriesCsv"],
      relatedTopicsCsv: call(
        "experimental.relatedTopicsCsv",
      ) as TrendSearchClient["experimental"]["relatedTopicsCsv"],
      trendingArticles: call(
        "experimental.trendingArticles",
      ) as TrendSearchClient["experimental"]["trendingArticles"],
      trendingNow: call(
        "experimental.trendingNow",
      ) as TrendSearchClient["experimental"]["trendingNow"],
      trendingRss: call(
        "experimental.trendingRss",
      ) as TrendSearchClient["experimental"]["trendingRss"],
    },
    explore: call("explore") as TrendSearchClient["explore"],
    interestByRegion: call("interestByRegion") as TrendSearchClient["interestByRegion"],
    interestOverTime: call("interestOverTime") as TrendSearchClient["interestOverTime"],
    relatedQueries: call("relatedQueries") as TrendSearchClient["relatedQueries"],
    relatedTopics: call("relatedTopics") as TrendSearchClient["relatedTopics"],
    trendingArticles: call("trendingArticles") as TrendSearchClient["trendingArticles"],
    trendingNow: call("trendingNow") as TrendSearchClient["trendingNow"],
  };
};
