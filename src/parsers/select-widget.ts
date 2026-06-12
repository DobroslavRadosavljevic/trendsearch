import type { ExploreWidget } from "../schemas";

import { UnexpectedResponseError } from "../errors";

/** Selects a Google Trends explore widget by id and reports a typed error on drift. */
export const selectWidget = (args: {
  endpoint: string;
  widgets: readonly ExploreWidget[];
  id: string;
}): ExploreWidget => {
  const match = args.widgets.find((widget) => widget.id === args.id);
  if (!match) {
    throw new UnexpectedResponseError({
      endpoint: args.endpoint,
      message: `Widget '${args.id}' was not found in explore response.`,
    });
  }

  if (!match.request || !match.token) {
    throw new UnexpectedResponseError({
      endpoint: args.endpoint,
      message: `Widget '${args.id}' is missing request/token metadata.`,
    });
  }

  return match;
};
