import { mkdir } from "node:fs/promises";
import path from "node:path";

import { createClient, isEndpointUnavailableError } from "../src";

const root = path.resolve(import.meta.dir, "..");
const fixturesRoot = path.join(root, "tests", "fixtures", "raw");
const throttleMs = 1000;

const pause = async (): Promise<void> => {
  await Bun.sleep(throttleMs);
};

const writeJson = async (relativePath: string, data: unknown): Promise<void> => {
  const filepath = path.join(fixturesRoot, relativePath);
  await mkdir(path.dirname(filepath), { recursive: true });
  await Bun.write(filepath, `${JSON.stringify(data, null, 2)}\n`);
};

const writeText = async (relativePath: string, data: string): Promise<void> => {
  const filepath = path.join(fixturesRoot, relativePath);
  await mkdir(path.dirname(filepath), { recursive: true });
  await Bun.write(filepath, data);
};

const fetchRpcText = async (args: {
  rpcId: "i0OFE" | "w4opAf";
  payload: string;
}): Promise<string> => {
  const fReq = JSON.stringify([[[args.rpcId, args.payload, null, "generic"]]]);

  const response = await fetch("https://trends.google.com/_/TrendsUi/data/batchexecute", {
    body: new URLSearchParams({ "f.req": fReq }).toString(),
    headers: {
      "content-type": "application/x-www-form-urlencoded;charset=UTF-8",
    },
    method: "POST",
  });

  return response.text();
};

const main = async (): Promise<void> => {
  const client = createClient({
    rateLimit: { maxConcurrent: 1, minDelayMs: throttleMs },
    retries: { baseDelayMs: 750, maxDelayMs: 4000, maxRetries: 2 },
  });

  const autocomplete = await client.autocomplete(
    { keyword: "typescript" },
    { debugRawResponse: true },
  );
  await writeJson("autocomplete/ok.json", autocomplete.raw);
  await pause();

  const explore = await client.explore(
    { geo: "US", keywords: ["typescript"] },
    { debugRawResponse: true },
  );
  await writeJson("explore/ok.json", explore.raw);
  await pause();

  const interestOverTime = await client.interestOverTime(
    { geo: "US", keywords: ["typescript"] },
    { debugRawResponse: true },
  );
  await writeJson("interest-over-time/ok.json", interestOverTime.raw);
  await pause();

  const interestByRegion = await client.interestByRegion(
    { geo: "US", keywords: ["typescript"] },
    { debugRawResponse: true },
  );
  await writeJson("interest-by-region/ok.json", interestByRegion.raw);
  await pause();

  const relatedQueries = await client.relatedQueries(
    { geo: "US", keywords: ["typescript"] },
    { debugRawResponse: true },
  );
  await writeJson("related-queries/ok.json", relatedQueries.raw);
  await pause();

  const relatedTopics = await client.relatedTopics(
    { geo: "US", keywords: ["typescript"] },
    { debugRawResponse: true },
  );
  await writeJson("related-topics/ok.json", relatedTopics.raw);
  await pause();

  const geoPicker = await client.experimental.geoPicker({}, { debugRawResponse: true });
  await writeJson("geo-picker/ok.json", geoPicker.raw);
  await pause();

  const categoryPicker = await client.experimental.categoryPicker({}, { debugRawResponse: true });
  await writeJson("category-picker/ok.json", categoryPicker.raw);
  await pause();

  const multirange = await client.experimental.interestOverTimeMultirange(
    {
      keyword: "typescript",
      ranges: [
        { geo: "US", time: "2024-01-01 2024-02-01" },
        { geo: "US", time: "2024-03-01 2024-04-01" },
      ],
    },
    { debugRawResponse: true },
  );
  await writeJson("interest-over-time-multirange/ok.json", multirange.raw);
  await pause();

  const writeCsvFixture = async (args: {
    endpoint:
      | "interestOverTimeCsv"
      | "interestOverTimeMultirangeCsv"
      | "interestByRegionCsv"
      | "relatedQueriesCsv"
      | "relatedTopicsCsv";
    filename: string;
    task: () => Promise<{ raw?: unknown }>;
  }): Promise<void> => {
    try {
      const result = await args.task();
      if (typeof result.raw === "string") {
        await writeText(`csv/${args.filename}`, result.raw);
      }
    } catch (error) {
      if (
        isEndpointUnavailableError(error) ||
        (error instanceof Error && error.message.includes("HTTP 401"))
      ) {
        console.warn(`Skipping ${args.endpoint} fixture: endpoint unavailable.`);
      } else {
        throw error;
      }
    }
    await pause();
  };

  await writeCsvFixture({
    endpoint: "interestOverTimeCsv",
    filename: "interest-over-time.csv",
    task: () =>
      client.experimental.interestOverTimeCsv(
        { geo: "US", keywords: ["typescript"], time: "today 3-m" },
        { debugRawResponse: true },
      ),
  });

  await writeCsvFixture({
    endpoint: "interestOverTimeMultirangeCsv",
    filename: "interest-over-time-multirange.csv",
    task: () =>
      client.experimental.interestOverTimeMultirangeCsv(
        {
          keyword: "typescript",
          ranges: [
            { geo: "US", time: "2024-01-01 2024-02-01" },
            { geo: "US", time: "2024-03-01 2024-04-01" },
          ],
        },
        { debugRawResponse: true },
      ),
  });

  await writeCsvFixture({
    endpoint: "interestByRegionCsv",
    filename: "interest-by-region.csv",
    task: () =>
      client.experimental.interestByRegionCsv(
        { geo: "US", keywords: ["typescript"], resolution: "REGION" },
        { debugRawResponse: true },
      ),
  });

  await writeCsvFixture({
    endpoint: "relatedQueriesCsv",
    filename: "related-queries.csv",
    task: () =>
      client.experimental.relatedQueriesCsv(
        { geo: "US", keywords: ["typescript"], time: "today 3-m" },
        { debugRawResponse: true },
      ),
  });

  await writeCsvFixture({
    endpoint: "relatedTopicsCsv",
    filename: "related-topics.csv",
    task: () =>
      client.experimental.relatedTopicsCsv(
        { geo: "US", keywords: ["typescript"], time: "today 3-m" },
        { debugRawResponse: true },
      ),
  });

  const trendingNowText = await fetchRpcText({
    payload: '[null,null,"US",0,"en",24,1]',
    rpcId: "i0OFE",
  });
  await writeText("trending-now/ok.txt", trendingNowText);
  await pause();

  const trendingNow = await client.trendingNow(
    { geo: "US", hours: 24, language: "en" },
    { debugRawResponse: true },
  );
  const articleKeys = trendingNow.data.items[0]?.articleKeys ?? [];
  if (articleKeys.length > 0) {
    const serializedKeys = articleKeys
      .slice(0, 1)
      .map((key) => `[${key[0]},"${key[1]}","${key[2]}"]`)
      .join(",");

    const trendingArticlesText = await fetchRpcText({
      payload: `[[${serializedKeys}],2]`,
      rpcId: "w4opAf",
    });
    await writeText("trending-articles/ok.txt", trendingArticlesText);
  }

  console.log("Fixture recording completed.");
};

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
