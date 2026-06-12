import { Command as EffectCommand } from "effect/unstable/cli";

import { globalFlagConfig } from "./flags";

/** Creates the root `trendsearch` command with shared global flags. */
export const makeRootCommand = () =>
  EffectCommand.make("trendsearch").pipe(
    EffectCommand.withSharedFlags(globalFlagConfig),
    EffectCommand.withDescription(
      "Google Trends SDK CLI for stable + experimental endpoints."
    )
  );

export type RootCommand = ReturnType<typeof makeRootCommand>;
