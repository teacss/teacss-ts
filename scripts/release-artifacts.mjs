import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const npmRegistry = "https://registry.npmjs.org/";

export function releasePackages(root, version) {
  const packages = [];
  for (const group of ["packages-engine", "packages-presets", "packages-integrations"]) {
    const directory = join(root, group);
    if (!existsSync(directory)) continue;
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const packageRoot = join(directory, entry.name);
      if (!entry.isDirectory() || !existsSync(join(packageRoot, "package.json"))) continue;
      const manifest = JSON.parse(readFileSync(join(packageRoot, "package.json"), "utf8"));
      if (manifest.version !== version) throw new Error(`${manifest.name}: expected release version ${version}, received ${manifest.version}`);
      if (!manifest.private) packages.push({ root: packageRoot, manifest });
    }
  }
  if (packages.length === 0) throw new Error("No public release packages found");
  return orderReleasePackages(packages);
}

export function orderReleasePackages(packages) {
  const byName = new Map(packages.map((pkg) => [pkg.manifest.name, pkg]));
  if (byName.size !== packages.length) throw new Error("Duplicate release package names");
  const visiting = new Set();
  const visited = new Set();
  const ordered = [];
  function visit(pkg) {
    const { name } = pkg.manifest;
    if (visiting.has(name)) throw new Error(`Circular runtime dependency in release packages: ${name}`);
    if (visited.has(name)) return;
    visiting.add(name);
    const dependencies = { ...pkg.manifest.dependencies, ...pkg.manifest.optionalDependencies, ...pkg.manifest.peerDependencies };
    for (const dependency of Object.keys(dependencies).sort()) {
      if (byName.has(dependency)) visit(byName.get(dependency));
    }
    visiting.delete(name);
    visited.add(name);
    ordered.push(pkg);
  }
  for (const pkg of [...packages].sort((a, b) => a.manifest.name.localeCompare(b.manifest.name))) visit(pkg);
  return ordered;
}

const lookupAttempts = 3;

export async function assertUnpublished(packages, fetchRegistry = fetch) {
  const existing = await Promise.all(
    packages.map(async ({ manifest }) => {
      const target = `${manifest.name}@${manifest.version}`;
      let response;
      // Retry network errors: the pre-publish check runs after the long gate, when pooled sockets may be stale.
      for (let attempt = 1; !response; attempt++) {
        try {
          response = await fetchRegistry(`${npmRegistry}${encodeURIComponent(manifest.name)}/${manifest.version}`, { signal: AbortSignal.timeout(30_000), redirect: "error" });
        } catch (error) {
          if (attempt >= lookupAttempts) throw new Error(`Registry lookup failed for ${target}: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
      if (response.status === 404) return null;
      if (response.ok) return target;
      throw new Error(`Registry lookup failed for ${target}: HTTP ${response.status}; only HTTP 404 means unpublished`);
    }),
  );
  const published = existing.filter(Boolean);
  if (published.length) throw new Error(`Already published: ${published.join(", ")}. Use a new release version, or follow docs/guides/npm-release-recovery.md for a partial release.`);
}

function summarizeArtifact(directory, file) {
  const bytes = readFileSync(join(directory, file));
  return { file, bytes: bytes.length, integrity: `sha512-${createHash("sha512").update(bytes).digest("base64")}` };
}

export function assertArtifactIntegrity(directory, artifact) {
  if (summarizeArtifact(directory, artifact.file).integrity !== artifact.integrity) throw new Error(`Artifact integrity changed: ${artifact.file}; restore the original release snapshot before continuing`);
}

export const isPrerelease = (version) => version.includes("-");

function packVscode(root, directory, runCommand, localOptions) {
  runCommand("bun", ["run", "--filter", "@teacss/vscode", "package"], localOptions);
  copyFileSync(join(root, "packages-integrations", "vscode", "teacss.vsix"), join(directory, "teacss.vsix"));
  return "teacss.vsix";
}

export function recordArtifacts({ root, packages, commit, version, packageManager, dryRun, runCommand, localOptions }) {
  const releases = join(root, ".cache", "releases");
  mkdirSync(releases, { recursive: true });
  const directory = mkdtempSync(join(releases, `${version}-${commit.slice(0, 12)}-`));
  const summarize = (file) => summarizeArtifact(directory, file);
  const artifacts = packages.map(({ root: packageRoot, manifest }) => {
    const file = `${manifest.name.replace(/^@/, "").replaceAll("/", "-")}-${manifest.version}.tgz`;
    runCommand("bun", ["pm", "pack", "--filename", join(directory, file), "--ignore-scripts", "--quiet"], { ...localOptions, cwd: packageRoot });
    return { name: manifest.name, version: manifest.version, ...summarize(file) };
  });
  // The Marketplace accepts only major.minor.patch, so a prerelease ships npm packages alone.
  const vscode = isPrerelease(version) ? null : packVscode(root, directory, runCommand, localOptions);
  copyFileSync(join(root, "bun.lock"), join(directory, "bun.lock"));
  copyFileSync(join(root, ".cache", "browser-checks", "report.json"), join(directory, "browser-report.json"));
  const record = {
    commit,
    version,
    packageManager,
    nodeVersion: process.versions.node,
    dryRun,
    createdAt: new Date().toISOString(),
    registry: npmRegistry,
    tag: "latest",
    access: "public",
    packages: artifacts,
    vscode: vscode && summarize(vscode),
    lockfile: summarize("bun.lock"),
    browser: summarize("browser-report.json"),
  };
  const recordPath = join(directory, "release.json");
  writeFileSync(recordPath, `${JSON.stringify(record, null, 2)}\n`);
  return { directory, record, recordPath };
}
