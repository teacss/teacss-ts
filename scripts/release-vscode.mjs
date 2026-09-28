import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const extensionDir = join(workspaceRoot, "packages-integrations", "vscode");
const vsixPath = join(extensionDir, "teacss.vsix");
const vsceCliPath = join(extensionDir, "node_modules", "@vscode", "vsce", "vsce");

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
  throw new Error(`Unknown option: ${unknownOption}\nUsage: bun run release:vscode [--dry-run]`);
}

export function releaseVscode({ artifactExists = existsSync, artifactPath, dryRun = false, environment = process.env, log = console.log, runCommand = executeCommand } = {}) {
  const marketplaceOptions = { cwd: workspaceRoot, env: environment };
  const localOptions = { cwd: workspaceRoot, env: withoutMarketplaceToken(environment) };

  if (artifactPath === undefined) runCommand("bun", ["run", "--filter", "@teacss/vscode", "package"], localOptions);
  const uploadPath = artifactPath ?? vsixPath;

  if (!artifactExists(uploadPath)) {
    throw new Error(`VSIX was not created at ${uploadPath}`);
  }

  if (dryRun) {
    log(`[release:vscode] Dry run complete: ${uploadPath}`);
    return;
  }

  runCommand(process.execPath, [vsceCliPath, "publish", "--packagePath", uploadPath], marketplaceOptions);
}

function main() {
  releaseVscode(parseReleaseArguments(process.argv.slice(2)));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (error) {
    console.error(`[release:vscode] ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}
