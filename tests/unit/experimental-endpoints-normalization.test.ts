import { describe, expect, it } from "@effect/vitest";

import { interestOverTimeMultirangeEndpoint } from "../../src/endpoints/experimental/interest-over-time-multirange";
import { createMockContext, fixtureJson } from "../helpers";

describe("experimental endpoint normalization", () => {
  it("returns multirange timeline rows", async () => {
    const ctx = createMockContext({
      jsonByEndpoint: {
        "experimental.interestOverTimeMultirange.explore": await fixtureJson(
          "explore",
          "ok.json"
        ),
        "experimental.interestOverTimeMultirange": await fixtureJson(
          "interest-over-time-multirange",
          "ok.json"
        ),
      },
    });

    const result = await interestOverTimeMultirangeEndpoint(ctx, {
      keyword: "typescript",
      ranges: [
        { time: "2024-01-01 2024-02-01", geo: "US" },
        { time: "2024-03-01 2024-04-01", geo: "US" },
      ],
    });
    expect(result.data.timeline.length).toBe(1);
    expect(result.data.timeline[0]?.columnData?.length).toBe(2);
  });
});
