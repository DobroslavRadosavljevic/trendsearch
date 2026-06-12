import { describe, expect, it } from "@effect/vitest";

import { UnexpectedResponseError } from "../../src/errors";
import { selectWidget } from "../../src/parsers/select-widget";

describe("selectWidget", () => {
  it("returns matching widget by id", () => {
    const widget = selectWidget({
      endpoint: "test",
      id: "TIMESERIES",
      widgets: [
        {
          id: "TIMESERIES",
          request: {},
          token: "abc",
        },
      ],
    });

    expect(widget.id).toBe("TIMESERIES");
  });

  it("throws when widget is missing", () => {
    expect(() =>
      selectWidget({
        endpoint: "test",
        id: "TIMESERIES",
        widgets: [],
      }),
    ).toThrow(UnexpectedResponseError);
  });
});
