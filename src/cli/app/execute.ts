import type { CreateClientConfig, TrendSearchClient } from "../../client/public-types";
import type { EndpointCommandDefinition } from "../commands";

import { resolveGlobalOptions, toCreateClientConfig } from "../config";
import type { CliConfigStore, GlobalFlagOptions } from "../config";
import { normalizeCliError } from "../errors";
import { createCliExitSignal } from "../exit";
import { createStderrSpinner, writeErrorEnvelope, writeSuccessEnvelope } from "../output";
import type { CliIo, OutputMode } from "../output";
import { extractGlobalFlags } from "./flags";
import { loadInputPayload, parseRequestWithSchema, withCommonRequestDefaults } from "./payload";

const createEndpointEnvelope = (args: {
  endpoint: string;
  request: unknown;
  result: unknown;
  command: string;
  output: OutputMode;
  durationMs: number;
  includeRaw: boolean;
}) => {
  const endpointResult = args.result as {
    data: unknown;
    raw?: unknown;
  };

  return {
    data: endpointResult.data,
    endpoint: args.endpoint,
    meta: {
      command: args.command,
      durationMs: args.durationMs,
      output: args.output,
      timestamp: new Date().toISOString(),
    },
    ok: true as const,
    request: args.request,
    ...(args.includeRaw && endpointResult.raw !== undefined ? { raw: endpointResult.raw } : {}),
  };
};

/** Executes one endpoint command from parsed CLI input through output rendering. */
export const executeEndpointCommand = async (args: {
  definition: EndpointCommandDefinition;
  positionals: unknown[];
  options: Record<string, unknown>;
  io: CliIo;
  env: Record<string, string | undefined>;
  configStore: CliConfigStore;
  stdin: NodeJS.ReadableStream;
  createClient: (config?: CreateClientConfig) => TrendSearchClient;
  forcedRequest?: unknown;
  forcedOutput?: OutputMode;
  forcedRaw?: boolean;
}): Promise<void> => {
  const globalFlags = extractGlobalFlags(args.options);
  const resolvedGlobal = resolveGlobalOptions({
    env: args.env,
    flags: globalFlags as GlobalFlagOptions,
    stdoutIsTty: args.io.stdout.isTTY === true,
    store: args.configStore,
  });

  if (args.forcedOutput) {
    resolvedGlobal.output = args.forcedOutput;
  }

  if (args.forcedRaw !== undefined) {
    resolvedGlobal.raw = args.forcedRaw;
  }

  const spinner = createStderrSpinner({
    enabled: resolvedGlobal.spinner && resolvedGlobal.output === "pretty",
    io: args.io,
  });

  spinner.start(`Running ${args.definition.path.join(" ")}...`);

  try {
    const requestPayload =
      args.forcedRequest ??
      (resolvedGlobal.input
        ? await loadInputPayload({
            input: resolvedGlobal.input,
            stdin: args.stdin,
          })
        : args.definition.buildRequest({
            options: args.options,
            positionals: args.positionals,
          }));

    const requestWithCommonDefaults = withCommonRequestDefaults({
      hl: resolvedGlobal.hl,
      request: requestPayload,
      tz: resolvedGlobal.tz,
    });

    const request = parseRequestWithSchema({
      definition: args.definition,
      request: requestWithCommonDefaults,
    });

    const client = args.createClient(toCreateClientConfig(resolvedGlobal));
    const start = Date.now();

    const result = await args.definition.invoke(client, request, {
      debugRawResponse: resolvedGlobal.raw,
    });

    const durationMs = Date.now() - start;
    spinner.stop(`Completed ${args.definition.path.join(" ")}.`);

    writeSuccessEnvelope({
      envelope: createEndpointEnvelope({
        command: args.definition.path.join(" "),
        durationMs,
        endpoint: args.definition.id,
        includeRaw: resolvedGlobal.raw,
        output: resolvedGlobal.output,
        request,
        result,
      }),
      io: args.io,
      mode: resolvedGlobal.output,
    });
  } catch (error) {
    spinner.fail(`Failed ${args.definition.path.join(" ")}.`);
    const normalized = normalizeCliError(error);
    writeErrorEnvelope({
      error: normalized,
      io: args.io,
      mode: resolvedGlobal.output,
    });
    throw createCliExitSignal(normalized.exitCode);
  }
};
