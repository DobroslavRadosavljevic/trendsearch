import type { CliOptionDefinition } from "./types";

/** Global flags accepted by endpoint and wizard commands. */
export const globalOptions: CliOptionDefinition[] = [
  {
    choices: ["pretty", "json", "jsonl"],
    description: "Output mode: pretty, json, or jsonl.",
    flags: "--output <mode>",
    key: "output",
    type: "string",
  },
  {
    description: "Include raw upstream payload.",
    flags: "--raw",
    key: "raw",
    type: "boolean",
  },
  {
    description: "Enable the loading spinner.",
    flags: "--no-spinner",
    key: "spinner",
    type: "boolean",
  },
  {
    description: "Override language locale.",
    flags: "--hl <locale>",
    key: "hl",
    type: "string",
  },
  {
    description: "Override timezone offset in minutes.",
    flags: "--tz <minutes>",
    key: "tz",
    type: "number",
  },
  {
    description: "Override Google Trends base URL.",
    flags: "--base-url <url>",
    key: "baseUrl",
    type: "string",
  },
  {
    description: "HTTP timeout in milliseconds.",
    flags: "--timeout-ms <ms>",
    key: "timeoutMs",
    type: "number",
  },
  {
    description: "Maximum transport retries.",
    flags: "--max-retries <n>",
    key: "maxRetries",
    type: "number",
  },
  {
    description: "Retry base delay in milliseconds.",
    flags: "--retry-base-delay-ms <ms>",
    key: "retryBaseDelayMs",
    type: "number",
  },
  {
    description: "Retry max delay in milliseconds.",
    flags: "--retry-max-delay-ms <ms>",
    key: "retryMaxDelayMs",
    type: "number",
  },
  {
    description: "Maximum concurrent HTTP requests.",
    flags: "--max-concurrent <n>",
    key: "maxConcurrent",
    type: "number",
  },
  {
    description: "Minimum delay between requests in milliseconds.",
    flags: "--min-delay-ms <ms>",
    key: "minDelayMs",
    type: "number",
  },
  {
    description: "Custom user-agent header value.",
    flags: "--user-agent <ua>",
    key: "userAgent",
    type: "string",
  },
  {
    description: "Use a JSON request payload string/file/stdin.",
    flags: "--input <json-or-file-or->",
    key: "input",
    type: "string",
  },
];

/** Shared flags for explore-like endpoints. */
export const exploreLikeOptions: CliOptionDefinition[] = [
  {
    description: "Geo code or comma-separated geo codes.",
    flags: "--geo <geo>",
    key: "geo",
    type: "string-array",
  },
  {
    description: "Time range (for example: today 3-m).",
    flags: "--time <range>",
    key: "time",
    type: "string",
  },
  {
    description: "Category id.",
    flags: "--category <id>",
    key: "category",
    type: "number",
  },
  {
    choices: ["", "images", "news", "youtube", "froogle"],
    description: "Google property filter.",
    flags: "--property <property>",
    key: "property",
    type: "string",
  },
];
