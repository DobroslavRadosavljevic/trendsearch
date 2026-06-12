import { describe, expect, it } from "@effect/vitest";

import { buildUrl } from "../../src/core/http/build-url";

describe("buildUrl", () => {
  it("builds URL with encoded query params", () => {
    const url = buildUrl({
      baseUrl: "https://trends.google.com",
      path: "/trends/api/explore",
      query: {
        hl: "en-US",
        req: '{"keyword":"typescript"}',
      },
    });

    expect(url).toContain("https://trends.google.com/trends/api/explore?");
    expect(url).toContain("hl=en-US");
    expect(url).toContain("req=%7B%22keyword%22%3A%22typescript%22%7D");
  });
});
