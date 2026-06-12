import { rm } from "node:fs/promises";
import { join, resolve } from "node:path";

interface RunResult {
  stdout: string;
  stderr: string;
}

interface NpmPackEntry {
  filename?: string;
}

const repoRoot = resolve(import.meta.dir, "..");

const readOutput = async (
  stream: ReadableStream<Uint8Array> | number | undefined | null
): Promise<string> => {
  if (typeof stream === "number" || stream === null || stream === undefined) {
    return "";
  }

  return new Response(stream).text();
};

const run = async (cmd: string, args: string[]): Promise<RunResult> => {
  const proc = Bun.spawn([cmd, ...args], {
    cwd: repoRoot,
    stdout: "pipe",
    stderr: "pipe",
  });

  const [stdout, stderr, exitCode] = await Promise.all([
    readOutput(proc.stdout),
    readOutput(proc.stderr),
    proc.exited,
  ]);

  if (exitCode !== 0) {
    throw new Error(
      `Command failed (${cmd} ${args.join(" ")}): ${stderr || stdout || `exit code ${exitCode}`}`
    );
  }

  if (stdout.trim().length > 0) {
    process.stdout.write(stdout);
  }
  if (stderr.trim().length > 0) {
    process.stderr.write(stderr);
  }

  return { stdout, stderr };
};

const main = async (): Promise<void> => {
  const packResult = await run("npm", ["pack", "--json", "--dry-run=false"]);
  const packOutput = JSON.parse(packResult.stdout) as NpmPackEntry[];
  const tarballName = packOutput?.[0]?.filename;

  if (!tarballName) {
    throw new Error("Could not determine tarball filename from npm pack.");
  }

  const tarballPath = join(repoRoot, tarballName);

  try {
    await run("bunx", ["--bun", "publint", tarballPath]);
    await run("bunx", [
      "--bun",
      "@arethetypeswrong/cli",
      "--profile",
      "esm-only",
      tarballPath,
    ]);
  } finally {
    await rm(tarballPath, { force: true });
  }
};

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
