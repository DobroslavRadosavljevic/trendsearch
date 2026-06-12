import { describe, expect, it } from "@effect/vitest";

import { runCli } from "../../src/cli/main";
import { createMemoryIo, createMemoryStore, createMockClient } from "./helpers";

const scenarios: {
  args: string[];
  expectedMethod: string;
}[] = [
  {
    args: ["autocomplete", "typescript"],
    expectedMethod: "autocomplete",
  },
  {
    args: ["explore", "typescript", "--geo", "US"],
    expectedMethod: "explore",
  },
  {
    args: ["interest-over-time", "typescript", "--geo", "US"],
    expectedMethod: "interestOverTime",
  },
  {
    args: [
      "interest-by-region",
      "typescript",
      "--geo",
      "US",
      "--resolution",
      "REGION",
    ],
    expectedMethod: "interestByRegion",
  },
  {
    args: ["related-queries", "typescript", "--geo", "US"],
    expectedMethod: "relatedQueries",
  },
  {
    args: ["related-topics", "typescript", "--geo", "US"],
    expectedMethod: "relatedTopics",
  },
  {
    args: ["trending-now", "--geo", "US"],
    expectedMethod: "trendingNow",
  },
  {
    args: ["trending-articles", "--article-key", "1,en,US"],
    expectedMethod: "trendingArticles",
  },
  {
    args: ["experimental", "trending-now", "--geo", "US"],
    expectedMethod: "experimental.trendingNow",
  },
  {
    args: ["experimental", "trending-articles", "--article-key", "1,en,US"],
    expectedMethod: "experimental.trendingArticles",
  },
  {
    args: ["experimental", "trending-rss", "--geo", "US"],
    expectedMethod: "experimental.trendingRss",
  },
  {
    args: ["experimental", "geo-picker"],
    expectedMethod: "experimental.geoPicker",
  },
  {
    args: ["experimental", "category-picker"],
    expectedMethod: "experimental.categoryPicker",
  },
  {
    args: [
      "experimental",
      "interest-over-time-multirange",
      "typescript",
      "--ranges",
      "2024-01-01 2024-02-01,2024-03-01 2024-04-01",
    ],
    expectedMethod: "experimental.interestOverTimeMultirange",
  },
  {
    args: [
      "experimental",
      "interest-over-time-csv",
      "typescript",
      "--geo",
      "US",
    ],
    expectedMethod: "experimental.interestOverTimeCsv",
  },
  {
    args: [
      "experimental",
      "interest-over-time-multirange-csv",
      "typescript",
      "--ranges",
      "2024-01-01 2024-02-01,2024-03-01 2024-04-01",
    ],
    expectedMethod: "experimental.interestOverTimeMultirangeCsv",
  },
  {
    args: [
      "experimental",
      "interest-by-region-csv",
      "typescript",
      "--geo",
      "US",
      "--resolution",
      "REGION",
    ],
    expectedMethod: "experimental.interestByRegionCsv",
  },
  {
    args: ["experimental", "related-queries-csv", "typescript", "--geo", "US"],
    expectedMethod: "experimental.relatedQueriesCsv",
  },
  {
    args: ["experimental", "related-topics-csv", "typescript", "--geo", "US"],
    expectedMethod: "experimental.relatedTopicsCsv",
  },
];

