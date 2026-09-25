import { COLOR_STEP_SET } from "./color-steps";
import type { EntryCustomBlock } from "./parseEntry";

export interface CustomToThemeResult {
  /**
   * Theme patch to deep-merge over the preset theme (pass as `createGenerator`'s
   * `theme`). Base blocks land at `theme.<ns>...`; mode blocks at
   * `theme.modes.<mode>.<ns>...`; theme variant blocks at
   * `theme.themes.<name>.<ns>...` (dark sub-blocks under
   * `theme.themes.<name>.modes.dark.<ns>...`). The theme preflight emits the
   * root / `data-css-mode` / `data-css-theme` region CSS from this, so no separate
   * emission is needed.
   */
  theme: Record<string, any>;
  /** Var names whose prefix matched no namespace or used an illegal color step. */
  unknown: string[];
  /**
   * Theme-variant var names that override no declared base value (neither the
   * resolved preset theme nor a base `@custom` block defines them) — not
   * registered. Always empty when no base theme is passed.
   */
  undeclared: string[];
}

/** camelCase theme key → its kebab-case var prefix. */
function kebab(s: string): string {
  return s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}

export interface Namespace {
  /** Var-name prefix, e.g. `color`, `font-family`, `spacing`. */
  prefix: string;
  /** Theme object key, e.g. `colors`, `fontFamily`, `spacing`. */
  key: string;
  /** Colors are 2-level (`name` + `step`); every other scale is 1-level. */
  twoLevel: boolean;
  /** Semantic color roles share the `--color-*` var namespace with palette colors. */
  semanticColor?: boolean;
}

/** Build the var-prefix → theme-key table, longest prefix first so nested namespaces stay deterministic. */
/**
 * The theme keys `@custom` may write, i.e. the var scales.
 *
 * A scale maps a name straight to its value, so `--radius-pill` and
 * `--shadow-brand` mean something. `animation` is a structural config record
 * (`keyframes`, `durations`, `timingFns`, …) rather than a scale, and it was
 * accepted only because it happens to be an object: `--animation-keyframes`
 * classified as known, reported nothing, emitted nothing, and replaced the
 * keyframe registry with a string, so every `animation:*` utility stopped
 * matching. `colors` is the one scale that is deliberately two-level.
 */
export function scaleThemeKeys(theme: Record<string, unknown>): string[] {
  return Object.keys(theme).filter((key) => {
    // `themes` holds variant records, not a scale — and while empty it would
    // otherwise pass the every-entry-is-scalar check below.
    if (key === "modes" || key === "defaultMode" || key === "themes") return false;
    const value = theme[key];
    if (value == null || typeof value !== "object") return false;
    if (key === "colors") return true;
    return Object.values(value as Record<string, unknown>).every((entry) => entry == null || typeof entry === "string" || typeof entry === "number" || Array.isArray(entry));
  });
}

export function buildNamespaces(themeKeys: string[]): Namespace[] {
  return themeKeys
    .map((key) => ({
      key,
      prefix: key === "colors" || key === "semanticColors" ? "color" : kebab(key),
      twoLevel: key === "colors",
      semanticColor: key === "semanticColors",
    }))
    .sort((a, b) => b.prefix.length - a.prefix.length);
}

export type CustomClassification = { ok: true; nsKey: string; twoLevel: boolean; rest: string; colorName?: string; step?: string } | { ok: false; reason: "unknown-prefix" | "illegal-color-step" };

function setOwn(target: Record<string, any>, key: string, value: any): void {
  Object.defineProperty(target, key, {
    value,
    configurable: true,
    enumerable: true,
    writable: true,
  });
}

function recordAt(target: Record<string, any>, key: string): Record<string, any> {
  const current = Object.hasOwn(target, key) ? target[key] : undefined;
  if (current != null && typeof current === "object" && !Array.isArray(current)) return current;

  const record: Record<string, any> = {};
  setOwn(target, key, record);
  return record;
}

/**
 * Classify a `@custom` var name (without the leading `--`) against the namespace
 * table: which theme key it registers into, or why it can't. Shared by the
 * theme-patch builder and the LSP/build diagnostics so they never drift.
 */
