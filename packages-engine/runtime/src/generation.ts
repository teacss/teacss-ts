import { readFile } from "node:fs/promises";
import type { GenerateOptions, GenerateResult, TeacssGenerator } from "@teacss/core";
import { snapshotExtraction } from "./extractor-snapshot";

export const DEFAULT_SOURCE_IGNORE = ["**/node_modules/**", "**/dist/**", "**/build/**", "**/storybook-static/**"];

/** Marker for a file the Rust engine reads itself (see deferSourceReads). */
export const ENGINE_READ = Symbol.for("@teacss/runtime/engine-read");
export interface EngineRead {
  /** Absolute path of the file to read. */
  readonly [ENGINE_READ]: string;
}
export type SourceContent = string | Promise<string> | EngineRead;
const ENGINE_INSTANCE = Symbol.for("@teacss/engine/instance");

interface EngineFileExtractor {
  extractFiles(paths: string[]): Array<{ path: string; tokens: string[]; error: string | null }>;
}

function engineOf(generator: TeacssGenerator): EngineFileExtractor | null {
  const engine = (generator as unknown as { [ENGINE_INSTANCE]?: EngineFileExtractor | null })[ENGINE_INSTANCE];
  return engine && typeof engine.extractFiles === "function" ? engine : null;
}

function isEngineRead(source: SourceContent): source is EngineRead {
  return typeof source === "object" && source !== null && ENGINE_READ in source;
}

export async function readSourceFile(file: string): Promise<string> {
  try {
    return await readFile(file, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return "";
    throw error;
  }
}

/**
 * Under the Rust facade, defer reading to `Engine.extractFiles` (one native call for all files);
 * otherwise behave exactly like `files.map(readSourceFile)`.
 */
export function deferSourceReads(generator: TeacssGenerator, files: readonly string[]): SourceContent[] {
  if (engineOf(generator) === null) return files.map(readSourceFile);
  return files.map((file) => ({ [ENGINE_READ]: file }));
}

async function extractSource(generator: TeacssGenerator, source: SourceContent, file: string | undefined) {
  const code = isEngineRead(source) ? await readSourceFile(source[ENGINE_READ]) : typeof source === "string" ? source : await source;
  return generator.applyExtractors(code, file, new Set<string>());
}

// `extractFiles` is stateless while `applyExtractors` updates the engine's module, so deferred files
// stay out of `allTokens()`; the facade's `{ kind: "all" }` check then falls back to `{ kind: "tokens" }`
// with identical output (teacss-rs v02.9 §7.1, §7.3).
async function extractAll(generator: TeacssGenerator, files: readonly string[], sources: readonly SourceContent[]): Promise<Array<Set<string>>> {
  const engine = engineOf(generator);
  const deferred = sources.map((source, index) => (engine && isEngineRead(source) ? index : -1)).filter((index) => index >= 0);
  const results = new Array<Promise<Set<string>> | Set<string>>(sources.length);
  if (engine && deferred.length) {
    // One native call reads and extracts every deferred file, in input order.
    const batch = engine.extractFiles(deferred.map((index) => (sources[index] as EngineRead)[ENGINE_READ]));
    deferred.forEach((index, position) => {
      const result = batch[position];
      // A read failure goes back through the JS path so Node reports the original error
      // (ENOENT → empty set, EACCES and friends → thrown with their own code).
      results[index] = result?.error === null ? new Set(result.tokens) : extractSource(generator, sources[index], files[index]);
    });
  }
  for (let index = 0; index < sources.length; index++) {
    if (results[index] === undefined) results[index] = extractSource(generator, sources[index], files[index]);
  }
  return Promise.all(results);
}

export async function generateSources(generator: TeacssGenerator, files: readonly string[], sources: readonly SourceContent[], options?: GenerateOptions<false>): Promise<GenerateResult<Set<string>>> {
  if (!files.length && sources.some(isEngineRead)) throw new TypeError("[@teacss/runtime] deferSourceReads requires the matching file list.");
  if (!files.length) return generator.generate((await Promise.all(sources as readonly (string | Promise<string>)[])).join("\n"), options);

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
