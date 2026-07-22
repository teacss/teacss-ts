import { copyFile, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const defaultAddonRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function portableRelative(from, to) {
  return relative(from, to).split(sep).join("/");
}

function isPlatformArtifact(name, binaryName) {
  return (name.startsWith(`${binaryName}.`) && (name.endsWith(".node") || (name.endsWith(".wasm") && !name.endsWith(".debug.wasm")))) || name === `${binaryName}.wasi.cjs` || name === `${binaryName}.wasi-browser.js` || name === "wasi-worker.mjs" || name === "wasi-worker-browser.mjs";
}

function isWasiSupportArtifact(name, binaryName) {
  return name === `${binaryName}.wasi.cjs` || name === `${binaryName}.wasi-browser.js` || name === "wasi-worker.mjs" || name === "wasi-worker-browser.mjs";
}

async function copyArtifact({ artifact, destination, source }) {
  if (artifact === "browser.js") {
    const browserEntry = await readFile(source, "utf8");
    const specifier = browserEntry.match(/^export \* from ['"]([^'"]+)['"];?\s*$/)?.[1];
    if (!specifier) throw new Error("browser.js must re-export the WASI platform package");
    await writeFile(destination, `export * from "${specifier}";\n`);
    return;
  }

  if (source !== destination) await copyFile(source, destination);
}

export async function stageAddonArtifacts({ addonRoot = defaultAddonRoot, artifactRoot = addonRoot } = {}) {
  const manifest = JSON.parse(await readFile(join(addonRoot, "package.json"), "utf8"));
  const binaryName = manifest.napi?.binaryName;
  if (typeof binaryName !== "string" || binaryName.length === 0) {
    throw new Error("package.json must declare napi.binaryName");
  }

  const npmRoot = join(addonRoot, "npm");
  const packageEntries = await readdir(npmRoot, { withFileTypes: true });
  const destinations = new Map();
  const bundles = [];
  for (const entry of packageEntries) {
    if (!entry.isDirectory()) continue;
    const packageRoot = join(npmRoot, entry.name);
    const packageManifest = JSON.parse(await readFile(join(packageRoot, "package.json"), "utf8"));
    const packageArtifacts = (packageManifest.files ?? []).filter((file) => typeof file === "string" && isPlatformArtifact(file, binaryName));
    if (packageArtifacts.length === 0) continue;

    const isWasi = packageArtifacts.some((file) => file.endsWith(".wasm"));
    const required = isWasi ? [...packageArtifacts, manifest.browser].filter((file) => typeof file === "string") : packageArtifacts;
    bundles.push({ packageName: packageManifest.name, platformArtifacts: packageArtifacts, required: [...required].sort() });

    for (const artifact of packageArtifacts) {
      if (destinations.has(artifact)) {
        throw new Error(`multiple platform packages declare "${artifact}"`);
      }
      destinations.set(artifact, { destination: join(packageRoot, artifact) });
    }
  }

  const addonEntries = await readdir(artifactRoot, { withFileTypes: true });
  const discoveredPlatformArtifacts = addonEntries.filter((entry) => entry.isFile() && isPlatformArtifact(entry.name, binaryName)).map((entry) => entry.name);
  const hasWasiBinary = discoveredPlatformArtifacts.some((artifact) => artifact.endsWith(".wasm"));
  const platformArtifacts = discoveredPlatformArtifacts.filter((artifact) => hasWasiBinary || !isWasiSupportArtifact(artifact, binaryName));
  const artifacts = [...platformArtifacts, ...(hasWasiBinary && addonEntries.some((entry) => entry.isFile() && entry.name === manifest.browser) ? [manifest.browser] : [])].filter((artifact) => typeof artifact === "string").sort();
  if (artifacts.length === 0) throw new Error(`no ${binaryName} release artifacts found`);

  if (typeof manifest.browser === "string") {
    destinations.set(manifest.browser, { destination: join(addonRoot, manifest.browser) });
  }

  const artifactSet = new Set(artifacts);
  for (const bundle of bundles) {
    if (!bundle.platformArtifacts.some((artifact) => artifactSet.has(artifact))) continue;
    const missing = bundle.required.filter((artifact) => !artifactSet.has(artifact));
    if (missing.length > 0) {
      throw new Error(`${bundle.packageName} release bundle is incomplete: missing ${missing.join(", ")}`);
    }
  }

  const copyPlan = artifacts.map((artifact) => {
    const declared = destinations.get(artifact);
    if (!declared) throw new Error(`no platform package declares "${artifact}"`);
    return { artifact, ...declared, source: join(artifactRoot, artifact) };
  });

  await Promise.all(copyPlan.map(copyArtifact));
  if (typeof manifest.browser === "string" && !artifactSet.has(manifest.browser)) {
    const wasiPackages = Object.keys(manifest.optionalDependencies ?? {}).filter((packageName) => packageName.endsWith("-wasm32-wasi"));
    if (wasiPackages.length !== 1) throw new Error("package.json must declare exactly one wasm32-wasi optional dependency");
    await writeFile(join(addonRoot, manifest.browser), `export * from "${wasiPackages[0]}";\n`);
    console.log(`Generated ${manifest.browser}`);
  }
  const rootWasiIntermediates = [`${binaryName}.wasm32-wasi.wasm`, `${binaryName}.wasm32-wasi.debug.wasm`, `${binaryName}.wasi.cjs`, `${binaryName}.wasi-browser.js`, "wasi-worker.mjs", "wasi-worker-browser.mjs"];
  await Promise.all(rootWasiIntermediates.map((artifact) => rm(join(addonRoot, artifact), { force: true })));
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
