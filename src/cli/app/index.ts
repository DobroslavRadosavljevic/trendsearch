import { Command as EffectCommand } from "effect/unstable/cli";

import type { CreateProgramOptions, TrendsearchCommand } from "./types";

import { createClient as defaultCreateClient } from "../../client/create-client";
import { makeConfigCommands } from "./config";
import { makeEndpointCommands } from "./endpoints";
import { makeRootCommand } from "./root";
import { makeWizardCommand } from "./wizard";

export type { CreateProgramOptions, TrendsearchCommand } from "./types";

/** Creates the native Effect CLI command tree for `trendsearch`. */
export const createProgram = (
  options: CreateProgramOptions
): TrendsearchCommand => {
  const createClient = options.createClient ?? defaultCreateClient;
  const rootCommand = makeRootCommand();

  const shared = {
    rootCommand,
    io: options.io,
    env: options.env,
    configStore: options.configStore,
    stdin: options.stdin,
    createClient,
  };

  return rootCommand.pipe(
    EffectCommand.withSubcommands([
      ...makeEndpointCommands(shared),
      makeConfigCommands({
        rootCommand,
        io: options.io,
        env: options.env,
        store: options.configStore,
      }),
      makeWizardCommand(shared),
    ])
  ) as TrendsearchCommand;
};
