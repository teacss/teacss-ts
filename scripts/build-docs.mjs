// Build the Storybook docs gallery and exit cleanly.
//
// Two quirks this wraps:
//  1. The workspace packages must be built first — postcss.config.ts imports
//     @teacss/postcss, which resolves to its built dist/. A fresh clone (CI,
//     Cloudflare) has no dist yet.
//  2. `storybook build` produces the output correctly but never terminates
//     cleanly: its config files are loaded via bundle-require, which leaves
//     esbuild's service process running. That dangling handle makes the
//     process hang (or crash on exit with a node:events stack).
//
// We must NOT kill the build early: the manager (index.html) is written a
// couple of seconds before the preview (iframe.html, sb-preview/*). Killing on
// index.html would truncate the preview assets, leaving a deploy where the
// sidebar loads but stories render blank ("setCurrentStory ... unable to
// determine the source"). So we wait for Storybook's own
// "build completed successfully" line — printed after every file is flushed —
// then force-exit past the dangling esbuild handle.

import { spawn, spawnSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { createChunkMatcher } from "./chunk-matcher.mjs";

// A complete build needs BOTH the manager (index.html) and the preview
// (iframe.html) — iframe.html is written last, so requiring it guarantees we
// never ship a truncated deploy where stories render blank.
const REQUIRED = ["storybook-static/index.html", "storybook-static/iframe.html", "storybook-static/font-fixture-licenses/NotoSans-OFL.txt", "storybook-static/font-fixture-licenses/NotoEmoji-OFL.txt", "storybook-static/font-fixture-licenses/WPT-LICENSE.md"];
const complete = () => REQUIRED.every((f) => existsSync(f));
const DONE = "build completed successfully";

// 1. Build the Storybook integration and its workspace dependencies. The full
// workspace includes editor packages that the docs never load and that are
// intentionally left to the root build/verify pipeline.
if (spawnSync(process.execPath, ["scripts/build.mjs", "--to", "@teacss/rsbuild"], { stdio: "inherit" }).status !== 0) process.exit(1);

// 1b. Regenerate Storybook's generated reference data so the docs pages always
// reflect current rules and editor tokenization. W3C coverage is maintained in
// stories/concept/w3cPropertyCoverage.ts and is not generated during docs builds.
if (spawnSync("bun", ["run", "gen:vocab"], { stdio: "inherit" }).status !== 0) process.exit(1);
if (spawnSync("bun", ["run", "gen:syntax"], { stdio: "inherit" }).status !== 0) process.exit(1);
if (spawnSync("bun", ["run", "audit:stories"], { stdio: "inherit" }).status !== 0) process.exit(1);
if (spawnSync("bun", ["run", "audit:learning"], { stdio: "inherit" }).status !== 0) process.exit(1);

// 2. Build the Storybook gallery — under the Bun runtime (`bunx --bun`).
// The build loads @teacss/postcss, whose dist files import sibling workspace
// packages (@teacss/core, @teacss/runtime, …) by bare specifier. Node can only
// resolve those via node_modules symlinks, which a fresh install (Cloudflare)
// doesn't reliably create — failing with "Cannot find package '@teacss/core'".
// Bun resolves workspace packages natively from the workspace, no symlinks needed.
rmSync("storybook-static", { recursive: true, force: true });
const child = spawn("bunx", ["--bun", "storybook", "build", "--disable-telemetry"], {
  detached: true, // own process group, so we can kill the whole tree (incl. esbuild services)
  env: { ...process.env, STORYBOOK_DISABLE_TELEMETRY: "1", NODE_NO_WARNINGS: "1" },
});

let done = false;
function finish(code) {
  if (done) return;
  done = true;
  clearTimeout(fallback);
  // Kill the whole process group (storybook + its lingering esbuild services).
  try {
    process.kill(-child.pid, "SIGKILL");
  } catch {}
  process.exit(code);
}

// Tee output, and once Storybook reports success the files are all flushed —
// give a brief grace, then exit past the lingering esbuild handle.
function watch(stream, sink) {
  const hasDoneLine = createChunkMatcher(DONE);

  stream.on("data", (buf) => {
    sink.write(buf);
    if (hasDoneLine(buf)) setTimeout(() => finish(complete() ? 0 : 1), 1000);
  });
}
watch(child.stdout, process.stdout);
watch(child.stderr, process.stderr);

// A normal exit must be successful and complete. Existing sentinels must never
// hide a failed Storybook process.
child.on("exit", (code) => finish(code === 0 && complete() ? 0 : code || 1));
child.on("error", () => finish(1));

// Absolute safety net: never hang forever if the success line never appears.
const fallback = setTimeout(() => finish(1), 10 * 60 * 1000);