export function classifyCustomVar(name: string, namespaces: Namespace[]): CustomClassification {
  const matches = namespaces.filter((n) => name === n.prefix || name.startsWith(`${n.prefix}-`));
  const paletteColor = matches.find((n) => n.key === "colors");
  const semanticColor = matches.find((n) => n.semanticColor);

  if (paletteColor && semanticColor) {
    const rest = name === "color" ? "" : name.slice("color".length + 1);
    const dash = rest.lastIndexOf("-");
    const colorName = dash > 0 ? rest.slice(0, dash) : "";
    const step = dash > 0 ? rest.slice(dash + 1) : "";
    if (colorName && COLOR_STEP_SET.has(step)) return { ok: true, nsKey: paletteColor.key, twoLevel: true, rest, colorName, step };
    if (colorName && /^\d+$/.test(step)) return { ok: false, reason: "illegal-color-step" };
    if (rest) return { ok: true, nsKey: semanticColor.key, twoLevel: false, rest };
    return { ok: false, reason: "unknown-prefix" };
  }

  const ns = matches[0];
  if (!ns) return { ok: false, reason: "unknown-prefix" };

  const rest = name === ns.prefix ? "" : name.slice(ns.prefix.length + 1);
  if (ns.twoLevel) {
    const dash = rest.lastIndexOf("-");
    const colorName = dash > 0 ? rest.slice(0, dash) : "";
    const step = dash > 0 ? rest.slice(dash + 1) : "";
    if (!colorName || !COLOR_STEP_SET.has(step)) return { ok: false, reason: "illegal-color-step" };
    return { ok: true, nsKey: ns.key, twoLevel: true, rest, colorName, step };
  }
  return { ok: true, nsKey: ns.key, twoLevel: false, rest };
}

function getOwnRecord(source: unknown, key: string): unknown {
  if (source == null || typeof source !== "object" || !Object.hasOwn(source, key)) return undefined;
  return (source as Record<string, unknown>)[key];
}

/**
 * Whether a classified theme var already has a base value in one of `sources`
 * (the resolved preset theme, or the base-`@custom` patch built beside it).
 * Shared by `customToTheme` and `diagnoseCustom` so the build and the editor
 * agree on what a theme variant may override.
 */
export function hasBaseThemeValue(c: Extract<CustomClassification, { ok: true }>, sources: readonly Record<string, unknown>[]): boolean {
  for (const source of sources) {
    const namespace = getOwnRecord(source, c.nsKey);
    const value = c.twoLevel ? getOwnRecord(getOwnRecord(namespace, c.colorName!), c.step!) : getOwnRecord(namespace, c.rest || "DEFAULT");
    if (value != null) return true;
  }
  return false;
}

/**
 * Turn parsed `@custom {}` / `@custom <mode> {}` / `@custom theme <name> {}`
 * blocks into a theme patch. `themeKeys` are the scale-namespace keys of the
 * resolved preset theme (e.g. `colors`, `spacing`, `radius`, `fontFamily`,
 * ...) — they drive the closed var-prefix → namespace mapping. Passing the
 * resolved `baseTheme` turns on the theme-variant contract: a variant
 * declaration must override a value the base theme (or a base block in
 * `blocks`, regardless of entry order) already declares, else it lands on
 * `undeclared` and registers nothing. Pure: no generator, no I/O.
 */
export function customToTheme(blocks: EntryCustomBlock[], themeKeys: string[], baseTheme?: Record<string, unknown>): CustomToThemeResult {
  const namespaces = buildNamespaces(themeKeys);
  const theme: Record<string, any> = {};
  const unknown: string[] = [];
  const undeclared: string[] = [];

  const classify = (property: string): CustomClassification => {
    const name = property.startsWith("--") ? property.slice(2) : property;
    const c = classifyCustomVar(name, namespaces);
    if (!c.ok) unknown.push(property);
    return c;
  };
  const register = (target: Record<string, any>, c: Extract<CustomClassification, { ok: true }>, value: string) => {
    const namespace = recordAt(target, c.nsKey);
    if (c.twoLevel) setOwn(recordAt(namespace, c.colorName!), c.step!, value);
    else setOwn(namespace, c.rest || "DEFAULT", value);
  };

  // Base and mode blocks first: base declarations count as declared for the
  // variant contract below, wherever they sit in the entry.
  for (const block of blocks) {
    if (block.theme) continue;
    const target = block.mode ? recordAt(recordAt(theme, "modes"), block.mode) : theme;
    for (const { property, value } of block.declarations) {
      const c = classify(property);
      if (c.ok) register(target, c, value);
    }
  }

  const baseSources = baseTheme ? [baseTheme, theme] : undefined;
  for (const block of blocks) {
    if (!block.theme) continue;
    const variant = recordAt(recordAt(theme, "themes"), block.theme);
    const target = block.mode ? recordAt(recordAt(variant, "modes"), block.mode) : variant;
    for (const { property, value } of block.declarations) {
      const c = classify(property);
      if (!c.ok) continue;
      if (baseSources && !hasBaseThemeValue(c, baseSources)) {
        undeclared.push(property);
        continue;
      }
      register(target, c, value);
    }
  }

  return { theme, unknown, undeclared };
}
