import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer as createNetServer } from "node:net";
import { cpus, machine, platform, release, tmpdir, totalmem } from "node:os";
import { dirname, join, resolve } from "node:path";
import { performance } from "node:perf_hooks";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { assertRenderedCorpusShape, createPresetTransformDiskCacheMeasurementProtocol, expectedRenderedTargetClasses, prepareAppFixtures, presetTransformDiskCacheEntryCount, presetTransformDiskCacheProtocol, TEACSS_PRESET_LOADINGS, teacssPresetSpecifier } from "./app-fixtures.mjs";
import { createRunSchedule, summarizeSamples } from "./benchmark-statistics.mjs";
import { validateBuiltCssDeclarations } from "./built-css-parity.mjs";
import { assertRepositoryUnchanged, captureRepositoryState, repositoryEnvironment } from "./repository-state.mjs";
import { currentRuntimeMetadata } from "./runtime-metadata.mjs";
import { loadScenarioCorpus } from "./vite-bench.mjs";
import { createViteConfig } from "./vite-config.mjs";

const BENCH_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const REPOSITORY_ROOT = dirname(BENCH_DIRECTORY);
const HOST = "127.0.0.1";

export const HMR_SCENARIOS = ["noop", "existing-token", "new-token", "delete-token", "config"];
export const DEFAULT_HMR_CORPUS = "native-literal";
export const DEFAULT_HMR_MEASURED_RUNS = 20;
export const DEFAULT_HMR_PRESET_LOADING = "bare-package-preset";
export const DEFAULT_HMR_WARMUP_RUNS = 2;

const SIDES = ["tailwind", "teacss"];
const MODES = ["defaults", "normalized"];
const TOKENS = {
  tailwind: {
    config: "bg-benchmark-500",
    existingA: "p-[11.125px]",
    existingB: "p-[12.25px]",
    introduced: "p-[13.375px]",
    removed: "p-[14.5px]",
  },
  teacss: {
    config: "bg-color:benchmark-500",
    existingA: "p:[11.125px]",
    existingB: "p:[12.25px]",
    introduced: "p:[13.375px]",
    removed: "p:[14.5px]",
  },
};

export function hmrPresetTransformCachePreparation({ environment = process.env, presetLoading, warmupRuns }) {
  if (!Number.isSafeInteger(warmupRuns) || warmupRuns < 0) throw new TypeError("warmupRuns must be a non-negative integer");
  const inherited = presetTransformDiskCacheProtocol(presetLoading, environment);
  if (!inherited.applicable) return "not-applicable";
  if (inherited.state === "disabled") return "cache-disabled-no-prime";
  return warmupRuns === 0 ? "dedicated-untimed-prime" : "first-scenario-warmup";
}

function assertChoice(name, value, choices) {
  if (!choices.includes(value)) throw new TypeError(`${name} must be ${choices.join(" or ")}; received ${value}`);
}

function renderTarget(className, revision) {
  return `export function BenchmarkCase() {\n  return <div data-hmr-target data-hmr-revision="${revision}" className="${className}">HMR target</div>;\n}\n`;
}

function renderSeed(side) {
  const tokens = TOKENS[side];
  return `export function HmrSeed() {\n  return <div hidden data-hmr-seed className="${tokens.existingA} ${tokens.existingB}" />;\n}\n`;
}

function renderEntryCss(side, mode, configured, presetLoading) {
  const sources = '@source "./generated/**/*.tsx";\n@source "./hmr-seed.tsx";\n@source "./hmr-target.tsx";';
  if (side === "tailwind") {
    const entry = mode === "normalized" ? "tailwindcss/utilities.css" : "tailwindcss";
    const theme = configured ? "\n@theme { --color-benchmark-500: rgb(4 5 6); }" : "";
    return `@import "${entry}" source(none);\n${sources}${theme}\n`;
  }
  const custom = configured ? "\n@custom { --color-benchmark-500: rgb(4 5 6); }" : "";
  return `@preset "${teacssPresetSpecifier(presetLoading)}";${custom}\n@teacss;\n`;
}

export function renderHmrRuntimeCss() {
  return ":root { --color-benchmark-500: rgb(4 5 6); }\n";
}

