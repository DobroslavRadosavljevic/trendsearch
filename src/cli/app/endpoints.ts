import { Effect, Option } from "effect";
import { Argument, Command as EffectCommand } from "effect/unstable/cli";

import type {
  CreateClientConfig,
  TrendSearchClient,
} from "../../client/public-types";
import type { EndpointCommandDefinition } from "../commands";
import type { CliConfigStore } from "../config";
import type { CliIo } from "../output";
import type { RootCommand } from "./root";

import { endpointManifest } from "../commands";
import { promiseHandler } from "./effect";
import { executeEndpointCommand } from "./execute";
import { makeOptionConfig } from "./flags";

const optionToUndefined = <A>(value: Option.Option<A>): A | undefined =>
  Option.isSome(value) ? value.value : undefined;

const makeEndpointCommand = (args: {
  rootCommand: RootCommand;
  definition: EndpointCommandDefinition;
  io: CliIo;
  env: Record<string, string | undefined>;
  configStore: CliConfigStore;
  stdin: NodeJS.ReadableStream;
  createClient: (config?: CreateClientConfig) => TrendSearchClient;
}) => {
  const leaf = args.definition.path.at(-1) ?? args.definition.id;
  const makeArgument = (arg: EndpointCommandDefinition["args"][number]) => {
    const name = arg.label.replaceAll(/[<>[\].]/g, "");
    if (arg.label.includes("...")) {
      return Argument.string(name).pipe(
        Argument.variadic({ min: 0 }),
        Argument.withDescription(arg.description)
      );
    }

    if (arg.label.startsWith("[")) {
      return Argument.string(name).pipe(
        Argument.optional,
        Argument.map(optionToUndefined),
        Argument.withDescription(arg.description)
      );
    }

    return Argument.string(name).pipe(
      Argument.withDescription(arg.description)
    );
  };

  const config = {
    ...makeOptionConfig(args.definition.options),
    ...Object.fromEntries(
      args.definition.args.map((arg, index) => [
        `argument${index}`,
        makeArgument(arg),
      ])
    ),
  };

  return EffectCommand.make(leaf, config, (input) =>
    Effect.gen(function* makeEndpointCommand() {
      const root = yield* args.rootCommand;
      const merged = { ...root, ...(input as Record<string, unknown>) };
      yield* promiseHandler(() =>
        executeEndpointCommand({
          definition: args.definition,
          positionals: args.definition.args.map((_, index) => {
            const key = `argument${index}`;
            return merged[key];
          }),
          options: merged,
          io: args.io,
          env: args.env,
          configStore: args.configStore,
          stdin: args.stdin,
          createClient: args.createClient,
        })
      );
    })
  ).pipe(EffectCommand.withDescription(args.definition.summary));
};

/** Builds stable and experimental endpoint subcommands from the endpoint manifest. */
export const makeEndpointCommands = (args: {
  rootCommand: RootCommand;
  io: CliIo;
  env: Record<string, string | undefined>;
  configStore: CliConfigStore;
  stdin: NodeJS.ReadableStream;
  createClient: (config?: CreateClientConfig) => TrendSearchClient;
}) => {
  const byRoot = new Map<string, ReturnType<typeof makeEndpointCommand>[]>();
  const direct: ReturnType<typeof makeEndpointCommand>[] = [];

  for (const definition of endpointManifest) {
    const command = makeEndpointCommand({ ...args, definition });
    if (definition.path.length === 1) {
      direct.push(command);
      continue;
    }

    const [root] = definition.path;
    const commands = byRoot.get(root) ?? [];
    commands.push(command);
    byRoot.set(root, commands);
  }

  const grouped = [...byRoot.entries()].map(([root, commands]) =>
    EffectCommand.make(root).pipe(
      EffectCommand.withDescription(`${root} commands.`),
      EffectCommand.withSubcommands(commands)
    )
  );

  return [...direct, ...grouped];
};
