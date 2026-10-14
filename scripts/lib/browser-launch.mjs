import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const homes = [];
process.once("exit", () => {
  // macOS puts a "deny delete" ACL on the Library, Documents and Downloads folders
  // Firefox creates there; clear it first. Best effort: Firefox may still be exiting.
  for (const home of homes) {
    spawnSync("chmod", ["-RN", home]);
    try {
      rmSync(home, { recursive: true, force: true, maxRetries: 3 });
    } catch {}
  }
});

/**
 * Playwright launch options that also start Firefox on macOS 27. There the
 * bundled Firefox resolves its app data to the installed Firefox's TCC-protected
 * `~/Library/Application Support/Firefox` and exits with "Could not find profile
 * folder". `CFFIXED_USER_HOME` gives each launch its own empty home instead
 * (microsoft/playwright#42768). Remove once Playwright bundles a fixed Firefox.
 */
export function launchOptions(browserType, options = {}) {
  if (process.platform !== "darwin" || browserType.name() !== "firefox") return options;
  const home = mkdtempSync(join(tmpdir(), "teacss-firefox-home-"));
  homes.push(home);
  return { ...options, env: { ...process.env, ...options.env, CFFIXED_USER_HOME: home } };
}
