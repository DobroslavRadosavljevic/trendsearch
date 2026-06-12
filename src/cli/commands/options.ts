import type { CliOptionDefinition } from "./types";

/** Global flags accepted by endpoint and wizard commands. */
export const globalOptions: CliOptionDefinition[] = [
  {
    key: "output",
    flags: "--output <mode>",
    description: "Output mode: pretty, json, or jsonl.",
    type: "string",
    choices: ["pretty", "json", "jsonl"],
  },
  {
    key: "raw",
    flags: "--raw",
    description: "Include raw upstream payload.",
    type: "boolean",
  },
  {
    key: "spinner",
    flags: "--no-spinner",
    description: "Enable the loading spinner.",
    type: "boolean",
  },
  {
    key: "hl",
    flags: "--hl <locale>",
    description: "Override language locale.",
    type: "string",
  },
  {
    key: "tz",
    flags: "--tz <minutes>",
    description: "Override timezone offset in minutes.",
    type: "number",
  },
  {
    key: "baseUrl",
    flags: "--base-url <url>",
    description: "Override Google Trends base URL.",
    type: "string",
  },
  {
    key: "timeoutMs",
    flags: "--timeout-ms <ms>",
    description: "HTTP timeout in milliseconds.",
    type: "number",
  },
  {
    key: "maxRetries",
    flags: "--max-retries <n>",
    description: "Maximum transport retries.",
    type: "number",
  },
  {
    key: "retryBaseDelayMs",
    flags: "--retry-base-delay-ms <ms>",
    description: "Retry base delay in milliseconds.",
    type: "number",
  },
  {
    key: "retryMaxDelayMs",
    flags: "--retry-max-delay-ms <ms>",
    description: "Retry max delay in milliseconds.",
    type: "number",
  },
  {
    key: "maxConcurrent",
    flags: "--max-concurrent <n>",
    description: "Maximum concurrent HTTP requests.",
    type: "number",
  },
  {
    key: "minDelayMs",
    flags: "--min-delay-ms <ms>",
    description: "Minimum delay between requests in milliseconds.",
    type: "number",
  },
  {
    key: "userAgent",
    flags: "--user-agent <ua>",
    description: "Custom user-agent header value.",
    type: "string",
  },
  {
    key: "input",
    flags: "--input <json-or-file-or->",
    description: "Use a JSON request payload string/file/stdin.",
    type: "string",
  },
];

/** Shared flags for explore-like endpoints. */
export const exploreLikeOptions: CliOptionDefinition[] = [
  {
    key: "geo",
    flags: "--geo <geo>",
    description: "Geo code or comma-separated geo codes.",
    type: "string-array",
  },
  {
    key: "time",
    flags: "--time <range>",
    description: "Time range (for example: today 3-m).",
    type: "string",
  },
  {
    key: "category",
    flags: "--category <id>",
    description: "Category id.",
    type: "number",
  },
  {
    key: "property",
    flags: "--property <property>",
    description: "Google property filter.",
    type: "string",
    choices: ["", "images", "news", "youtube", "froogle"],
  },
];
