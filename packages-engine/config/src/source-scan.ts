import { type SourceScanOptions, scanSourceFiles as scan } from "./source-scan-impl";

export type { SourceScanOptions };

/** @internal Shared filename enumeration for TeaCSS integrations. */
export function scanSourceFiles(patterns: readonly string[], options: SourceScanOptions): Promise<string[]> {
  return scan(patterns, options);
}
