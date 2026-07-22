import { copyFile, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const defaultAddonRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function portableRelative(from, to) {
  return relative(from, to).split(sep).join("/");
}

function isPlatformArtifact(name, binaryName) {
  return name.startsWith(`${binaryName}.`) && name.endsWith(".node");
}

async function copyArtifact({ destination, source }) {
  if (source !== destination) await copyFile(source, destination);
}

function createNativeOnlyLoader(source) {
  const wasiStart = "\n// NAPI_RS_FORCE_WASI is a tri-state flag:";
  const nativeFailure = "\nif (!nativeBinding) {";
  const start = source.indexOf(wasiStart);
  let result = source;

  if (start >= 0) {
    const end = source.indexOf(nativeFailure, start);
    if (end < 0 || source.indexOf(wasiStart, start + wasiStart.length) >= 0) {
      throw new Error("index.js contains an unsupported napi-rs WASI fallback template");
    }
    result = source.slice(0, start) + source.slice(end);
  }

  const forbiddenFragment = ["NAPI_RS_FORCE_WASI", "-wasm32-wasi", ".wasi.cjs"].find((fragment) => result.includes(fragment));
  if (forbiddenFragment) {
    throw new Error(`index.js still contains the unsupported WASI loader fragment ${forbiddenFragment}`);
  }
  return result;
}

async function removeWasiFallback(addonRoot) {
  const loaderPath = join(addonRoot, "index.js");
  let source;
  try {
    source = await readFile(loaderPath, "utf8");
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") return;
    throw error;
  }

  const nativeOnlySource = createNativeOnlyLoader(source);
  if (nativeOnlySource !== source) await writeFile(loaderPath, nativeOnlySource);
}

export async function stageAddonArtifacts({ addonRoot = defaultAddonRoot, artifactRoot = addonRoot } = {}) {
  const manifest = JSON.parse(await readFile(join(addonRoot, "package.json"), "utf8"));
  const binaryName = manifest.napi?.binaryName;
  if (typeof binaryName !== "string" || binaryName.length === 0) {
    throw new Error("package.json must declare napi.binaryName");
  }

  const npmRoot = join(addonRoot, "npm");
  await rm(join(npmRoot, "wasm32-wasi"), { force: true, recursive: true });
  const packageEntries = await readdir(npmRoot, { withFileTypes: true });
  const destinations = new Map();
  for (const entry of packageEntries) {
    if (!entry.isDirectory()) continue;
    const packageRoot = join(npmRoot, entry.name);
    const packageManifest = JSON.parse(await readFile(join(packageRoot, "package.json"), "utf8"));
    const packageArtifacts = (packageManifest.files ?? []).filter((file) => typeof file === "string" && isPlatformArtifact(file, binaryName));
    if (packageArtifacts.length === 0) continue;

    for (const artifact of packageArtifacts) {
      if (destinations.has(artifact)) {
        throw new Error(`multiple platform packages declare "${artifact}"`);
      }
      destinations.set(artifact, { destination: join(packageRoot, artifact) });
    }
  }

  const addonEntries = await readdir(artifactRoot, { withFileTypes: true });
  const artifacts = addonEntries
    .filter((entry) => entry.isFile() && isPlatformArtifact(entry.name, binaryName))
    .map((entry) => entry.name)
    .sort();
  if (artifacts.length === 0) throw new Error(`no ${binaryName} release artifacts found`);

  const copyPlan = artifacts.map((artifact) => {
    const declared = destinations.get(artifact);
    if (!declared) throw new Error(`no platform package declares "${artifact}"`);
    return { artifact, ...declared, source: join(artifactRoot, artifact) };
  });

  await Promise.all(copyPlan.map(copyArtifact));
  await removeWasiFallback(addonRoot);
  const legacyWasiOutputs = ["browser.js", `${binaryName}.wasm32-wasi.wasm`, `${binaryName}.wasm32-wasi.debug.wasm`, `${binaryName}.wasi.cjs`, `${binaryName}.wasi-browser.js`, "wasi-worker.mjs", "wasi-worker-browser.mjs"];
  await Promise.all(legacyWasiOutputs.map((artifact) => rm(join(addonRoot, artifact), { force: true })));
  const staged = copyPlan.map(({ artifact, destination }) => {
    const path = portableRelative(addonRoot, destination);
    console.log(`Copied ${artifact} to ${path}`);
    return path;
  });
  return staged;
}

const isDirectRun = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isDirectRun) {
  const main = async () => {
    const args = process.argv.slice(2);
    if (args.length === 0) return stageAddonArtifacts();
    if (args.length === 2 && args[0] === "--from" && args[1].length > 0) {
      return stageAddonArtifacts({ artifactRoot: resolve(defaultAddonRoot, args[1]) });
    }
    throw new Error("usage: move-artifacts.mjs [--from <artifact-directory>]");
  };

  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