export function renderHmrTeacssPreset(mode) {
  assertChoice("mode", mode, MODES);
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
      include: [/(?:^|[/\\\\])(?:generated[/\\\\].*[.]tsx|hmr-(?:seed|target)[.]tsx)(?:[?].*)?$/],
    },
  },${normalized}
};
`;
}

export function renderHmrIndex() {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E" />
    <title>CSS engine HMR benchmark fixture</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;
}

export function createHmrScenario({ mode = "normalized", name, presetLoading = DEFAULT_HMR_PRESET_LOADING, side }) {
  assertChoice("side", side, SIDES);
  assertChoice("mode", mode, MODES);
  assertChoice("name", name, HMR_SCENARIOS);
  assertChoice("presetLoading", presetLoading, TEACSS_PRESET_LOADINGS);

  const tokens = TOKENS[side];
  const initialEntryCss = renderEntryCss(side, mode, false, presetLoading);
  const updatedEntryCss = renderEntryCss(side, mode, name === "config", presetLoading);
  let initialClass = tokens.existingA;
  let updatedClass = tokens.existingA;
  let initialExpectation = { className: initialClass, paddingTop: "11.125px", revision: "0" };
  let expectation = { className: updatedClass, paddingTop: "11.125px", revision: "1" };
  let expectedGeneratedToken;
  let removedToken;

  if (name === "existing-token") {
    updatedClass = tokens.existingB;
    expectation = { className: updatedClass, paddingTop: "12.25px", revision: "1" };
  } else if (name === "new-token") {
    updatedClass = tokens.introduced;
    expectation = { className: updatedClass, paddingTop: "13.375px", revision: "1" };
  } else if (name === "delete-token") {
    initialClass = tokens.removed;
    updatedClass = tokens.existingA;
    initialExpectation = { className: initialClass, paddingTop: "14.5px", revision: "0" };
    removedToken = tokens.removed;
    expectation = { className: updatedClass, paddingTop: "11.125px", revision: "1" };
  } else if (name === "config") {
    initialClass = tokens.config;
    updatedClass = tokens.config;
    initialExpectation = { backgroundColor: "rgba(0, 0, 0, 0)", className: initialClass, revision: "0" };
    expectation = { backgroundColor: "rgb(4, 5, 6)", className: updatedClass, revision: "0" };
    expectedGeneratedToken = updatedClass;
  }

  const initialTarget = renderTarget(initialClass, 0);
  const updatedTarget = renderTarget(updatedClass, 1);
  const mutatedFile = name === "config" ? "src/index.css" : "src/hmr-target.tsx";
  return {
    expectation,
    initialEntryCss,
    initialExpectation,
    initialMutation: name === "config" ? initialEntryCss : initialTarget,
    initialTarget,
    mode,
    mutatedFile,
    name,
    presetLoading,
    removedToken,
    expectedCssCompaction: name === "delete-token" ? side === "teacss" : null,
    expectedGeneratedToken,
    seedSource: renderSeed(side),
    side,
    updatedEntryCss,
    updatedMutation: name === "config" ? updatedEntryCss : updatedTarget,
    updatedTarget,
  };
}

function metric(samples, key) {
  return summarizeSamples(samples.map((sample) => sample[key]));
}

export function summarizeHmrSamples(samples) {
  if (!Array.isArray(samples) || samples.length === 0) throw new TypeError("HMR samples cannot be empty");
  return {
    browserSettleMs: metric(samples, "browserSettleMs"),
    totalMs: metric(samples, "totalMs"),
    writeMs: metric(samples, "writeMs"),
  };
}

export function assertExpectedCssCompaction(applied, scenario) {
  if (scenario.expectedCssCompaction === null) return null;
  if (typeof applied.removedRulePresent !== "boolean") {
    throw new Error(`${scenario.side} ${scenario.name} did not report whether the removed selector remains in the stylesheet`);
  }
  const compacted = !applied.removedRulePresent;
  if (compacted !== scenario.expectedCssCompaction) {
    throw new Error(`${scenario.side} ${scenario.name} CSS compaction mismatch: expected ${scenario.expectedCssCompaction}, received ${compacted}`);
  }
  return compacted;
}

export function assertHmrCorpusShape({ corpus, shape, side }) {
  return assertRenderedCorpusShape({ corpus, label: "HMR corpus", shape, side });
}

export async function findFreePort(host = "127.0.0.1", { createServer = createNetServer } = {}) {
  return await new Promise((resolve, reject) => {
    const socket = createServer();
    socket.once("error", reject);
    socket.listen(0, host, () => {
      const address = socket.address();
      if (!address || typeof address === "string") {
        socket.close();
        reject(new Error("Could not allocate a localhost benchmark port"));
        return;
      }
      const { port } = address;
      socket.close((error) => {
        if (error) reject(error);
        else if (port === 3000) findFreePort(host, { createServer }).then(resolve, reject);
        else resolve(port);
      });
    });
  });
}

export function renderHmrEntry() {
  return `import { createRoot } from "react-dom/client";
