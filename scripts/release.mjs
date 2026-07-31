import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { releaseVscode } from "./release-vscode.mjs";

const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const npmRegistry = "https://registry.npmjs.org/";

function executeCommand(command, args, options) {
  execFileSync(command, args, { ...options, stdio: "inherit" });
}

function withoutMarketplaceToken(environment) {
  const localEnvironment = { ...environment };
  delete localEnvironment.VSCE_PAT;
  return localEnvironment;
}

export function parseReleaseArguments(args) {
  if (args.length === 0) return { dryRun: false };
  if (args.length === 1 && args[0] === "--dry-run") return { dryRun: true };

  const unknownOption = args.find((arg) => arg !== "--dry-run") ?? args[1];
  throw new Error(`Unknown option: ${unknownOption}\nUsage: bun run release [--dry-run]`);
}

export function releaseWorkspace({ dryRun = false, environment = process.env, releaseExtension = releaseVscode, runCommand = executeCommand } = {}) {
  const localEnvironment = withoutMarketplaceToken(environment);
  const localOptions = { cwd: workspaceRoot, env: localEnvironment };

  runCommand("npm", ["whoami", `--registry=${npmRegistry}`], localOptions);
  runCommand("bun", ["run", "prepare:release"], localOptions);
  runCommand("bun", ["run", "verify"], localOptions);
  runCommand("bunx", ["nx", "release", "publish", ...(dryRun ? ["--dry-run"] : [])], {
    cwd: workspaceRoot,
    env: { ...localEnvironment, NX_DAEMON: "false" },
  });
  releaseExtension({ dryRun, environment });
}

function main() {
  releaseWorkspace(parseReleaseArguments(process.argv.slice(2)));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (error) {
    console.error(`[release] ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}
