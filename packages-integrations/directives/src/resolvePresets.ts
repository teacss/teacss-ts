import { createRequire } from "node:module";
import { isAbsolute, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Preset } from "@teacss/core";

/** Resolve a `@preset` specifier to an importable file URL, relative to `base`. */
function resolveSpecifier(spec: string, base: string): string {
  // Relative / absolute path → resolve against the entry-file directory.
  if (spec.startsWith(".") || isAbsolute(spec)) {
    return pathToFileURL(resolve(base, spec)).href;
  }
  // Bare package name → standard Node resolution from `base`.
  const require = createRequire(resolve(base, "_"));
  return pathToFileURL(require.resolve(spec)).href;
}

/**
 * Resolve `@preset` specifiers into preset objects for `createGenerator`.
 *
 * Each specifier is imported (relative paths resolve against `base` = the entry
 * file's directory; bare names via Node resolution). The module's **default
 * export** must be a `Preset` or a preset factory — a function is called with no
 * args, an object is used as-is (mirrors core's `resolvePreset`). Presets are
 * returned in source order.
 *
 * The implicit-default preset (when there are zero `@preset` directives) is the
 * caller's concern — pass `["@teacss/preset-standard"]` there, not here.
 */
export async function resolvePresets<Theme extends object = object>(specifiers: string[], base: string): Promise<Preset<Theme>[]> {
  const presets: Preset<Theme>[] = [];
  for (const spec of specifiers) {
    const mod = (await import(resolveSpecifier(spec, base))) as { default?: unknown };
    const exp = mod.default;
    if (exp == null) throw new Error(`@preset "${spec}" has no default export (expected a Preset or preset factory)`);
    const preset = (typeof exp === "function" ? await exp() : exp) as Preset<Theme>;
    presets.push(preset);
  }
  return presets;
}