import { App } from "./app";
import { HmrSeed } from "./hmr-seed";
import { BenchmarkCase } from "./hmr-target";

const mount = document.querySelector("#root");
if (!(mount instanceof HTMLElement)) throw new Error("Missing #root benchmark mount");
const root = createRoot(mount);
let ActiveCase = BenchmarkCase;

function render() {
  root.render(<><App /><HmrSeed /><ActiveCase /></>);
}

function hasSelector(token) {
  const expected = "." + CSS.escape(token);
  const visit = (rules) => {
    for (const rule of rules) {
      if ("selectorText" in rule && typeof rule.selectorText === "string" && rule.selectorText.includes(expected)) return true;
      if ("cssRules" in rule && visit(rule.cssRules)) return true;
    }
    return false;
  };
  for (const sheet of document.styleSheets) {
    try {
      if (visit(sheet.cssRules)) return true;
    } catch {}
  }
  return false;
}

function matchesExpectation(target, expectation) {
  if (target.className !== expectation.className) return false;
  if (target.dataset.hmrRevision !== expectation.revision) return false;
  const style = getComputedStyle(target);
  if (expectation.paddingTop && style.paddingTop !== expectation.paddingTop) return false;
  if (expectation.backgroundColor && style.backgroundColor !== expectation.backgroundColor) return false;
  return true;
}

function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

async function waitForApplied(pending) {
  const started = performance.now();
  const deadline = started + pending.timeoutMs;
  let lastState;
  while (performance.now() < deadline) {
    const target = document.querySelector("[data-hmr-target]");
    const removedRulePresent = pending.removedToken ? hasSelector(pending.removedToken) : null;
    const generatedRulePresent = pending.expectedGeneratedToken ? hasSelector(pending.expectedGeneratedToken) : null;
    lastState = {
      className: target instanceof HTMLElement ? target.className : null,
      paddingTop: target instanceof HTMLElement ? getComputedStyle(target).paddingTop : null,
      revision: target instanceof HTMLElement ? target.dataset.hmrRevision : null,
      generatedRulePresent,
      removedRulePresent,
    };
    const cssCompactionMatches =
      pending.expectedCssCompaction === null || (typeof removedRulePresent === "boolean" && !removedRulePresent === pending.expectedCssCompaction);
    const generatedRuleMatches = pending.expectedGeneratedToken === undefined || generatedRulePresent === true;
    if (target instanceof HTMLElement && matchesExpectation(target, pending.expectation) && cssCompactionMatches && generatedRuleMatches) {
      await nextFrame();
      await nextFrame();
      return {
        browserSettleMs: performance.now() - started,
        generatedRulePresent: pending.expectedGeneratedToken ? hasSelector(pending.expectedGeneratedToken) : null,
        removedRulePresent: pending.removedToken ? hasSelector(pending.removedToken) : null,
      };
    }
    await nextFrame();
  }
  throw new Error("Timed out waiting for the HMR DOM and stylesheet state: " + JSON.stringify(lastState));
}

render();

