// Build the Storybook docs gallery and exit cleanly.
//
// `storybook build` produces the static output correctly, but its process does
// not always terminate cleanly afterwards: the config files (.storybook/main.ts,
// rsbuild.config.ts) are loaded via bundle-require, which spawns esbuild's
// long-running service process and never stops it. That dangling handle keeps
// the event loop alive — surfacing as either a hang or a non-zero exit with a
// `node:events` stack thrown from an exit handler.
//
// This wrapper treats the build as done the moment the output artifact exists,
// then hard-exits with a status derived from the artifact — independent of how
// Storybook's own teardown behaves.

import { spawn } from "node:child_process";
import { existsSync, rmSync } from "node:fs";

const OUT = "storybook-static";
const ARTIFACT = `${OUT}/index.html`;

rmSync(OUT, { recursive: true, force: true });

const child = spawn("storybook", ["build", "--disable-telemetry"], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, STORYBOOK_DISABLE_TELEMETRY: "1", NODE_NO_WARNINGS: "1" },
});

let finished = false;
function finish() {
  if (finished) return;
  finished = true;
  clearInterval(poll);
  const ok = existsSync(ARTIFACT);
  try {
    child.kill("SIGKILL");
  } catch {}
  // Hard-exit so any dangling esbuild-service handle can't keep us alive.
  process.exit(ok ? 0 : 1);
}

// Normal path: the build process exits on its own (cleanly or dirtily).
child.on("exit", () => setTimeout(finish, 300));
child.on("error", finish);

// Watchdog: the manager build emits index.html at the very end, so once it
// exists the build is effectively complete even if the process then lingers.
const poll = setInterval(() => {
  if (existsSync(ARTIFACT)) setTimeout(finish, 1500);
}, 1000);
