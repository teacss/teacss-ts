import { resolveEntryWithEvidence } from "./entry-operation";

export type { ResolveEntryResult } from "./entry-operation";

/** Resolve a CSS entry while preserving the original rejection value. */
export async function resolveEntryConfig(entryCss: string, base: string, entryFile?: string, /** @internal Unsaved CSS text keyed by absolute filename; never committed or written. */ sourceOverrides?: ReadonlyMap<string, string>) {
  const outcome = await resolveEntryWithEvidence(entryCss, base, entryFile, sourceOverrides);
  if (outcome.status === "failed") throw outcome.cause;
  return outcome.result;
}
