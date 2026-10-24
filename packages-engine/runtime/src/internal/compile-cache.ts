import Module from "node:module";

let requested = false;

/**
 * Turns on Node's on-disk V8 compile cache for this process, the way npm does at startup.
 * A fresh tool process spends ~45 ms compiling the plugin pipeline's modules at 1000 × 3;
 * the cache (tmpdir by default, `NODE_COMPILE_CACHE` overrides, `NODE_DISABLE_COMPILE_CACHE`
 * opts out) brings that back on every later build or dev start. No-op where the runtime
 * does not support it, and stale entries are ignored by Node itself.
 */
export function enableNodeCompileCache(): void {
  if (requested) return;
  requested = true;
  try {
    (Module as { enableCompileCache?: (directory?: string) => unknown }).enableCompileCache?.();
  } catch {
    // An unwritable cache directory or an unsupported runtime only loses the caching.
  }
}
