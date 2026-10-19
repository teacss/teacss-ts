import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { storybookSourceHash } from "./storybook-evidence.mjs";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const since = Date.parse(process.argv[2]);
const nativeZoomPath = process.argv[3];
assert.ok(Number.isFinite(since) && nativeZoomPath, "Usage: finalize-storybook-evidence.mjs <run-start-ISO> <native-zoom-receipt.json>");
const sourceHash = storybookSourceHash();
const baseline = read(".storybook/navigation-baseline.json");
const manifest = read(".storybook/coverage.generated.json");
const previous = read(".storybook/acceptance.json");
const expectedEngines = ["chromium", "firefox", "webkit"];
const expectedChecks = [
  "padding real effect, code, reset and reference application",
  "generated Inset moves within its copied positioning context",
  "workbench container boundary keeps one control tree in reading order",
  "default code teaser exposes five full lines and part of the sixth",
  "invalid URL args and logical spacing context",
  "narrow viewport has no page overflow",
  "manager native Controls and dynamic Code",
  "sharing restores args, boolean types and registered globals",
  "persistent reference selection and keyboard return",
  "icon current rule and rejected clipboard feedback",
];
const sorted = (values) => [...values].sort();
function current(receipt, port) {
  assert.equal(receipt.sourceHash, sourceHash, "Receipt source differs from current source");
  const time = Date.parse(receipt.time);
  assert.ok(time >= since && time <= Date.now(), "Receipt is outside this acceptance run");
  if (port) assert.equal(new URL(receipt.url).origin, `http://localhost:${port}`, "Receipt environment differs");
}
function engines(rows, key = "engine") {
  assert.deepEqual(sorted(rows.map((row) => row[key])), expectedEngines);
}
const records = {};
for (const [port, label] of [
  ["3110", "dev"],
  ["3111", "static"],
]) {
  const full = read(`.cache/browser-checks/storybook-${port}.json`);
  current(full, port);
  assert.deepEqual(full.failures, []);
  engines(full.engines);
  assert.equal(full.navigation, 544);
  for (const engine of full.engines) {
    assert.deepEqual(sorted(engine.pages.map((row) => row.id)), sorted(baseline.entries.map((row) => row[0])));
    for (const page of engine.pages) {
      assert.equal(page.status, "verified");
      assert.deepEqual(sorted(page.scenes), sorted(manifest.pages.find((row) => row.id === page.id).scenes.map((scene) => scene.key)));
    }
    assert.deepEqual(sorted(engine.checks.map((check) => check.name)), sorted(expectedChecks));
    assert.ok(engine.checks.every((check) => check.status === "passed"));
  }
  records[port] = full.engines.map(({ engine, version, pages, checks }) => ({ engine, version, pages: pages.length, scenes: pages.reduce((count, row) => count + row.scenes.length, 0), sharedChecks: checks }));
  const navigation = read(`.cache/browser-checks/navigation-${port}.json`);
  engines(navigation);
  for (const row of navigation) {
    current(row, port);
    assert.equal(row.status, "passed");
  }
  records[`navigation-${port}`] = navigation;
  const polish = read(`.cache/browser-checks/polish-${port}.json`);
  current(polish, port);
  engines(polish.engines);
  for (const row of polish.engines) {
    assert.equal(row.status, "passed");
    assert.equal(row.design.length, 32, "Actual documentation pages retain their design checks");
    assert.equal(row.boundaries.length, 61, "Code and component boundaries retain their real-page regressions");
    for (const theme of ["light", "dark"]) {
      for (const name of [
        "manager type and machine metadata",
        "manager docked materials",
        "preview reading hierarchy and toolbar",
        "variable overview describes the language accurately",
        "variable definitions reach a visible consumer",
        "variable consumers show the inherited value",
        "reference typography and surfaces",
      ]) {
        assert.ok(row.chrome.includes(`${theme} ${name}`), `Missing real-page check: ${theme} ${name}`);
      }
    }
    for (const theme of ["light", "dark"]) {
      for (const name of ["palette typography", "palette action guidance", "icon code selection", "theme primary action example", "settings menu material", "palette menu material"]) {
        assert.ok(row.review.includes(`${theme} ${name}`), `Missing review regression: ${theme} ${name}`);
      }
    }
    const counts = Object.fromEntries(["token-details-navigation", "inset", "code-reading-focus", "report-keyboard", "annotation", "token", "declarations-focus", "forced-colors", "icon-controls"].map((kind) => [kind, row.dense.filter((check) => check.kind === kind).length]));
    assert.deepEqual(counts, { "token-details-navigation": 6, inset: 12, "code-reading-focus": 6, "report-keyboard": 2, annotation: 8, token: 4, "declarations-focus": 4, "forced-colors": 1, "icon-controls": 4 });
  }
  records[`polish-${port}`] = polish;
  for (const name of ["contextual", "sections"]) {
    const receipt = read(`.cache/browser-checks/${name}-${label}.json`);
    current(receipt, port);
    engines(receipt.engines, name === "sections" ? "name" : "engine");
    assert.equal(receipt.passed, true);
    assert.deepEqual(receipt.failures, []);
    for (const engine of receipt.engines) {
      assert.ok(engine.checks.length > 0);
      if (name === "contextual") {
        assert.equal(engine.checks.length, 8);
        assert.ok(engine.checks.every((check) => check.status === "passed"));
      }
    }
    records[`${name}-${label}`] = receipt;
  }
}
const consumers = read(".cache/browser-checks/spacing-consumers.json");
assert.equal(consumers.length, 6);
for (const fixture of ["padding", "margin"]) engines(consumers.filter((row) => row.fixture === fixture));
for (const row of consumers) {
  current(row);
  assert.equal(row.status, "passed");
}
const manualZoom = read(nativeZoomPath);
current(manualZoom, "3111");
assert.equal(manualZoom.passed, true);
assert.equal(manualZoom.zoom, "native 200%");
assert.ok(manualZoom.method && manualZoom.pages.length && manualZoom.checks.length);
const output = {
  baseline: baseline.commit,
  time: new Date().toISOString(),
  runStarted: new Date(since).toISOString(),
  sourceHash,
  passed: true,
  pages: baseline.entries.map((row) => row[0]),
  records,
  spacingConsumers: consumers,
  manualZoom,
  historicalEvidence: previous.historicalEvidence ?? {
    scope: "Preserved earlier implementation evidence; not rerun or used to accept the current source. No current speedup claim.",
    sourceHash: previous.sourceHash,
    time: previous.time,
    performance: previous.performance,
    startup: previous.startup,
    manualZoom: previous.manualZoom,
    manualPolishZoom: previous.manualPolishZoom,
  },
};
writeFileSync(".storybook/acceptance.json", `${JSON.stringify(output, null, 2)}\n`);
console.log(`Acceptance: ${output.pages.length} leaves, source ${sourceHash}.`);
