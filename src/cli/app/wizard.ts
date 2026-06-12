import { Effect } from "effect";
import { Command as EffectCommand } from "effect/unstable/cli";

import type { CreateClientConfig, TrendSearchClient } from "../../client/public-types";
import type { CliConfigStore } from "../config";
import type { CliIo } from "../output";
import type { RootCommand } from "./root";

import { findEndpointDefinitionByPath } from "../commands";
import { CliUsageError } from "../errors";
import { runWizardPrompt } from "../wizard";
import { promiseHandler } from "./effect";
import { executeEndpointCommand } from "./execute";

/** Creates the interactive endpoint wizard command. */
export const makeWizardCommand = (args: {
  rootCommand: RootCommand;
  io: CliIo;
  env: Record<string, string | undefined>;
  configStore: CliConfigStore;
  stdin: NodeJS.ReadableStream;
  createClient: (config?: CreateClientConfig) => TrendSearchClient;
}) =>
  EffectCommand.make("wizard", {}, (options) =>
    Effect.gen(function* runWizardCommand() {
      const root = yield* args.rootCommand;
      yield* promiseHandler(async () => {
        const selection = await runWizardPrompt();
        if (!selection) {
          return;
        }

        const definition = findEndpointDefinitionByPath(selection.endpointPath);
        if (!definition) {
          throw new CliUsageError({
            details: { endpointPath: selection.endpointPath },
            message: "Unknown wizard endpoint selection.",
          });
        }

        await executeEndpointCommand({
          configStore: args.configStore,
          createClient: args.createClient,
          definition,
          env: args.env,
          forcedOutput: selection.output,
          forcedRaw: selection.raw,
          forcedRequest: selection.request,
          io: args.io,
          options: { ...root, ...options },
          positionals: [],
          stdin: args.stdin,
        });
      });
    }),
  ).pipe(EffectCommand.withDescription("Run the interactive endpoint wizard."));
