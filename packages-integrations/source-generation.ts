import { readFile } from "node:fs/promises";
import type { GenerateOptions, GenerateResult, TeacssGenerator } from "@teacss/core";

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

function extractSource(generator: TeacssGenerator, source: SourceContent, file: string | undefined) {
  return typeof source === "string" ? generator.applyExtractors(source, file, new Set<string>()) : source.then((code) => generator.applyExtractors(code, file, new Set<string>()));
}

export async function generateSources(generator: TeacssGenerator, files: readonly string[], sources: readonly SourceContent[], options?: GenerateOptions<false>): Promise<GenerateResult<Set<string>>> {
  if (!files.length) return generator.generate((await Promise.all(sources)).join("\n"), options);

  const extracted = await Promise.all(sources.map((source, index) => extractSource(generator, source, files[index])));
  const tokens = new Set<string>();
  for (const fileTokens of extracted) {
    for (const token of fileTokens) tokens.add(token);
  }
  return generator.generate(tokens, options);
}
