import type { BenchRuntime } from "./corpus";

export const BASELINE_COMMIT = "39a1d8d2cc8fec9971051a3fd06924d72f29d1e6";
export const CACHE_MODES = ["default", "tuple-off", "result-off", "descriptor-off", "all-off"] as const;
export type CacheMode = (typeof CACHE_MODES)[number];

export function cacheOptions(mode: CacheMode): Record<string, boolean> {
  return {
    tupleCache: mode !== "tuple-off" && mode !== "all-off",
    resultCache: mode !== "result-off" && mode !== "all-off",
    descriptorCache: mode !== "descriptor-off" && mode !== "all-off",
  };
}

/** Only explicit, prebuilt artifact URLs are accepted; package aliases never participate. */
export async function loadRuntime(artifact: string): Promise<BenchRuntime> {
  if (!artifact.startsWith("file://") || !artifact.endsWith(".mjs")) throw new TypeError("Expected an absolute .mjs artifact URL");
  const module = await import(artifact);
  if (typeof module.cn !== "function" || typeof module.recipe !== "function") throw new TypeError(`Invalid benchmark runtime: ${artifact}`);
  return module as BenchRuntime;
}
