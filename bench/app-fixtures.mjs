import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const SIDES = ["tailwind", "teacss"];
export const TEACSS_PRESET_LOADINGS = Object.freeze(["bare-package-preset", "local-preset"]);
export const DEFAULT_TEACSS_PRESET_LOADING = "local-preset";
const TOKENS_PER_ELEMENT = 10;

function assertSide(side) {
  if (!SIDES.includes(side)) {
    throw new TypeError(`side must be tailwind or teacss; received ${side}`);
  }
}

function assertPresetLoading(presetLoading) {
  if (!TEACSS_PRESET_LOADINGS.includes(presetLoading)) {
    throw new TypeError(`presetLoading must be ${TEACSS_PRESET_LOADINGS.join(" or ")}; received ${presetLoading}`);
  }
}

export function presetTransformDiskCacheProtocol(presetLoading, environment = process.env) {
  assertPresetLoading(presetLoading);
  if (presetLoading === "bare-package-preset") {
    return { applicable: false, controlled: true, state: "not-applicable" };
  }
  const configured = environment.TEACSS_PRESET_TRANSFORM_CACHE;
  const value = configured ?? "<default-enabled>";
  if (/^(?:0|false)$/i.test(configured ?? "")) {
    return { applicable: true, controlled: true, environment: `TEACSS_PRESET_TRANSFORM_CACHE=${value}`, state: "disabled" };
  }
  return { applicable: true, controlled: false, environment: `TEACSS_PRESET_TRANSFORM_CACHE=${value}`, state: "enabled-uncontrolled" };
}

export function createPresetTransformDiskCacheMeasurementProtocol({ cacheEntriesAfterPreparation, cacheEntriesBeforePreparation, environment = process.env, measurementsRun, preparation, presetLoading }) {
  const inherited = presetTransformDiskCacheProtocol(presetLoading, environment);
  const scope = "local-preset-transform-disk-cache";
  if (!inherited.applicable) return { ...inherited, measurement: "not-applicable", scope };
  if (!Number.isSafeInteger(cacheEntriesBeforePreparation) || cacheEntriesBeforePreparation < 0 || !Number.isSafeInteger(cacheEntriesAfterPreparation) || cacheEntriesAfterPreparation < 0) {
    throw new TypeError("preset transform disk-cache entry counts must be non-negative integers");
  }
  if (cacheEntriesBeforePreparation !== 0) throw new Error("fixture-local preset transform disk cache must start empty");
  if (typeof preparation !== "string" || preparation.length === 0) throw new TypeError("preset transform disk-cache preparation must be named");
  if (typeof measurementsRun !== "boolean") throw new TypeError("measurementsRun must be a boolean");

  if (inherited.state === "disabled") {
    if (cacheEntriesAfterPreparation !== 0) throw new Error("disabled cache wrote preset transform entries");
    return {
      ...inherited,
      cacheEntriesAfterPreparation,
      cacheEntriesBeforePreparation,
      fixtureCache: "isolated",
      measurement: measurementsRun ? "disabled" : "not-run",
      preparation,
      scope,
    };
  }
  if (cacheEntriesAfterPreparation === 0) throw new Error("empty fixture-local cache did not prime during preparation");
  return {
    ...inherited,
    cacheEntriesAfterPreparation,
    cacheEntriesBeforePreparation,
    controlled: true,
    fixtureCache: "isolated",
    measurement: measurementsRun ? "warm-prime" : "not-run",
    preparation,
    scope,
    state: "warm-prime",
  };
}

export function presetTransformDiskCacheDirectory(root) {
  return join(root, "node_modules", ".cache", "teacss", "preset-transform");
}

export async function presetTransformDiskCacheEntryCount(root) {
  try {
    const entries = await readdir(presetTransformDiskCacheDirectory(root), { withFileTypes: true });
    return entries.filter((entry) => entry.isFile() && /^[a-f0-9]{2}[.]json$/u.test(entry.name)).length;
  } catch (error) {
    if (error?.code === "ENOENT") return 0;
    throw error;
  }
}

function moduleName(index) {
  return `module-${String(index).padStart(4, "0")}`;
}

function componentName(index) {
  return `BenchmarkModule${String(index).padStart(4, "0")}`;
}

