import type {
  CreateClientConfig,
  TrendSearchClient,
} from "../../client/public-types";
import type { EndpointCommandDefinition } from "../commands";

import {
  type CliConfigStore,
  type GlobalFlagOptions,
  resolveGlobalOptions,
  toCreateClientConfig,
} from "../config";
import { normalizeCliError } from "../errors";
import { createCliExitSignal } from "../exit";
import {
  type CliIo,
  type OutputMode,
  createStderrSpinner,
  writeErrorEnvelope,
  writeSuccessEnvelope,
} from "../output";
import { extractGlobalFlags } from "./flags";
import {
  loadInputPayload,
  parseRequestWithSchema,
  withCommonRequestDefaults,
} from "./payload";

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
    ok: true as const,
    endpoint: args.endpoint,
    request: args.request,
    data: endpointResult.data,
    meta: {
      command: args.command,
      durationMs: args.durationMs,
      timestamp: new Date().toISOString(),
      output: args.output,
    },
    ...(args.includeRaw && endpointResult.raw !== undefined
      ? { raw: endpointResult.raw }
      : {}),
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
    flags: globalFlags as GlobalFlagOptions,
    env: args.env,
    store: args.configStore,
    stdoutIsTty: args.io.stdout.isTTY === true,
  });

  if (args.forcedOutput) {
    resolvedGlobal.output = args.forcedOutput;
  }

  if (args.forcedRaw !== undefined) {
    resolvedGlobal.raw = args.forcedRaw;
  }

  const spinner = createStderrSpinner({
    io: args.io,
    enabled: resolvedGlobal.spinner && resolvedGlobal.output === "pretty",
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
            positionals: args.positionals,
            options: args.options,
          }));

    const requestWithCommonDefaults = withCommonRequestDefaults({
      request: requestPayload,
      hl: resolvedGlobal.hl,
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
      io: args.io,
      mode: resolvedGlobal.output,
      envelope: createEndpointEnvelope({
        endpoint: args.definition.id,
        request,
        result,
        command: args.definition.path.join(" "),
        output: resolvedGlobal.output,
        durationMs,
        includeRaw: resolvedGlobal.raw,
      }),
    });
  } catch (error) {
    spinner.fail(`Failed ${args.definition.path.join(" ")}.`);
    const normalized = normalizeCliError(error);
    writeErrorEnvelope({
      io: args.io,
      mode: resolvedGlobal.output,
      error: normalized,
    });
    throw createCliExitSignal(normalized.exitCode);
  }
};
