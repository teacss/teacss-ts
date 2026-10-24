import Module from "node:module";

let requested = false;

/**
 * Turns on Node's on-disk V8 compile cache for this process, the way npm does at startup.
 * A fresh tool process spends ~45 ms compiling the plugin pipeline's modules at 1000 × 3;
 * the cache (tmpdir by default, `NODE_COMPILE_CACHE` overrides, `NODE_DISABLE_COMPILE_CACHE`
 * opts out) brings that back on every later build or dev start. No-op where the runtime
 * does not support it, and stale entries are ignored by Node itself.
 *
 * The `vite`, `rsbuild` and `astro` executables already enable the cache for their whole
 * process, and a second call is a no-op there. This covers the hosts that do not: programmatic
 * builders that call a bundler's API directly, PostCSS loaders, and this repository's own CLI.
 */
export function enableNodeCompileCache(): void {
  if (requested) return;
  requested = true;
  try {
    (Module as { enableCompileCache?: (directory?: string) => unknown }).enableCompileCache?.();
    // Node flushes the cache only on a normal exit, which a long-lived dev server may never
    // take; flush once after startup settles, as Vite's own executable does.
    const flush = (Module as { flushCompileCache?: () => void }).flushCompileCache;
    if (flush)
      setTimeout(() => {
        try {
          flush();
        } catch {}
      }, 10_000).unref?.();
  } catch {
    // An unwritable cache directory or an unsupported runtime only loses the caching.
  }
}
