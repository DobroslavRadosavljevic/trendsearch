import type { EndpointCommandDefinition } from "./types";

import { experimentalCommands } from "./experimental";
import { stableCommands } from "./stable";

/** Complete CLI endpoint manifest, grouped by stability in source files. */
export const endpointManifest: EndpointCommandDefinition[] = [
  ...stableCommands,
  ...experimentalCommands,
];

/** Finds a command definition by its CLI path segments. */
export const findEndpointDefinitionByPath = (
  path: string[],
): EndpointCommandDefinition | undefined =>
  endpointManifest.find(
    (item) =>
      item.path.length === path.length &&
      item.path.every((segment, index) => segment === path[index]),
  );