describe("cli command mapping", () => {
  it("routes every command to the expected client method", async () => {
    for (const scenario of scenarios) {
      let calledMethod = "";
      let calledInput: unknown;

      const { io, stdout } = createMemoryIo();
      const store = createMemoryStore();
      const client = createMockClient({
        onCall: async (method, input) => {
          calledMethod = method;
          calledInput = input;
          return {
            data: {
              method,
            },
          };
        },
      });

      const exitCode = await runCli({
        argv: [
          "node",
          "trendsearch",
          ...scenario.args,
          "--output",
          "json",
          "--no-spinner",
        ],
        io,
        env: {},
        configStore: store,
        createClient: () => client,
      });

      expect(exitCode).toBe(0);
      expect(calledMethod).toBe(scenario.expectedMethod);
      expect(calledInput).toBeDefined();

      const payload = JSON.parse(stdout.read()) as {
        ok: boolean;
        endpoint: string;
      };

      expect(payload.ok).toBe(true);
      expect(payload.endpoint).toBe(scenario.expectedMethod);
    }
  });

  it("accepts shared flags before the leaf command", async () => {
    let calledMethod = "";

    const { io, stdout } = createMemoryIo();
    const store = createMemoryStore();
    const client = createMockClient({
      onCall: async (method) => {
        calledMethod = method;
        return { data: { method } };
      },
    });

    const exitCode = await runCli({
      argv: [
        "node",
        "trendsearch",
        "--output",
        "json",
        "--no-spinner",
        "autocomplete",
        "typescript",
      ],
      io,
      env: {},
      configStore: store,
      createClient: () => client,
    });

    expect(exitCode).toBe(0);
    expect(calledMethod).toBe("autocomplete");
    expect(JSON.parse(stdout.read())).toMatchObject({
      ok: true,
      endpoint: "autocomplete",
    });
  });

  it("passes all variadic keywords to explore-like commands", async () => {
    let calledInput: unknown;

    const { io } = createMemoryIo();
    const store = createMemoryStore();
    const client = createMockClient({
      onCall: async (_method, input) => {
        calledInput = input;
        return { data: {} };
      },
    });

    const exitCode = await runCli({
      argv: [
        "node",
        "trendsearch",
        "explore",
        "typescript",
        "javascript",
        "--output",
        "json",
        "--no-spinner",
      ],
      io,
      env: {},
      configStore: store,
      createClient: () => client,
    });

    expect(exitCode).toBe(0);
    expect(calledInput).toMatchObject({
      keywords: ["typescript", "javascript"],
    });
  });

  it("builds comma-separated geo arrays for explore-like commands", async () => {
    let calledInput: unknown;

    const { io } = createMemoryIo();
    const client = createMockClient({
      onCall: async (_method, input) => {
        calledInput = input;
        return { data: {} };
      },
    });

    const exitCode = await runCli({
      argv: [
        "node",
        "trendsearch",
        "explore",
        "typescript",
        "--geo",
        "US,CA",
        "--output",
        "json",
        "--no-spinner",
      ],
      io,
      env: {},
      configStore: createMemoryStore(),
      createClient: () => client,
    });

    expect(exitCode).toBe(0);
    expect(calledInput).toMatchObject({
      keywords: ["typescript"],
      geo: ["US", "CA"],
    });
  });

  it("builds trending RSS request payloads", async () => {
    let calledInput: unknown;

    const { io } = createMemoryIo();
    const client = createMockClient({
      onCall: async (_method, input) => {
        calledInput = input;
        return { data: { items: [] } };
      },
    });

    const exitCode = await runCli({
      argv: [
        "node",
        "trendsearch",
        "experimental",
        "trending-rss",
        "--geo",
        "GB",
        "--output",
        "json",
        "--no-spinner",
      ],
      io,
      env: {},
      configStore: createMemoryStore(),
      createClient: () => client,
    });

    expect(exitCode).toBe(0);
    expect(calledInput).toEqual({ geo: "GB" });
  });

  it("builds JSON article-key payloads", async () => {
    let calledInput: unknown;

    const { io } = createMemoryIo();
    const client = createMockClient({
      onCall: async (_method, input) => {
        calledInput = input;
        return { data: { articles: [] } };
      },
    });

    const exitCode = await runCli({
      argv: [
        "node",
        "trendsearch",
        "trending-articles",
        "--article-key",
        '[1,"en","US"]',
        "--article-count",
        "2",
        "--output",
        "json",
        "--no-spinner",
      ],
      io,
      env: {},
      configStore: createMemoryStore(),
      createClient: () => client,
    });

    expect(exitCode).toBe(0);
    expect(calledInput).toEqual({
      articleKeys: [[1, "en", "US"]],
      articleCount: 2,
    });
  });
});