function tokenFor(side, pair) {
  const token = side === "teacss" ? pair?.tea : pair?.tailwind;
  if (typeof token !== "string" || token.length === 0 || /[\s"]/u.test(token)) {
    throw new TypeError(`fixture tokens must be non-empty static class names; received ${token}`);
  }
  return token;
}

function chunk(values, size) {
  const chunks = [];
  for (let offset = 0; offset < values.length; offset += size) {
    chunks.push(values.slice(offset, offset + size));
  }
  return chunks;
}

function expectedClassCounts(corpus, side) {
  const counts = new Map();
  for (const file of corpus.files) {
    for (const pair of file) {
      const token = tokenFor(side, pair);
      counts.set(token, (counts.get(token) ?? 0) + 1);
    }
  }
  return counts;
}

export function expectedRenderedTargetClasses(corpus, side) {
  assertSide(side);
  const targets = [];
  for (const [fileIndex, file] of corpus.files.entries()) {
    for (const [articleIndex, group] of chunk(file, TOKENS_PER_ELEMENT).entries()) {
      targets.push([`${fileIndex}-${articleIndex}`, group.map((pair) => tokenFor(side, pair)).join(" ")]);
    }
  }
  return targets;
}

function assertTargetClassSequence(actual, expected, label) {
  if (!Array.isArray(actual) || actual.length !== expected.length) {
    throw new Error(`${label} target class sequence length mismatch: expected ${expected.length}, received ${Array.isArray(actual) ? actual.length : "invalid"}`);
  }
  for (const [index, expectedTarget] of expected.entries()) {
    const actualTarget = actual[index];
    if (!Array.isArray(actualTarget) || actualTarget[0] !== expectedTarget[0] || actualTarget[1] !== expectedTarget[1]) {
      throw new Error(`${label} target class sequence mismatch at index ${index}: expected ${JSON.stringify(expectedTarget)}, received ${JSON.stringify(actualTarget)}`);
    }
  }
}

export function assertRenderedCorpusShape({ corpus, label = "rendered corpus", shape, side }) {
  assertSide(side);
  const expectedTargets = expectedRenderedTargetClasses(corpus, side);
  const expectedTargetCount = expectedTargets.length;
  const expectedCounts = expectedClassCounts(corpus, side);
  const actualCounts = new Map(shape.classCounts);
  const missing = [...expectedCounts].filter(([token, count]) => actualCounts.get(token) !== count);
  const extra = [...actualCounts].filter(([token]) => !expectedCounts.has(token));

  if (shape.signature !== corpus.manifest.sha256) throw new Error(`${label} signature mismatch: expected ${corpus.manifest.sha256}, received ${shape.signature}`);
  if (shape.moduleCount !== corpus.manifest.fileCount) throw new Error(`${label} module count mismatch: expected ${corpus.manifest.fileCount}, received ${shape.moduleCount}`);
  if (shape.classTargetCount !== expectedTargetCount) throw new Error(`${label} target count mismatch: expected ${expectedTargetCount}, received ${shape.classTargetCount}`);
  if (shape.occurrenceCount !== corpus.manifest.occurrenceCount) throw new Error(`${label} occurrence count mismatch: expected ${corpus.manifest.occurrenceCount}, received ${shape.occurrenceCount}`);
  if (missing.length > 0 || extra.length > 0 || actualCounts.size !== corpus.manifest.uniqueCount) {
    throw new Error(`${label} unique classes mismatch: expected ${corpus.manifest.uniqueCount}, received ${actualCounts.size}; incorrect or missing ${missing.length}, extra ${extra.length}`);
  }
  if (Array.isArray(shape.targetClasses)) {
    assertTargetClassSequence(shape.targetClasses, expectedTargets, label);
  } else if (shape.targetClassSequenceValid !== true) {
    throw new Error(`${label} target class sequence mismatch${shape.targetClassSequenceDetail ? `: ${shape.targetClassSequenceDetail}` : ""}`);
  }

  return {
    classTargetCount: shape.classTargetCount,
    fileCount: shape.moduleCount,
    occurrenceCount: shape.occurrenceCount,
    uniqueCount: actualCounts.size,
  };
}

export function renderComponentModule(side, index, pairs) {
  assertSide(side);
  const name = componentName(index);
  const articles = chunk(pairs, TOKENS_PER_ELEMENT)
    .map((group, articleIndex) => {
      const className = group.map((pair) => tokenFor(side, pair)).join(" ");
      return `      <article data-benchmark-case="${index}-${articleIndex}" className="${className}" />`;
    })
    .join("\n");

  return `export function ${name}() {
  return (
    <section data-benchmark-module="${index}">
${articles}
    </section>
  );
}
`;
}

export async function auditGeneratedFixtureCorpus({ corpus, generatedRoot, side }) {
  assertSide(side);
  const expectedNames = corpus.files.map((_, index) => `${moduleName(index)}.tsx`);
  const actualNames = (await readdir(generatedRoot)).filter((name) => name.endsWith(".tsx")).toSorted();
  if (actualNames.length !== expectedNames.length || actualNames.some((name, index) => name !== expectedNames[index])) {
    throw new Error(`${side} generated fixture module set mismatch`);
  }

  const sourceHash = createHash("sha256");
  const tokens = [];
  let classTargetCount = 0;
  for (const [fileIndex, name] of actualNames.entries()) {
    const source = await readFile(join(generatedRoot, name), "utf8");
    const actualClasses = [...source.matchAll(/\bclassName="([^"]*)"/gu)].map((match) => match[1]);
    const expectedClasses = chunk(corpus.files[fileIndex], TOKENS_PER_ELEMENT).map((pairs) => pairs.map((pair) => tokenFor(side, pair)).join(" "));
    if (actualClasses.length !== expectedClasses.length || actualClasses.some((className, index) => className !== expectedClasses[index])) {
      throw new Error(`${side} generated fixture class sequence mismatch in ${name}`);
    }
    for (const className of actualClasses) tokens.push(...className.split(" "));
    classTargetCount += actualClasses.length;
    sourceHash.update(name).update("\0").update(source).update("\0");
  }

  if (tokens.length !== corpus.manifest.occurrenceCount || new Set(tokens).size !== corpus.manifest.uniqueCount) {
    throw new Error(`${side} generated fixture class frequencies do not match the corpus manifest`);
  }
  return {
    classTargetCount,
    fileCount: actualNames.length,
    occurrenceCount: tokens.length,
    sha256: sourceHash.digest("hex"),
    uniqueCount: new Set(tokens).size,
  };
}

function renderApp(corpus) {
  const imports = corpus.files
    .map((_, index) => {
      const file = moduleName(index);
      return `import { ${componentName(index)} } from "./generated/${file}";`;
    })
    .join("\n");
  const components = corpus.files.map((_, index) => `      <${componentName(index)} />`).join("\n");

  return `${imports}

export function App() {
  return (
    <main data-benchmark-signature="${corpus.manifest.sha256}">
      <h1 data-browser-benchmark-lcp>CSS engine runtime benchmark</h1>
${components}
    </main>
  );
}
`;
}

function renderEngineCss(side, mode, presetLoading) {
  if (side === "tailwind") {
    const entry = mode === "normalized" ? "tailwindcss/utilities.css" : "tailwindcss";
    return `@import "${entry}" source(none);\n@source "./generated/**/*.tsx";\n`;
  }
  return `@preset "${teacssPresetSpecifier(presetLoading)}";\n@source "./generated/**/*.tsx";\n@teacss;\n`;
}

export function renderTeacssPreset(mode) {
  const invocation = mode === "normalized" ? "presetStandard({ compileClass: false, preflight: false })" : "presetStandard()";
  const normalized = mode === "normalized" ? "\n  preflights: [],\n  safelist: []," : "";
  return `import { presetStandard } from "@teacss/preset-standard";

const standard = ${invocation};

export default {
  ...standard,
  content: {
    ...standard.content,
    pipeline: {
      ...standard.content?.pipeline,
      include: [/(?:^|[/\\\\])generated[/\\\\].*[.]tsx$/],
    },
  },${normalized}
};
`;
}

export function teacssPresetSpecifier(presetLoading) {
  assertPresetLoading(presetLoading);
  return presetLoading === "bare-package-preset" ? "@teacss-bench/preset" : "../benchmark-preset.mjs";
}

function teacssPresetSourceSha256(source) {
  return createHash("sha256").update(source).digest("hex");
}

export async function materializeTeacssPreset({ presetLoading, root, source }) {
  assertPresetLoading(presetLoading);
  if (presetLoading === "local-preset") {
    // The local transform cache resolves to the nearest node_modules. Keep it
    // fixture-local so preparing a fixture also starts from an auditable empty
    // cache instead of inheriting the benchmark project's cache.
    await mkdir(join(root, "node_modules"), { recursive: true });
    await writeFile(join(root, "benchmark-preset.mjs"), source);
  } else {
    const packageRoot = join(root, "node_modules", "@teacss-bench", "preset");
    await mkdir(packageRoot, { recursive: true });
    await Promise.all([writeFile(join(packageRoot, "index.mjs"), source), writeFile(join(packageRoot, "package.json"), `${JSON.stringify({ exports: "./index.mjs", name: "@teacss-bench/preset", private: true, type: "module" }, null, 2)}\n`)]);
  }
  return { loading: presetLoading, sourceSha256: teacssPresetSourceSha256(source) };
}

const INDEX_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>CSS engine benchmark fixture</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;

function renderMain(side) {
  const styleImports = side === "teacss" ? 'import "virtual:teacss.css";\nimport "./base.css";' : 'import "./base.css";\nimport "./index.css";';
  return `import { createRoot } from "react-dom/client";
${styleImports}
import { App } from "./app";

const root = document.querySelector("#root");
if (!(root instanceof HTMLElement)) throw new Error("Missing #root benchmark mount");
createRoot(root).render(<App />);
`;
}

const BASE_CSS = `:root { color-scheme: light; }
* { box-sizing: border-box; }
html, body { margin: 0; min-height: 100%; }
body { font-family: system-ui, sans-serif; }
`;

async function materializeSide({ corpus, fixtureRoot, manifest, mode, presetLoading, presetSource, side }) {
  const root = join(fixtureRoot, `react-${side}`);
  const sourceRoot = join(root, "src");
  const generatedRoot = join(sourceRoot, "generated");
  await rm(root, { force: true, recursive: true });
  await mkdir(generatedRoot, { recursive: true });

  const moduleWrites = corpus.files.map((pairs, index) => writeFile(join(generatedRoot, `${moduleName(index)}.tsx`), renderComponentModule(side, index, pairs)));
  await Promise.all(moduleWrites);
  const fixtureWrites = [
    writeFile(join(root, "index.html"), INDEX_HTML),
    writeFile(join(root, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`),
    writeFile(join(sourceRoot, "app.tsx"), renderApp(corpus)),
    writeFile(join(sourceRoot, "base.css"), BASE_CSS),
    writeFile(join(sourceRoot, "index.css"), renderEngineCss(side, mode, presetLoading)),
    writeFile(join(sourceRoot, "main.tsx"), renderMain(side)),
  ];
  if (side === "teacss") {
    fixtureWrites.push(materializeTeacssPreset({ presetLoading, root, source: presetSource }));
  }
  await Promise.all(fixtureWrites);
  const sourceAudit = await auditGeneratedFixtureCorpus({ corpus, generatedRoot, side });

  return { manifestPath: join(root, "manifest.json"), root, side, sourceAudit };
}

export async function prepareAppFixtures({ corpus, fixtureRoot, mode = "defaults", presetLoading = DEFAULT_TEACSS_PRESET_LOADING, teacssPresetSource }) {
  if (mode !== "defaults" && mode !== "normalized") {
    throw new TypeError(`mode must be defaults or normalized; received ${mode}`);
  }
  assertPresetLoading(presetLoading);
  const presetSource = teacssPresetSource ?? renderTeacssPreset(mode);
  if (typeof presetSource !== "string" || presetSource.length === 0) {
    throw new TypeError("teacssPresetSource must be a non-empty string");
  }
  const manifest = { corpus: corpus.manifest, fixtureVersion: 2, mode, teacssPreset: { loading: presetLoading, sourceSha256: teacssPresetSourceSha256(presetSource) } };
  const [tailwind, teacss] = await Promise.all(SIDES.map((side) => materializeSide({ corpus, fixtureRoot, manifest, mode, presetLoading, presetSource, side })));
  return { manifest, tailwind, teacss };
}
