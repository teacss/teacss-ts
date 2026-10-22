import { type Extractor, extractorSplit } from "@teacss/core";

const defaultExtract = extractorSplit.extract;

export function usesDefaultExtractor(extractors: readonly Extractor[]): boolean {
  return extractorSplit.extract === defaultExtract && extractors.length === 1 && extractors[0] === extractorSplit;
}
