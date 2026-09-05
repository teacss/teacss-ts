import { readFile } from "node:fs/promises";
import type { GenerateOptions, GenerateResult, TeacssGenerator } from "@teacss/core";
import { matchesExtractionSnapshot, snapshotExtraction } from "./extractor-snapshot";

export const DEFAULT_SOURCE_IGNORE = ["**/node_modules/**", "**/dist/**", "**/build/**", "**/storybook-static/**"];

type SourceContent = string | Promise<string>;

export async function readSourceFile(file: string): Promise<string> {
  try {
    return await readFile(file, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return "";
    throw error;
  }
}

async function extractSource(generator: TeacssGenerator, source: SourceContent, file: string | undefined) {
  const code = typeof source === "string" ? source : await source;
  return generator.applyExtractors(code, file, new Set<string>());
}

export async function generateSources(generator: TeacssGenerator, files: readonly string[], sources: readonly SourceContent[], options?: GenerateOptions<false>): Promise<GenerateResult<Set<string>>> {
  if (!files.length) return generator.generate((await Promise.all(sources)).join("\n"), options);

  for (;;) {
    const config = generator.config;
    const extraction = snapshotExtraction(config);
    const isCurrent = () => generator.config === config && matchesExtractionSnapshot(extraction, config);
    try {
      const extracted = await Promise.all(sources.map((source, index) => extractSource(generator, source, files[index])));
      if (!isCurrent()) continue;
      const tokens = new Set<string>();
      for (const fileTokens of extracted) {
        for (const token of fileTokens) tokens.add(token);
      }
      const result = await generator.generate(tokens, options);
      // Core retries generation after reloads, but its token set cannot re-extract files.
      if (!isCurrent()) continue;
      return result;
    } catch (error) {
      if (isCurrent()) throw error;
    }
  }
}
