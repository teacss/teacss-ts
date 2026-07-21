import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";

const BENCH_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const BENCH_PACKAGE_PATH = join(BENCH_DIRECTORY, "package.json");

async function readPackage(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

async function resolvePackageVersion(specifier, from) {
  const entryPath = createRequire(from).resolve(specifier);
  let directory = dirname(entryPath);

  while (directory !== dirname(directory)) {
    try {
      const manifest = await readPackage(join(directory, "package.json"));
      if (manifest.name === specifier) return manifest.version;
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }
    directory = dirname(directory);
  }

  throw new Error(`could not find the installed ${specifier} package from ${from}`);
}

export function assertLightningCssAlignment({ benchmarkRequirement, benchmarkVersion, tailwindVersion, viteVersion }) {
  if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(benchmarkRequirement)) {
    throw new Error(`benchmark lightningcss must use an exact version, received ${benchmarkRequirement}`);
  }
  if (benchmarkVersion !== benchmarkRequirement) {
    throw new Error(`benchmark lightningcss install does not match its exact pin: expected ${benchmarkRequirement}, received ${benchmarkVersion}`);
  }
  if (tailwindVersion !== benchmarkVersion || viteVersion !== benchmarkVersion) {
    throw new Error(`benchmark lightningcss ${benchmarkVersion} must match Tailwind ${tailwindVersion} and Vite ${viteVersion}`);
  }

  return { benchmark: benchmarkVersion, tailwind: tailwindVersion, vite: viteVersion };
}

export async function validateInstalledLightningCssAlignment() {
  const benchmarkPackage = await readPackage(BENCH_PACKAGE_PATH);
  const benchmarkRequire = createRequire(import.meta.url);
  const tailwindEntry = benchmarkRequire.resolve("@tailwindcss/node");
  const viteEntry = benchmarkRequire.resolve("vite");

  return assertLightningCssAlignment({
    benchmarkRequirement: benchmarkPackage.dependencies?.lightningcss,
    benchmarkVersion: await resolvePackageVersion("lightningcss", import.meta.url),
    tailwindVersion: await resolvePackageVersion("lightningcss", tailwindEntry),
    viteVersion: await resolvePackageVersion("lightningcss", viteEntry),
  });
}

async function validateInfinityCanonicalization() {
  const { transform } = await import("lightningcss");
  const minify = (css) => Buffer.from(transform({ code: Buffer.from(css), filename: "dependency-alignment.css", minify: true }).code).toString();
  const once = minify(".x{border-radius:calc(infinity * 1px)}");
  const twice = minify(once);
  if (twice !== once) throw new Error(`benchmark lightningcss canonicalization is not idempotent: ${once} became ${twice}`);
}

async function main() {
  const versions = await validateInstalledLightningCssAlignment();
  await validateInfinityCanonicalization();
  process.stdout.write(`benchmark Lightning CSS aligned: ${versions.benchmark}\n`);
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  main().catch((error) => {
    process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
    process.exitCode = 1;
  });
}
