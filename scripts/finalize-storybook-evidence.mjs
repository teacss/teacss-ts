import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { storybookSourceHash } from "./storybook-evidence.mjs";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const baseline = read(".storybook/navigation-baseline.json");
const records = {};
for (const port of ["3110", "3111"]) {
  const full = read(`.cache/browser-checks/storybook-${port}.json`);
  assert.deepEqual(full.failures, []);
  assert.equal(full.engines.length, 3);
  for (const engine of full.engines) {
    assert.deepEqual(engine.pages.map((x) => x.id).sort(), baseline.entries.map((x) => x[0]).sort());
    assert.ok(engine.checks.length >= 7);
  }
  records[port] = full.engines.map(({ engine, version, pages, checks }) => ({ engine, version, pages: pages.length, scenes: pages.reduce((n, row) => n + row.scenes.length, 0), sharedChecks: checks }));
  records[`reruns-${port}`] = full.reruns ?? [];
  const nav = read(`.cache/browser-checks/navigation-${port}.json`);
  assert.equal(nav.length, 3);
  assert.ok(nav.every((row) => row.status === "passed"));
  records[`navigation-${port}`] = nav;
  records[`shared-deep-${port}`] = full.engines.map(({ engine, version, checks }) => ({ engine, version, checks }));
  const polish = read(`.cache/browser-checks/polish-${port}.json`);
  assert.equal(polish.engines.length, 3);
  assert.ok(polish.engines.every((engine) => engine.status === "passed"));
  records[`polish-${port}`] = polish;
}
for (const label of ["dev", "static"]) {
  const contextual = read(`.cache/browser-checks/contextual-${label}.json`);
  assert.equal(contextual.passed, true);
  const sections = read(`.cache/browser-checks/sections-${label}.json`);
  assert.equal(sections.passed, true);
  records[`contextual-${label}`] = contextual;
  records[`sections-${label}`] = sections;
}
const consumers = read(".cache/browser-checks/spacing-consumers.json");
assert.equal(consumers.length, 6);
assert.ok(consumers.every((row) => row.status === "passed"));
const output = {
  baseline: baseline.commit,
  time: new Date().toISOString(),
  sourceHash: storybookSourceHash(),
  passed: true,
  pages: baseline.entries.map((row) => row[0]),
  records,
  spacingConsumers: consumers,
  performance: read(".cache/browser-checks/performance.json"),
  startup: {
    method: "Single local dev startup; same Storybook 10.6.1 dependency installation, separate caches. Log reports manager / preview readiness, not first page usability.",
    before: { managerMs: 523, previewMs: 343 },
    after: { managerMs: 421, previewMs: 188 },
  },
  manualZoom: {
    scope: "Initial implementation, recorded before the later Try it polish",
    browser: "Google Chrome",
    zoom: "native 200%",
    method: "macOS Chrome Cmd+0 then five Cmd+= presses; AX toolbar confirmed Zoom: 200%; Storybook preview zoom remained 100%. Restored browser Zoom: 100% and closed the test tab.",
    pages: ["standard-spacing--padding", "official-components--btn", "icons-lucide--lucide"],
    checks: ["readable wrapping", "padding 8 measured 32px", "disabled scene and consumer code", "icon search and selection", "no manager horizontal overflow"],
    passed: true,
  },
  manualPolishZoom: {
    browser: "Google Chrome",
    zoom: "native 200%",
    page: "standard-spacing--padding",
    method: "macOS Chrome Cmd+0 then five Cmd+= presses; AX confirmed Zoom: 200%. Workbench clientWidth / scrollWidth both 498px. Restored Zoom: 100%, confirmed in AX, then closed only the temporary test tab.",
    checks: ["readable header and parameter labels", "controls retain their own layout", "workbench has no horizontal overflow"],
    passed: true,
  },
};
writeFileSync(".storybook/acceptance.json", JSON.stringify(output, null, 2) + "\n");
console.log(`Acceptance: ${output.pages.length} leaves, source ${output.sourceHash}.`);
