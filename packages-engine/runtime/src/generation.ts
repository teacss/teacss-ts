import { type FileHandle, open } from "node:fs/promises";
import { type GenerateOptions, type GenerateResult, type TeacssGenerator, warnOnce } from "@teacss/core";
import { snapshotExtraction } from "./extractor-snapshot";

export const DEFAULT_SOURCE_IGNORE = ["**/node_modules/**", "**/dist/**", "**/build/**", "**/storybook-static/**"];

/** teacss-rs refuses a source file over 16 MiB from its length, before reading it. */
const SOURCE_BYTES = 16 * 1024 * 1024;
/** teacss-rs extracts nothing from a source with a NUL byte in its first 8 KiB, such as an image. */
const BINARY_PREFIX_BYTES = 8 * 1024;

type SourceContent = string | Promise<string>;

const isBinary = (bytes: Uint8Array) => bytes.subarray(0, BINARY_PREFIX_BYTES).includes(0);

/** At most 16 MiB + 1 bytes, as teacss-rs reads a source; undefined when the file is over 16 MiB. */
async function readCapped(handle: FileHandle): Promise<Buffer | undefined> {
  const { size } = await handle.stat();
  if (size > SOURCE_BYTES) return undefined;
  let bytes = Buffer.allocUnsafe(size + 1);
  let length = 0;
  for (let read: number; (read = (await handle.read(bytes, length, bytes.length - length, length)).bytesRead) > 0; ) {
    length += read;
    if (length > SOURCE_BYTES) return undefined;
    if (length === bytes.length) bytes = Buffer.concat([bytes], Math.min(2 * length, SOURCE_BYTES + 1));
  }
  return bytes.subarray(0, length);
}

/** A binary file reads as empty text; a file over 16 MiB is not read, and a warning names it. */
export async function readSourceFile(file: string): Promise<string> {
  let handle: FileHandle;
  try {
    handle = await open(file);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return "";
    throw error;
  }
  try {
    const bytes = await readCapped(handle);
    if (bytes === undefined) {
      warnOnce(`Could not read ${file} (over 16 MiB); it was not scanned.`);
      return "";
    }
    return isBinary(bytes) ? "" : bytes.toString("utf8");
  } finally {
    await handle.close();
  }
}

async function extractSource(generator: TeacssGenerator, source: SourceContent, file: string | undefined) {
  const code = typeof source === "string" ? source : await source;
  return generator.applyExtractors(code, file, new Set<string>());
}

function extractAll(generator: TeacssGenerator, files: readonly string[], sources: readonly SourceContent[] | undefined): Promise<Iterable<string>[]> {
  if (sources) return Promise.all(sources.map((source, index) => extractSource(generator, source, files[index])));
  return Promise.all(files.map((file) => extractSource(generator, readSourceFile(file), file)));
}

/** Generate from scanned `files`; omit `sources` to let the runtime read them, or pass inline content with no files. */
export async function generateSources(generator: TeacssGenerator, files: readonly string[], sources?: readonly SourceContent[], options?: GenerateOptions<false>): Promise<GenerateResult<Set<string>>> {
  if (!files.length) return generator.generate((await Promise.all(sources ?? [])).filter((source) => !isBinary(Buffer.from(source.slice(0, BINARY_PREFIX_BYTES)))).join("\n"), options);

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
