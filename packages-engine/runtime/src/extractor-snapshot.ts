import type { Extractor, ResolvedConfig } from "@teacss/core";

type ExtractorEntry = readonly [Extractor, unknown];

// Match Core's hook snapshots: compare an accessor's definition, not each
// fresh function it may return. Only actual extraction should invoke getters.
function extractionHookIdentity(extractor: Extractor): unknown {
  let owner: object | null = extractor;
  while (owner && owner !== Object.prototype && owner !== Array.prototype && owner !== Function.prototype) {
    const descriptor = Object.getOwnPropertyDescriptor(owner, "extract");
    if (descriptor) return Object.hasOwn(descriptor, "get") ? descriptor.get : descriptor.value;
    owner = Object.getPrototypeOf(owner);
  }
}

type ExtractionConfig = Pick<ResolvedConfig, "envMode" | "extractors">;
export type ExtractionSnapshot = (config: ExtractionConfig) => boolean;

export function snapshotExtraction(config: ExtractionConfig): ExtractionSnapshot {
  const envMode = config.envMode;
  const extractors: readonly ExtractorEntry[] = config.extractors.map((extractor) => [extractor, extractionHookIdentity(extractor)] as const);
  return (current) => envMode === current.envMode && extractors.length === current.extractors.length && extractors.every(([extractor, extract], index) => extractor === current.extractors[index] && extract === extractionHookIdentity(extractor));
}
