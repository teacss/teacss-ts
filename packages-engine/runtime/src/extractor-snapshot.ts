import type { Extractor, ResolvedConfig } from "@teacss/core";

type ExtractorEntry = readonly [Extractor, Extractor["extract"]];

export interface ExtractionSnapshot {
  readonly envMode: ResolvedConfig["envMode"];
  readonly extractors: readonly ExtractorEntry[];
}

export function snapshotExtraction(config: Pick<ResolvedConfig, "envMode" | "extractors">): ExtractionSnapshot {
  return {
    envMode: config.envMode,
    extractors: config.extractors.map((extractor) => [extractor, extractor.extract] as const),
  };
}

export function matchesExtractionSnapshot(snapshot: ExtractionSnapshot | undefined, config: Pick<ResolvedConfig, "envMode" | "extractors">): boolean {
  return snapshot !== undefined && snapshot.envMode === config.envMode && snapshot.extractors.length === config.extractors.length && snapshot.extractors.every(([extractor, extract], index) => extractor === config.extractors[index] && extract === extractor.extract);
}
