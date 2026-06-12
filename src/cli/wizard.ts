import * as NodeServices from "@effect/platform-node/NodeServices";
import { Effect } from "effect";
import { Prompt } from "effect/unstable/cli";

import type { OutputMode } from "./output";

import { endpointManifest, findEndpointDefinitionByPath } from "./commands";
import { CliUsageError } from "./errors";

/** Final interactive wizard selection passed to the endpoint executor. */
export interface WizardSelection {
  /** Endpoint command path selected by the user. */
  endpointPath: string[];
  /** Parsed request payload entered as JSON. */
  request: unknown;
  /** Output mode selected for the command run. */
  output: OutputMode;
  /** Whether to include raw upstream response data. */
  raw: boolean;
}

const parseJsonInput = (value: string): unknown => {
  try {
    return JSON.parse(value);
  } catch {
    throw new CliUsageError({
      message: "Request payload must be valid JSON.",
      details: { input: value },
    });
  }
};

const promptText = (prompt: Prompt.Prompt<string>): Promise<string> =>
  Effect.runPromise(
    Prompt.run(prompt).pipe(Effect.provide(NodeServices.layer))
  );

const promptValue = <A>(prompt: Prompt.Prompt<A>): Promise<A> =>
  Effect.runPromise(
    Prompt.run(prompt).pipe(Effect.provide(NodeServices.layer))
  );

/** Runs the native Effect interactive endpoint wizard. */
export const runWizardPrompt = async (): Promise<
  WizardSelection | undefined
> => {
  const endpoint = await promptValue(
    Prompt.select({
      message: "Choose an endpoint",
      choices: endpointManifest.map((item) => ({
        value: item.path.join(" "),
        title: item.path.join(" "),
        description: item.summary,
      })),
    })
  );

  const endpointPath = endpoint
    .split(" ")
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0);

  const definition = findEndpointDefinitionByPath(endpointPath);
  if (!definition) {
    return undefined;
  }

  const requestText = await promptText(
    Prompt.text({
      message: "Request JSON payload",
      default: '{"keywords":["typescript"],"geo":"US"}',
      validate: (value) => {
        if (value.trim().length === 0) {
          return Effect.fail("Request JSON is required.");
        }

        try {
          parseJsonInput(value);
          return Effect.succeed(value);
        } catch {
          return Effect.fail("Request must be valid JSON.");
        }
      },
    })
  );

  const output = await promptValue(
    Prompt.select({
      message: "Choose output mode",
      choices: [
        { value: "pretty", title: "pretty" },
        { value: "json", title: "json" },
        { value: "jsonl", title: "jsonl" },
      ],
    })
  );

  const raw = await promptValue(
    Prompt.confirm({
      message: "Include raw upstream response?",
      initial: false,
    })
  );

  return {
    endpointPath,
    request: parseJsonInput(requestText),
    output,
    raw,
  };
};
