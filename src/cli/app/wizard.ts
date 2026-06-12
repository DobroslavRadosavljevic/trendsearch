import { Effect } from "effect";
import { Command as EffectCommand } from "effect/unstable/cli";

import type {
  CreateClientConfig,
  TrendSearchClient,
} from "../../client/public-types";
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
    Effect.gen(function* makeWizardCommand() {
      const root = yield* args.rootCommand;
      yield* promiseHandler(async () => {
        const selection = await runWizardPrompt();
        if (!selection) {
          return;
        }

        const definition = findEndpointDefinitionByPath(selection.endpointPath);
        if (!definition) {
          throw new CliUsageError({
            message: "Unknown wizard endpoint selection.",
            details: { endpointPath: selection.endpointPath },
          });
        }

        await executeEndpointCommand({
          definition,
          positionals: [],
          options: { ...root, ...options },
          io: args.io,
          env: args.env,
          configStore: args.configStore,
          stdin: args.stdin,
          createClient: args.createClient,
          forcedRequest: selection.request,
          forcedOutput: selection.output,
          forcedRaw: selection.raw,
        });
      });
    })
  ).pipe(EffectCommand.withDescription("Run the interactive endpoint wizard."));
