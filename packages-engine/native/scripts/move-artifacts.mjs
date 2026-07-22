import { copyFile, readdir, readFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const defaultNativeRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function portableRelative(from, to) {
  return relative(from, to).split(sep).join("/");
}

export async function stageNativeArtifacts({ nativeRoot = defaultNativeRoot, artifactRoot = nativeRoot } = {}) {
  const manifest = JSON.parse(await readFile(join(nativeRoot, "package.json"), "utf8"));
  const binaryName = manifest.napi?.binaryName;
  if (typeof binaryName !== "string" || binaryName.length === 0) {
    throw new Error("package.json must declare napi.binaryName");
  }

  const nativeEntries = await readdir(artifactRoot, { withFileTypes: true });
  const artifacts = nativeEntries
    .filter((entry) => entry.isFile() && entry.name.startsWith(`${binaryName}.`) && entry.name.endsWith(".node"))
    .map((entry) => entry.name)
    .sort();
  if (artifacts.length === 0) throw new Error(`no ${binaryName}.*.node artifacts found`);

  const npmRoot = join(nativeRoot, "npm");
  const packageEntries = await readdir(npmRoot, { withFileTypes: true });
  const destinations = new Map();
  for (const entry of packageEntries) {
    if (!entry.isDirectory()) continue;
    const packageRoot = join(npmRoot, entry.name);
    const packageManifest = JSON.parse(await readFile(join(packageRoot, "package.json"), "utf8"));
    if (typeof packageManifest.main !== "string" || !packageManifest.main.endsWith(".node")) continue;
    if (destinations.has(packageManifest.main)) {
      throw new Error(`multiple platform packages declare "${packageManifest.main}"`);
    }
    destinations.set(packageManifest.main, join(packageRoot, packageManifest.main));
  }

  const copyPlan = artifacts.map((artifact) => {
    const destination = destinations.get(artifact);
    if (!destination) throw new Error(`no platform package declares "${artifact}"`);
    return { artifact, destination };
  });

  await Promise.all(copyPlan.map(({ artifact, destination }) => copyFile(join(artifactRoot, artifact), destination)));
  const staged = copyPlan.map(({ artifact, destination }) => {
    const path = portableRelative(nativeRoot, destination);
    console.log(`Copied ${artifact} to ${path}`);
    return path;
  });
  return staged;
}

const isDirectRun = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isDirectRun) {
  const main = async () => {
    const args = process.argv.slice(2);
    if (args.length === 0) return stageNativeArtifacts();
    if (args.length === 2 && args[0] === "--from" && args[1].length > 0) {
      return stageNativeArtifacts({ artifactRoot: resolve(defaultNativeRoot, args[1]) });
    }
    throw new Error("usage: move-artifacts.mjs [--from <artifact-directory>]");
  };

  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
