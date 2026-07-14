import { stat } from "node:fs/promises";
import { createRequire } from "node:module";
import { isAbsolute, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Preset } from "@teacss/core";

/** Resolve a `@preset` specifier to an absolute entry file, relative to `base`. */
function resolveSpecifier(spec: string, base: string): string {
  // Relative / absolute path → resolve against the entry-file directory.
  if (spec.startsWith(".") || isAbsolute(spec)) {
    return resolve(base, spec);
  }
  // Bare package name → standard Node resolution from `base`.
  const require = createRequire(resolve(base, "_"));
  return require.resolve(spec);
}

async function versionedImportUrl(spec: string, base: string): Promise<string> {
  const file = resolveSpecifier(spec, base);
  const url = pathToFileURL(file);
  const metadata = await stat(file);
  url.searchParams.set("version", `${metadata.mtimeMs}:${metadata.ctimeMs}:${metadata.size}:${metadata.ino}`);
  return url.href;
}

/**
 * Resolve `@preset` specifiers into preset objects for `createGenerator`.
 *
 * Each specifier is imported (relative paths resolve against `base` = the entry
 * file's directory; bare names via Node resolution). The module's **default
 * export** must be a `Preset` or a preset factory — a function is called with no
 * args, an object is used as-is (mirrors core's `resolvePreset`). Presets are
 * returned in source order. There is no implicit default: an entry with zero
 * `@preset` directives resolves to no presets (the caller warns the user).
 */
export async function resolvePresets<Theme extends object = object>(specifiers: string[], base: string): Promise<Preset<Theme>[]> {
  const presets: Preset<Theme>[] = [];
  for (const spec of specifiers) {
    // The file signature keeps repeat resolutions cacheable while ensuring a
    // rebuilt or restored preset entry is re-imported during watch/dev regeneration.
    const mod = (await import(await versionedImportUrl(spec, base))) as { default?: unknown };
    const exp = mod.default;
    if (exp == null) throw new Error(`@preset "${spec}" has no default export (expected a Preset or preset factory)`);
    const preset = (typeof exp === "function" ? await exp() : exp) as Preset<Theme>;
    presets.push(preset);
  }
  return presets;
}
