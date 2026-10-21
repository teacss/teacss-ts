import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { assertArtifactIntegrity, assertUnpublished, npmRegistry, recordArtifacts, releasePackages } from "./release-artifacts.mjs";
import { releaseVscode } from "./release-vscode.mjs";

const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function executeCommand(command, args, options) {
  return execFileSync(command, args, { stdio: "inherit", ...options });
}

export function parseReleaseArguments(args) {
  if (args.length === 0) return { dryRun: false };
  if (args.length === 1 && args[0] === "--dry-run") return { dryRun: true };

  const unknownOption = args.find((arg) => arg !== "--dry-run") ?? args[1];
  throw new Error(`Unknown option: ${unknownOption}\nUsage: bun run release [--dry-run]`);
}

export async function releaseWorkspace({ dryRun = false, environment = process.env, root = workspaceRoot, fetchRegistry = fetch, log = console.log, releaseExtension = releaseVscode, runCommand = executeCommand } = {}) {
  const localEnvironment = { ...environment };
  delete localEnvironment.VSCE_PAT;
  const localOptions = { cwd: root, env: localEnvironment };
  const readCommand = (command, args) => runCommand(command, args, { ...localOptions, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  const commit = readCommand("git", ["rev-parse", "HEAD"]);
  const assertSnapshot = () => {
    if (readCommand("git", ["status", "--porcelain", "--untracked-files=all"])) throw new Error("Release requires a clean Git worktree; commit or move pending changes before publishing");
    if (readCommand("git", ["rev-parse", "HEAD"]) !== commit) throw new Error(`Release HEAD changed; restore ${commit} and follow docs/guides/npm-release-recovery.md if any package was published`);
  };
  assertSnapshot();
  const { version, packageManager } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const bunVersion = readCommand("bun", ["--version"]);
  if (packageManager !== `bun@${bunVersion}`) throw new Error(`Release requires ${packageManager}; actual Bun is ${bunVersion}`);
  const packages = releasePackages(root, version);
  await assertUnpublished(packages, fetchRegistry);
  if (!dryRun) runCommand("npm", ["whoami", `--registry=${npmRegistry}`], localOptions);
  runCommand("bun", ["install", "--frozen-lockfile"], localOptions);
  assertSnapshot();
  runCommand("bun", ["run", "prepare:release"], localOptions);
  runCommand("bun", ["run", "verify"], localOptions);
  assertSnapshot();
  runCommand("bun", ["run", "check:browser"], localOptions);
  assertSnapshot();
  const { directory, record, recordPath } = recordArtifacts({ root, packages, commit, version, packageManager, dryRun, runCommand, localOptions });
  log(`[release] Recovery record and artifact integrity: ${recordPath}`);
  assertSnapshot();
  if (dryRun) {
    log(`[release] Dry run complete: ${recordPath}`);
    return recordPath;
  }
  // Recheck after the build; Bun also rejects a version published in the gap
  // between this lookup and upload, rather than silently skipping it like Nx.
  await assertUnpublished(packages, fetchRegistry);
  for (const artifact of record.packages) {
    assertSnapshot();
    assertArtifactIntegrity(directory, artifact);
    runCommand("bun", ["publish", join(directory, artifact.file), `--registry=${npmRegistry}`, "--tag=latest", "--access=public"], localOptions);
  }
  assertSnapshot();
  if (!record.vscode) {
    log(`[release] Skipped the VS Code Marketplace: it does not accept the prerelease version ${version}`);
    return recordPath;
  }
  assertArtifactIntegrity(directory, record.vscode);
  releaseExtension({ environment, artifactPath: join(directory, record.vscode.file) });
  return recordPath;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    await releaseWorkspace(parseReleaseArguments(process.argv.slice(2)));
  } catch (error) {
    console.error(`[release] ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}