let applying = false;
let lastAcknowledged;
if (import.meta.hot) {
  import.meta.hot.accept("./hmr-target", (next) => {
    if (next?.BenchmarkCase) {
      ActiveCase = next.BenchmarkCase;
      render();
    }
  });
  import.meta.hot.on("vite:afterUpdate", (payload) => {
    const pending = globalThis.__TEACSS_HMR_EXPECTATION__;
    if (!pending || applying || lastAcknowledged === pending.id) return;
    applying = true;
    // Do not return this promise from Vite's afterUpdate listener. A source
    // edit and the regenerated virtual stylesheet can arrive as consecutive
    // HMR payloads; blocking the first payload would prevent the CSS payload
    // queued behind it from ever being applied.
    waitForApplied(pending)
      .then((applied) => {
        lastAcknowledged = pending.id;
        import.meta.hot.send("bench:applied", { ...applied, id: pending.id, updateCount: payload.updates.length });
      })
      .catch((error) => {
        import.meta.hot.send("bench:error", { id: pending.id, message: error instanceof Error ? error.message : String(error) });
      })
      .finally(() => {
        applying = false;
      });
  });
}
`;
}

export function renderHmrMain(side) {
  assertChoice("side", side, SIDES);
  const styles = side === "teacss" ? 'import "virtual:teacss.css";\nimport "./base.css";\nimport "./runtime.css";' : 'import "./base.css";\nimport "./runtime.css";\nimport "./index.css";';
  return `${styles}\nimport "./hmr-entry";\n`;
}

async function prepareHmrFixtures({ corpus, fixtureRoot, mode, presetLoading }) {
  const fixtures = await prepareAppFixtures({ corpus, fixtureRoot, mode, presetLoading, teacssPresetSource: renderHmrTeacssPreset(mode) });
  await Promise.all(
    SIDES.flatMap((side) => {
      const fixture = fixtures[side];
      const scenario = createHmrScenario({ mode, name: "noop", presetLoading, side });
      const sourceRoot = join(fixture.root, "src");
      return [
        writeFile(join(fixture.root, "index.html"), renderHmrIndex()),
        writeFile(join(sourceRoot, "hmr-entry.tsx"), renderHmrEntry()),
        writeFile(join(sourceRoot, "hmr-seed.tsx"), scenario.seedSource),
        writeFile(join(sourceRoot, "hmr-target.tsx"), scenario.initialTarget),
        writeFile(join(sourceRoot, "index.css"), scenario.initialEntryCss),
        writeFile(join(sourceRoot, "main.tsx"), renderHmrMain(side)),
        writeFile(join(sourceRoot, "runtime.css"), renderHmrRuntimeCss()),
      ];
    }),
  );
  return fixtures;
}

async function resetHmrFixture(fixture, scenario) {
  const sourceRoot = join(fixture.root, "src");
  await Promise.all([writeFile(join(sourceRoot, "hmr-target.tsx"), scenario.initialTarget), writeFile(join(sourceRoot, "index.css"), scenario.initialEntryCss)]);
}

async function waitForInitialState(page, expectation, timeoutMs) {
  await page.waitForFunction(
    (expected) => {
      const target = document.querySelector("[data-hmr-target]");
      if (!(target instanceof HTMLElement) || target.className !== expected.className) return false;
      if (target.dataset.hmrRevision !== expected.revision) return false;
      const style = getComputedStyle(target);
      if (expected.paddingTop && style.paddingTop !== expected.paddingTop) return false;
      if (expected.backgroundColor && style.backgroundColor !== expected.backgroundColor) return false;
      return true;
    },
    expectation,
    { timeout: timeoutMs },
  );
}

async function readDevelopmentPageState(page) {
  return await page.evaluate(() => {
    const fixture = document.querySelector("main[data-benchmark-signature]");
    const modules = [...document.querySelectorAll("section[data-benchmark-module]")];
    const targets = [...document.querySelectorAll("article[data-benchmark-case]")];
    const expectedTargets = globalThis.__TEACSS_BENCH_EXPECTED_TARGET_CLASSES__;
    let targetClassSequenceDetail = null;
    let targetClassSequenceValid = Array.isArray(expectedTargets) && expectedTargets.length === targets.length;
    if (!targetClassSequenceValid) {
      targetClassSequenceDetail = `expected ${Array.isArray(expectedTargets) ? expectedTargets.length : "invalid"} targets, received ${targets.length}`;
    } else {
      for (const [index, target] of targets.entries()) {
        const expectedTarget = expectedTargets[index];
        const actualTarget = [target.getAttribute("data-benchmark-case") ?? "", target.className];
        if (!Array.isArray(expectedTarget) || actualTarget[0] !== expectedTarget[0] || actualTarget[1] !== expectedTarget[1]) {
          targetClassSequenceValid = false;
          targetClassSequenceDetail = `index ${index}: expected ${JSON.stringify(expectedTarget)}, received ${JSON.stringify(actualTarget)}`;
          break;
        }
      }
    }
    const classCounts = new Map();
    let occurrenceCount = 0;
    for (const target of targets) {
      for (const token of target.classList) {
        classCounts.set(token, (classCounts.get(token) ?? 0) + 1);
        occurrenceCount++;
      }
    }
    const cssSources = [];
    for (const sheet of document.styleSheets) {
      try {
        cssSources.push([...sheet.cssRules].map((rule) => rule.cssText).join("\n"));
      } catch {}
    }
    return {
      cssSources,
      shape: {
        classCounts: [...classCounts].toSorted(([left], [right]) => left.localeCompare(right)),
        classTargetCount: targets.length,
        moduleCount: modules.length,
        occurrenceCount,
        signature: fixture?.getAttribute("data-benchmark-signature") ?? null,
        targetClassSequenceDetail,
        targetClassSequenceValid,
      },
    };
  });
}

export async function waitForDevelopmentCorpus(page, corpus, side, timeoutMs) {
  const deadline = performance.now() + timeoutMs;
  let lastError;
  while (performance.now() < deadline) {
    const state = await readDevelopmentPageState(page);
    try {
      const shapeValidation = assertHmrCorpusShape({ corpus, shape: state.shape, side });
      const declarations = validateBuiltCssDeclarations({ cssSources: state.cssSources, pairs: corpus.pairs, side });
      return { ...shapeValidation, declarations: declarations.declarations };
    } catch (error) {
      lastError = error;
    }
    await page.waitForTimeout(16);
  }
  throw new Error(`Timed out validating the complete HMR development corpus: ${lastError instanceof Error ? lastError.message : String(lastError)}`, { cause: lastError });
}

function createAcknowledgement(server, id, timeoutMs) {
  let cancel = () => {};
  const promise = new Promise((resolve, reject) => {
    const onApplied = (data) => {
      if (data?.id !== id) return;
      cleanup();
      resolve(data);
    };
    const onError = (data) => {
      if (data?.id !== id) return;
      cleanup();
      reject(new Error(`Browser rejected HMR update: ${data.message}`));
    };
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error(`Timed out after ${timeoutMs}ms waiting for browser HMR acknowledgement`));
    }, timeoutMs);
    const cleanup = () => {
      clearTimeout(timer);
      server.hot.off("bench:applied", onApplied);
      server.hot.off("bench:error", onError);
    };
    cancel = cleanup;
    server.hot.on("bench:applied", onApplied);
    server.hot.on("bench:error", onError);
  });
  return { cancel: () => cancel(), promise };
}

function watchBrowserErrors(page) {
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()} (${message.location().url || "unknown URL"})`);
  });
  page.on("pageerror", (error) => errors.push(`page: ${error.message}`));
  page.on("requestfailed", (request) => errors.push(`request: ${request.url()} (${request.failure()?.errorText ?? "failed"})`));
  return errors;
}

