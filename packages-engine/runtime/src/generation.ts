import { readFile } from "node:fs/promises";
import type { GenerateOptions, GenerateResult, TeacssGenerator } from "@teacss/core";
import { usesDefaultExtractor } from "./default-extractor";
import { snapshotExtraction } from "./extractor-snapshot";

export const DEFAULT_SOURCE_IGNORE = ["**/node_modules/**", "**/dist/**", "**/build/**", "**/storybook-static/**"];

type SourceContent = string | Promise<string>;

/** Structural view of the Rust engine's file extraction (v02.2 §3); no dependency on @teacss/engine. */
interface NativeExtraction {
  extractFiles(paths: string[]): Array<{ path: string; tokens: string[]; error: string | null }>;
  /** Engines up to 0.9.3 lack it. Tokens come per file in `paths` order, each at its first appearance. */
  extractFilesUnion?(paths: string[]): { tokens: string[]; failed: Array<{ path: string; error: string }> };
}
const ENGINE_INSTANCE = Symbol.for("@teacss/engine/instance");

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

function extractAll(generator: TeacssGenerator, files: readonly string[], sources: readonly SourceContent[] | undefined): Promise<Iterable<string>[]> {
  if (sources) return Promise.all(sources.map((source, index) => extractSource(generator, source, files[index])));
  const engine = (generator as { [ENGINE_INSTANCE]?: NativeExtraction | null })[ENGINE_INSTANCE];
  if (engine && usesDefaultExtractor(generator.config.extractors)) {
    const union = engine.extractFilesUnion?.([...files]);
    // A failed read falls back to the per-file path, which applies readSourceFile's rules to that file.
    if (union && !union.failed.length) return Promise.resolve([union.tokens]);
    return Promise.all(engine.extractFiles([...files]).map((entry) => (entry.error === null ? entry.tokens : extractSource(generator, readSourceFile(entry.path), entry.path))));
  }
  return Promise.all(files.map((file) => extractSource(generator, readSourceFile(file), file)));
}

/** Generate from scanned `files`; omit `sources` to let the runtime read them, or pass inline content with no files. */
export async function generateSources(generator: TeacssGenerator, files: readonly string[], sources?: readonly SourceContent[], options?: GenerateOptions<false>): Promise<GenerateResult<Set<string>>> {
  if (!files.length) return generator.generate((await Promise.all(sources ?? [])).join("\n"), options);

  let callerCheck: GenerateOptions<false>["isInputCurrent"];
  let capturedOptions = false;
  let callerFailure: { error: unknown } | undefined;
  let callerReturnedInvalid = false;

  for (;;) {
    const config = generator.config;
    const extraction = snapshotExtraction(config);
    const isCurrent = () => generator.config === config && extraction(config);
    try {
      const extracted = await extractAll(generator, files, sources);
      if (!isCurrent()) continue;
      if (!capturedOptions) {
        try {
          callerCheck = options && Object.hasOwn(options, "isInputCurrent") ? options.isInputCurrent : undefined;
          if (callerCheck !== undefined && typeof callerCheck !== "function") throw new TypeError("[@teacss/core] isInputCurrent must be a function.");
          capturedOptions = true;
        } catch (error) {
          callerFailure = { error };
          throw error;
        }
      }
      const tokens = new Set<string>();
      for (const fileTokens of extracted) {
        for (const token of fileTokens) tokens.add(token);
      }
      // Preserve own option descriptors, including non-enumerable options and
      // lazy getters, without admitting inherited configuration.
      const descriptors = options ? Object.getOwnPropertyDescriptors(options) : {};
      descriptors.isInputCurrent = {
        value: () => {
          if (!isCurrent()) return false;
          try {
            const current = callerCheck ? callerCheck() : true;
            // Core validates the result; a caller rejection is terminal even
            // when that same callback also invalidates extraction.
            callerReturnedInvalid ||= current !== true;
            return current;
          } catch (error) {
            callerFailure = { error };
            throw error;
          }
        },
        configurable: true,
        enumerable: true,
      };
      const result = await generator.generate(tokens, Object.defineProperties({}, descriptors));
      // Core retries generation after reloads, but its token set cannot re-extract files.
      if (!isCurrent()) continue;
      return result;
    } catch (error) {
      if (callerFailure) throw callerFailure.error;
      if (callerReturnedInvalid || isCurrent()) throw error;
    }
  }
}
