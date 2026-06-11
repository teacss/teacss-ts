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

const ARTIFACT = "storybook-static/index.html";
const DONE = "build completed successfully";

// 1. Build workspace packages (needed for @teacss/* dist on a fresh clone).
if (spawnSync("bun", ["run", "build"], { stdio: "inherit" }).status !== 0) process.exit(1);

// 2. Build the Storybook gallery.
rmSync("storybook-static", { recursive: true, force: true });
const child = spawn("storybook", ["build", "--disable-telemetry"], {
  shell: true,
  env: { ...process.env, STORYBOOK_DISABLE_TELEMETRY: "1", NODE_NO_WARNINGS: "1" },
});

let done = false;
function finish(code) {
  if (done) return;
  done = true;
  clearTimeout(fallback);
  try {
    child.kill("SIGKILL");
  } catch {}
  process.exit(code);
}

// Tee output, and once Storybook reports success the files are all flushed —
// give a brief grace, then exit past the lingering esbuild handle.
function watch(stream, sink) {
  stream.on("data", (buf) => {
    sink.write(buf);
    if (buf.toString().includes(DONE)) setTimeout(() => finish(0), 1000);
  });
}
watch(child.stdout, process.stdout);
watch(child.stderr, process.stderr);

// If the build exits on its own, trust the artifact for the status.
child.on("exit", (code) => finish(existsSync(ARTIFACT) ? 0 : code ?? 1));
child.on("error", () => finish(1));

// Absolute safety net: never hang forever if the success line never appears.
const fallback = setTimeout(() => finish(existsSync(ARTIFACT) ? 0 : 1), 10 * 60 * 1000);