function inspectTeacssState(server, scenario, mutationPath) {
  const api = server.config.plugins.find((plugin) => plugin.name === "teacss:api")?.api;
  const context = api?.getContext?.();
  if (!context) return null;
  return {
    filterAccepted: context.filter(scenario.updatedMutation, mutationPath),
    targetModules: [...context.modules.keys()].filter((id) => id.includes("hmr-target")),
    tokenPresent: context.tokens.has(scenario.expectation.className),
    virtualModules: [...server.moduleGraph.idToModuleMap.keys()].filter((id) => id.includes("tea.css") || id.includes("__tea")),
  };
}

async function createDevelopmentConfig(args) {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = "development";
  try {
    return await createViteConfig(args);
  } finally {
    if (previous === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous;
  }
}

async function runHmrSample({ browser, corpus, fixture, mode, runIndex, scenario, side, timeoutMs }) {
  await resetHmrFixture(fixture, scenario);
  const temporaryRoot = await mkdtemp(join(tmpdir(), `teacss-hmr-${side}-`));
  const port = await findFreePort();
  const outDir = join(temporaryRoot, "dist");
  let acknowledgement;
  let context;
  let server;
  try {
    const config = await createDevelopmentConfig({ mode, outDir, root: fixture.root, side });
    const { createServer } = await import("vite");
    const listenStarted = performance.now();
    server = await createServer({
      ...config,
      server: {
        hmr: { clientPort: port, host: HOST, port },
        host: HOST,
        port,
        strictPort: true,
      },
    });
    await server.listen();
    const listenMs = performance.now() - listenStarted;

    const warmupStarted = performance.now();
    context = await browser.newContext({
      colorScheme: "light",
      deviceScaleFactor: 1,
      locale: "en-US",
      reducedMotion: "reduce",
      serviceWorkers: "block",
      viewport: { height: 900, width: 1440 },
    });
    const page = await context.newPage();
    const browserErrors = watchBrowserErrors(page);
    await page.goto(`http://${HOST}:${port}/`, { timeout: timeoutMs, waitUntil: "networkidle" });
    await server.waitForRequestsIdle();
    await page.evaluate(
      (expectedTargets) => {
        globalThis.__TEACSS_BENCH_EXPECTED_TARGET_CLASSES__ = expectedTargets;
      },
      expectedRenderedTargetClasses(corpus, side),
    );
    await waitForInitialState(page, scenario.initialExpectation, timeoutMs);
    const initialValidation = await waitForDevelopmentCorpus(page, corpus, side, timeoutMs);
    const warmupMs = performance.now() - warmupStarted;

    const id = `${side}:${scenario.name}:${runIndex}:${Date.now()}`;
    await page.evaluate(
      (pending) => {
        globalThis.__TEACSS_HMR_EXPECTATION__ = pending;
      },
      {
        expectation: scenario.expectation,
        expectedCssCompaction: scenario.expectedCssCompaction,
        expectedGeneratedToken: scenario.expectedGeneratedToken,
        id,
        removedToken: scenario.removedToken,
        timeoutMs: Math.max(1_000, timeoutMs - 1_000),
      },
    );
    acknowledgement = createAcknowledgement(server, id, timeoutMs);
    const mutationPath = join(fixture.root, scenario.mutatedFile);
    const started = performance.now();
    await writeFile(mutationPath, scenario.updatedMutation);
    const writeMs = performance.now() - started;
    let applied;
    try {
      applied = await acknowledgement.promise;
    } catch (error) {
      const diagnostics = side === "teacss" ? inspectTeacssState(server, scenario, mutationPath) : null;
      const browserDiagnostics = browserErrors.length > 0 ? `\nBrowser errors: ${browserErrors.join(" | ")}` : "";
      throw new Error(`${error instanceof Error ? error.message : String(error)}${diagnostics ? `\nTeaCSS state: ${JSON.stringify(diagnostics)}` : ""}${browserDiagnostics}`, { cause: error });
    }
    const totalMs = performance.now() - started;
    const finalValidation = await waitForDevelopmentCorpus(page, corpus, side, timeoutMs);
    if (browserErrors.length > 0) throw new Error(`Browser errors during HMR sample:\n${browserErrors.join("\n")}`);
    const cssCompacted = assertExpectedCssCompaction(applied, scenario);

    return {
      browserSettleMs: applied.browserSettleMs,
      cssCompacted,
      cssCompactionExpected: scenario.expectedCssCompaction,
      finalValidation,
      generatedRulePresent: applied.generatedRulePresent,
      initialValidation,
      listenMs,
      mode,
      port,
      runIndex,
      scenario: scenario.name,
      side,
      totalMs,
      updateCount: applied.updateCount,
      warmupMs,
      writeMs,
    };
  } finally {
    acknowledgement?.cancel();
    await context?.close().catch(() => {});
    await server?.close().catch(() => {});
    await rm(temporaryRoot, { force: true, recursive: true });
  }
}

export function compareHmrSummaries(summary, name) {
  const tailwindMedian = summary.tailwind.totalMs.median;
  return {
    acknowledgement: name === "noop" || name === "existing-token" ? "user-visible DOM and existing computed style" : "user-visible DOM and required stylesheet state",
    comparable: name !== "delete-token",
    policyInclusive: name === "delete-token",
    totalMedianRatio: name === "delete-token" || tailwindMedian === 0 ? null : summary.teacss.totalMs.median / tailwindMedian,
  };
}

function summarizeScenario(samples, name) {
  const summary = {
    tailwind: summarizeHmrSamples(samples.tailwind),
    teacss: summarizeHmrSamples(samples.teacss),
  };
  if (name === "delete-token") {
    summary.tailwind.cssCompacted = samples.tailwind.map((sample) => sample.cssCompacted);
    summary.teacss.cssCompacted = samples.teacss.map((sample) => sample.cssCompacted);
  }
  return {
    comparison: compareHmrSummaries(summary, name),
    samples,
    summary,
  };
}

async function launchChrome() {
  const { chromium } = await import("playwright-core");
  const executablePath = process.env.TEACSS_BENCH_CHROME;
  try {
    return await chromium.launch(executablePath ? { executablePath, headless: true } : { channel: "chrome", headless: true });
  } catch (error) {
    throw new Error(`The HMR benchmark requires a local Chrome installation. Set TEACSS_BENCH_CHROME to its executable path.\n${error instanceof Error ? error.message : String(error)}`);
  }
}

function logProgress(message) {
  process.stderr.write(`[hmr-bench] ${message}\n`);
}

async function packageVersion(path) {
  return JSON.parse(await readFile(path, "utf8")).version;
}

export async function environmentMetadata(browserVersion, repository = { ...captureRepositoryState(REPOSITORY_ROOT), unchangedThroughout: false }, runtime = currentRuntimeMetadata()) {
  const [playwrightCore, react, tailwind, teacss, vite] = await Promise.all([
    packageVersion(join(BENCH_DIRECTORY, "node_modules", "playwright-core", "package.json")),
    packageVersion(join(BENCH_DIRECTORY, "node_modules", "react", "package.json")),
    packageVersion(join(BENCH_DIRECTORY, "node_modules", "tailwindcss", "package.json")),
    packageVersion(join(REPOSITORY_ROOT, "packages-integrations", "teacss", "package.json")),
    packageVersion(join(BENCH_DIRECTORY, "node_modules", "vite", "package.json")),
  ]);
  return {
    browser: browserVersion,
    buildArtifactsSha256: process.env.TEACSS_BENCH_BUILD_SHA256 ?? null,
    cpu: cpus()[0]?.model ?? "unknown",
    dependencyArtifactsSha256: process.env.TEACSS_BENCH_DEPENDENCIES_SHA256 ?? null,
    ...repositoryEnvironment(repository),
    machine: machine(),
    memoryBytes: totalmem(),
    platform: `${platform()} ${release()}`,
    runtime,
    ...(runtime.name === "node" ? { node: runtime.version, nodeBinary: runtime.executable } : { bun: runtime.version, bunBinary: runtime.executable }),
    versions: { playwrightCore, react, tailwind, teacss, vite },
  };
}

export async function runHmrBenchmark({ corpusScenario = DEFAULT_HMR_CORPUS, measuredRuns = DEFAULT_HMR_MEASURED_RUNS, mode = "normalized", presetLoading = DEFAULT_HMR_PRESET_LOADING, scenarios = HMR_SCENARIOS, timeoutMs = 30_000, warmupRuns = DEFAULT_HMR_WARMUP_RUNS } = {}) {
  const repositoryStart = captureRepositoryState(REPOSITORY_ROOT);
  const runtime = currentRuntimeMetadata();
  assertChoice("mode", mode, MODES);
  assertChoice("presetLoading", presetLoading, TEACSS_PRESET_LOADINGS);
  for (const scenario of scenarios) assertChoice("scenario", scenario, HMR_SCENARIOS);
  if (scenarios.length === 0) throw new TypeError("scenarios must contain at least one HMR scenario");
  const cachePreparation = hmrPresetTransformCachePreparation({ presetLoading, warmupRuns });
  const corpus = await loadScenarioCorpus(corpusScenario);
  const fixtureRoot = join(BENCH_DIRECTORY, "fixtures", ".generated", `hmr-${corpusScenario}-${mode}-${presetLoading}`);
  const fixtures = await prepareHmrFixtures({ corpus, fixtureRoot, mode, presetLoading });
  const cacheEntriesBeforeWarmup = await presetTransformDiskCacheEntryCount(fixtures.teacss.root);
  const browser = await launchChrome();
  try {
    let dedicatedPrime;
    if (cachePreparation === "dedicated-untimed-prime") {
      const name = scenarios[0];
      logProgress(`${name}/${presetLoading}: dedicated unmeasured preset-transform cache prime — teacss`);
      const scenario = createHmrScenario({ mode, name, presetLoading, side: "teacss" });
      const sample = await runHmrSample({ browser, corpus, fixture: fixtures.teacss, mode, runIndex: -1, scenario, side: "teacss", timeoutMs });
      const cacheEntriesAfter = await presetTransformDiskCacheEntryCount(fixtures.teacss.root);
      if (cacheEntriesAfter === 0) throw new Error("dedicated HMR preset-transform cache prime did not populate the fixture-local cache");
      dedicatedPrime = { cacheEntriesAfter, sample, scenario: name };
    }
    const results = {};
    let presetTransformDiskCache;
    for (const name of scenarios) {
      const samples = { tailwind: [], teacss: [] };
      for (const run of createRunSchedule({ measuredRuns, warmupRuns })) {
        if (run.phase === "measured" && presetTransformDiskCache === undefined) {
          presetTransformDiskCache = {
            ...createPresetTransformDiskCacheMeasurementProtocol({
              cacheEntriesAfterPreparation: await presetTransformDiskCacheEntryCount(fixtures.teacss.root),
              cacheEntriesBeforePreparation: cacheEntriesBeforeWarmup,
              measurementsRun: true,
              preparation: cachePreparation,
              presetLoading,
            }),
            access: presetLoading === "local-preset" ? "disk-or-process-local-transform-cache" : "not-applicable",
            ...(dedicatedPrime ? { dedicatedPrime } : {}),
            process: `shared-${runtime.name}-process-across-fresh-servers`,
          };
        }
        for (const side of run.order) {
          logProgress(`${name}/${presetLoading}: ${run.phase} ${run.index + 1} — ${side}`);
          const scenario = createHmrScenario({ mode, name, presetLoading, side });
          const sample = await runHmrSample({ browser, corpus, fixture: fixtures[side], mode, runIndex: run.index, scenario, side, timeoutMs });
          if (run.phase === "measured") samples[side].push(sample);
        }
      }
      results[name] = summarizeScenario(samples, name);
    }
    if (presetTransformDiskCache === undefined) throw new Error("HMR benchmark produced no measured cache state");
    const repository = assertRepositoryUnchanged(repositoryStart, captureRepositoryState(REPOSITORY_ROOT), "HMR benchmark");
    return {
      benchmark: "mirrored-vite-hmr",
      browser: browser.version(),
      corpus: corpus.manifest,
      environment: await environmentMetadata(browser.version(), repository, runtime),
      mode,
      protocol: { measuredRuns, order: "alternating", presetTransformDiskCache, server: "fresh-and-warmed-per-sample", timeoutMs, warmupRuns },
      results,
      schemaVersion: 1,
      teacssPreset: fixtures.manifest.teacssPreset,
      timestamp: new Date().toISOString(),
    };
  } finally {
    await browser.close();
  }
}

function parseScenarioOption(value) {
  const scenarios = value === "all" ? HMR_SCENARIOS : value.split(",").filter(Boolean);
  if (scenarios.length === 0) throw new TypeError("scenario must name at least one HMR scenario");
  return scenarios;
}

async function main() {
  const { values } = parseArgs({
    options: {
      corpus: { default: DEFAULT_HMR_CORPUS, type: "string" },
      mode: { default: "normalized", type: "string" },
      output: { type: "string" },
      "preset-loading": { default: DEFAULT_HMR_PRESET_LOADING, type: "string" },
      quick: { default: false, type: "boolean" },
      scenario: { default: "all", type: "string" },
      smoke: { default: false, type: "boolean" },
      "timeout-ms": { default: "30000", type: "string" },
    },
    strict: true,
  });
  const report = await runHmrBenchmark({
    corpusScenario: values.corpus,
    measuredRuns: values.smoke ? 1 : values.quick ? 3 : DEFAULT_HMR_MEASURED_RUNS,
    mode: values.mode,
    presetLoading: values["preset-loading"],
    scenarios: parseScenarioOption(values.scenario),
    timeoutMs: Number(values["timeout-ms"]),
    warmupRuns: values.smoke ? 0 : values.quick ? 1 : DEFAULT_HMR_WARMUP_RUNS,
  });
  const output = `${JSON.stringify(report, null, 2)}\n`;
  if (values.output) {
    const outputPath = resolve(values.output);
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, output);
    logProgress(`wrote ${outputPath}`);
  }
  process.stdout.write(output);
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  main().catch((error) => {
    process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
    process.exitCode = 1;
  });
}
