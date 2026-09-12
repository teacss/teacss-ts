import type { Preflight } from "@teacss/core";
import { entriesToCss, escapeSelector, toArray } from "@teacss/core";
import { decodeCssIdentifier, getOwn } from "@teacss/rule-helpers";
import { camelToKebab } from "@teacss/rule-helpers/value-resolvers";
import { modeSelector } from "../conditions/media";
import { extractCssVariableReferences, rewriteCssVariableReferences, rewriteInternalVariableName, rewriteInternalVariableReferences } from "../postprocessors/theme-variable-usage";
import type { ModeSelectors, PresetStandardOptions, Theme } from "../types";
import { resetPreflightCSS } from "./reset";

type ThemeVariableValue = string | number;

interface ModeBlock {
  selector: string;
  entries: [string, ThemeVariableValue][];
  mode?: string;
  themeScope?: string;
}

const resetPreflightVariableReferences = extractCssVariableReferences(resetPreflightCSS);

/** Flatten a color palette to `--color-<name>-<step>` entries. */
function paletteToEntries(colors: NonNullable<Theme["colors"]>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, scale] of Object.entries(colors)) {
    if (!scale) continue;
    for (const [step, value] of Object.entries(scale)) {
      if (value == null) continue;
      out[`--color-${name}-${step}`] = value;
    }
  }
  return out;
}

/** Flatten semantic color roles to `--color-<role>` entries. */
function semanticColorsToEntries(colors: NonNullable<Theme["semanticColors"]>): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  for (const [role, value] of Object.entries(colors)) {
    if (value == null) continue;
    out[`--color-${role}`] = value;
  }
  return out;
}

/** Re-declare only aliases affected by overrides; unrelated mode roles inherit. */
function dependentAliases(semanticColors: Theme["semanticColors"], overrides: Record<string, ThemeVariableValue>, reboundKeys: string[] = []): Record<string, ThemeVariableValue> {
  const entries = Object.entries(semanticColorsToEntries(semanticColors ?? {}));
  const affected = new Set([...Object.keys(overrides), ...reboundKeys].map(decodeCssIdentifier));
  let expanded = true;
  while (expanded) {
    expanded = false;
    for (const [key, value] of entries) {
      if (affected.has(decodeCssIdentifier(key))) continue;
      if (!extractCssVariableReferences(String(value)).some((reference) => affected.has(decodeCssIdentifier(reference)))) continue;
      affected.add(decodeCssIdentifier(key));
      expanded = true;
    }
  }
  return Object.fromEntries(entries.filter(([key]) => affected.has(decodeCssIdentifier(key)) && !Object.hasOwn(overrides, key)));
}

function createPreflightBase(theme: Theme): NonNullable<Theme["preflightBase"]> {
  const base: NonNullable<Theme["preflightBase"]> = {};

  for (const themeKey of ["breakpoint", "container", "radius", "spacing", "fontFamily", "fontWeight", "fontSize", "lineHeight", "letterSpacing", "wordSpacing", "shadow", "insetShadow", "textShadow", "blur", "timing"] as const) {
    const values = getOwn(theme as unknown as Record<string, Theme[typeof themeKey]>, themeKey);
    if (!values) continue;

    for (const [name, value] of Object.entries(values)) {
      if (value == null) continue;
      // Shadow scales are layer lists → join into one raw theme value; scalar scales pass through.
      // Element-local color overrides are inserted by the shadow rule itself. Referencing them here
      // would resolve their fallback at :root before a utility can override the color on an element.
      const v = Array.isArray(value) ? value.join(",") : value;
      // `DEFAULT` is the un-suffixed base, compiled to the bare `--<group>`
      // variable (e.g. `--spacing`), not `--<group>-DEFAULT`.
      const cssKey = camelToKebab(themeKey);
      base[name === "DEFAULT" ? `--${cssKey}` : `--${cssKey}-${name}`] = v;
    }
  }

  // drop-shadow scale → `--drop-shadow[-<key>]`. Unlike box-shadow (a comma-joined
  // layer list), each drop-shadow layer is wrapped in `drop-shadow()` and space-joined,
  // since the value is composed into the `filter` chain. (Theme key is camelCase
  // `dropShadow`; the emitted var follows the `drop-shadow` utility name.)
  const dropShadow = getOwn(theme as unknown as Record<string, Theme["dropShadow"]>, "dropShadow");
  if (dropShadow) {
    for (const [name, layers] of Object.entries(dropShadow)) {
      if (layers == null) continue;
      // `@custom { --drop-shadow-<name>: … }` can only produce a string, and this
      // is a documented `@custom` namespace, so a lone layer arrives unwrapped —
      // the sibling shadow scales above already guard the same way.
      const wrapped = (Array.isArray(layers) ? layers : [layers]).map((layer) => `drop-shadow(${layer})`).join(" ");
      base[name === "DEFAULT" ? "--drop-shadow" : `--drop-shadow-${name}`] = wrapped;
    }
  }

  // The named color palette becomes `--color-<name>-<step>` in the default mode.
  const colors = getOwn(theme as unknown as Record<string, Theme["colors"]>, "colors");
  if (colors) Object.assign(base, paletteToEntries(colors));

  // Semantic color roles -> `--color-<role>`.
  const semanticColors = getOwn(theme as unknown as Record<string, Theme["semanticColors"]>, "semanticColors");
  if (semanticColors) Object.assign(base, semanticColorsToEntries(semanticColors));

  return base;
}

/**
 * Mode override CSS. `theme.colors` and `theme.semanticColors` are
 * the default mode (emitted into the base `:root`); each entry in `theme.modes`
 * overrides color variables under the mode's class ancestor (`dark`/`light` use
 * the configured selectors). The default mode itself is skipped (it is already
 * the base). OS preference uses `@os-dark` / `@os-light` on utilities, not here.
 */
function createModeBlocks(theme: Theme, selectors?: ModeSelectors): ModeBlock[] {
  const modes = getOwn(theme as unknown as Record<string, Theme["modes"]>, "modes");
  if (!modes) return [];
  const defaultMode = getOwn(theme as unknown as Record<string, Theme["defaultMode"]>, "defaultMode") ?? "light";

  const blocks: ModeBlock[] = [];
  for (const [mode, def] of Object.entries(modes)) {
    if (mode === defaultMode || !def) continue;
    const modeColors = getOwn(def as Record<string, Theme["colors"]>, "colors");
    const modeSemanticColors = getOwn(def as Record<string, Theme["semanticColors"]>, "semanticColors");
    const entries = {
      ...(modeColors ? paletteToEntries(modeColors) : {}),
      // Rebind aliases in the mode scope so palette references resolve locally.
      ...semanticColorsToEntries(theme.semanticColors ?? {}),
      ...(modeSemanticColors ? semanticColorsToEntries(modeSemanticColors) : {}),
    };
    const pairs = Object.entries(entries);
    if (pairs.length === 0) continue;
    blocks.push({ selector: modeSelector(mode, selectors), entries: pairs, mode });
  }
  return blocks;
}

/**
 * Theme variant CSS. Each `theme.themes` entry emits its variables under the
 * subtree-scoped `.theme-<name>` class, after the base and mode blocks so a
 * same-element collision resolves to the variant. A variant's non-default
 * modes (entry-authored variants carry only color-only `dark`) emit last,
 * scoped to every arrangement of the two classes: mode above, same element,
 * and mode below.
 */
function createThemeVariantBlocks(theme: Theme, selectors?: ModeSelectors): ModeBlock[] {
  const themes = getOwn(theme as unknown as Record<string, Theme["themes"]>, "themes");
  if (!themes) return [];
  const defaultMode = getOwn(theme as unknown as Record<string, Theme["defaultMode"]>, "defaultMode") ?? "light";
  const semanticColors = getOwn(theme, "semanticColors");
  const modes = getOwn(theme, "modes");
  // A mode declared by another variant can occur below this variant too.
  const modeNames = new Set([...Object.keys(modes ?? {}), ...Object.values(themes).flatMap((variant) => Object.keys(variant?.modes ?? {}))]);

  const blocks: ModeBlock[] = [];
  for (const [name, variant] of Object.entries(themes)) {
    if (!variant) continue;
    const scope = `.theme-${escapeSelector(name)}`;
    const base = createPreflightBase(variant as Theme);
    const aliases = dependentAliases(semanticColors, base);
    const baseEntries = Object.entries({ ...aliases, ...base });
    if (baseEntries.length > 0) blocks.push({ selector: scope, entries: baseEntries });

    const variantModes = getOwn(variant as unknown as Record<string, Theme["modes"]>, "modes");
    for (const mode of modeNames) {
      if (mode === defaultMode) continue;
      const def = getOwn(variantModes, mode);
      const globalMode = getOwn(modes, mode);
      const modeColors = getOwn(def, "colors");
      const modeSemanticColors = getOwn(def, "semanticColors");
      const overrides = {
        ...paletteToEntries(getOwn(variant, "colors") ?? {}),
        ...semanticColorsToEntries(getOwn(variant, "semanticColors") ?? {}),
        ...(modeColors ? paletteToEntries(modeColors) : {}),
        ...(modeSemanticColors ? semanticColorsToEntries(modeSemanticColors) : {}),
      };
      const effectiveSemantics = { ...semanticColors, ...getOwn(globalMode, "semanticColors"), ...getOwn(variant, "semanticColors"), ...modeSemanticColors };
      const entries = Object.entries({ ...dependentAliases(effectiveSemantics, overrides, Object.keys(aliases)), ...overrides });
      if (entries.length === 0) continue;
      const modeScope = modeSelector(mode, selectors);
      blocks.push({ selector: `:is(${modeScope}) ${scope},${scope}:is(${modeScope}),${scope} :is(${modeScope})`, entries, mode, themeScope: scope });
    }
  }
  return blocks;
}

/**
 * Store variant values for each mode on the variant root. Mode selectors read
 * inherited values from the nearest variant instead of reapplying an outer
 * variant's literals. Dependencies use the same mode's variables so an alias
 * defined in a light subtree does not freeze its light palette for dark mode.
 */
function bindVariantModes(base: Record<string, ThemeVariableValue>, modeBlocks: ModeBlock[], variantBlocks: ModeBlock[]): ModeBlock[] {
  const bindings: ModeBlock[] = [];
  const modes = new Set(variantBlocks.flatMap((block) => (block.mode ? [block.mode] : [])));
  for (const mode of modes) {
    const globalBlock = modeBlocks.find((block) => block.mode === mode);
    const variants = variantBlocks.filter((block) => block.mode === mode);
    const defaults = { ...base, ...Object.fromEntries(globalBlock?.entries ?? []) };
    const keys = referencedVariableClosure(
      variants.flatMap((block) => block.entries.map(([key]) => key)),
      Object.entries(defaults),
      variants,
      "T-",
    );
    // Frame the mode segment: `night` + `color-color-primary` must not collide
    // with `night-color` + `color-primary` in the same inherited namespace.
    const modeKey = `${mode.length}-${mode}`;
    const name = (key: string) => escapeSelector(`--T-theme-${modeKey}-${decodeCssIdentifier(key).slice(2)}`);
    const activeName = (key: string) => escapeSelector(`--T-theme-active-${modeKey}-${decodeCssIdentifier(key).slice(2)}`);
    const bind = ([key, value]: [string, ThemeVariableValue]): [string, ThemeVariableValue] => [name(key), typeof value === "string" ? rewriteCssVariableReferences(value, (reference) => (keys.has(reference) ? name(reference) : undefined)) : value];
    for (const entry of Object.entries(defaults)) {
      if (!keys.has(decodeCssIdentifier(entry[0]))) continue;
      const [key, value] = bind(entry);
      base[key] = value;
    }
    // Without an active variant, retain local evaluation of the original mode
    // expression (including application variables declared on the mode root).
    if (globalBlock) globalBlock.entries = globalBlock.entries.map(([key, value]) => [key, keys.has(decodeCssIdentifier(key)) ? `var(${activeName(key)},${value})` : value]);
    for (const variant of variants) {
      bindings.push({ selector: variant.themeScope!, entries: [...variant.entries.map(bind), ...variant.entries.map(([key]): [string, string] => [activeName(key), `var(${name(key)})`])] });
      variant.entries = variant.entries.map(([key]) => [key, `var(${activeName(key)})`]);
    }
  }
  return bindings;
}

function prefixedEntries(entries: [string, ThemeVariableValue][], variablePrefix: string): [string, ThemeVariableValue][] {
  return entries.map(([key, value]) => [rewriteInternalVariableName(key, variablePrefix), typeof value === "string" ? rewriteInternalVariableReferences(value, variablePrefix) : value]);
}

function createModeCSS(blocks: ModeBlock[], variablePrefix: string, includedKeys?: ReadonlySet<string>): string {
  return blocks
    .map(({ selector, entries }) => {
      const filtered = includedKeys ? entries.filter(([key]) => includedKeys.has(decodeCssIdentifier(key))) : entries;
      const body = entriesToCss(prefixedEntries(filtered, variablePrefix));
      return body ? `:where(${selector}){${body}}` : "";
    })
    .join("");
}

function normalizeReference(value: string, knownKeys: ReadonlySet<string>, variablePrefix: string): string {
  const decoded = decodeCssIdentifier(value);
  if (knownKeys.has(decoded)) return decoded;
  const outputPrefix = `--${variablePrefix}`;
  if (variablePrefix !== "T-" && decoded.startsWith(outputPrefix)) {
    const canonical = `--T-${decoded.slice(outputPrefix.length)}`;
    if (knownKeys.has(canonical)) return canonical;
  }
  return decoded;
}

function referencedVariableClosure(initialKeys: Iterable<string>, baseEntries: [string, ThemeVariableValue][], modeBlocks: ModeBlock[], variablePrefix: string): Set<string> {
  const valuesByKey = new Map<string, ThemeVariableValue[]>();
  for (const [key, value] of [...baseEntries, ...modeBlocks.flatMap((block) => block.entries)]) {
    const normalizedKey = decodeCssIdentifier(key);
    const values = valuesByKey.get(normalizedKey) ?? [];
    values.push(value);
    valuesByKey.set(normalizedKey, values);
  }

  const knownKeys = new Set(valuesByKey.keys());
  const includedKeys = new Set(Array.from(initialKeys, (key) => normalizeReference(key, knownKeys, variablePrefix)));
  const pending = [...includedKeys];
  for (let index = 0; index < pending.length; index++) {
    const key = pending[index];
    for (const value of valuesByKey.get(key) ?? []) {
      for (const dependency of extractCssVariableReferences(String(value))) {
        const normalizedDependency = normalizeReference(dependency, knownKeys, variablePrefix);
        if (includedKeys.has(normalizedDependency) || !valuesByKey.has(normalizedDependency)) continue;
        includedKeys.add(normalizedDependency);
        pending.push(normalizedDependency);
      }
    }
  }
  return includedKeys;
}

export function preflightTheme(options: PresetStandardOptions): Preflight<Theme> {
  return {
    getCSS({ generated = [], theme }) {
      const customBase = getOwn(theme as unknown as Record<string, Theme["preflightBase"]>, "preflightBase");
      const preflightBase = { ...createPreflightBase(theme), ...customBase };
      const modeBlocks = createModeBlocks(theme, options.modeSelectors);
      const variantBlocks = createThemeVariantBlocks(theme, options.modeSelectors);
      const variantBindings = bindVariantModes(preflightBase, modeBlocks, variantBlocks);
      // Variant blocks share the mode-block plumbing (closure, filtering,
      // `:where()` emission) and always land after the mode blocks.
      const scopedBlocks = [...modeBlocks, ...variantBlocks, ...variantBindings];
      const variablePrefix = options.variablePrefix ?? "T-";

      let entries = Object.entries(preflightBase);
      let includedKeys: ReadonlySet<string> | undefined;
      if (options.preflight === "on-demand") {
        const generatedReferences = generated.flatMap((utility) => extractCssVariableReferences(utility[2]));
        const generatedMetaKeys = generated.flatMap((utility) => utility[4]?.custom?.preflightKeys ?? []);
        includedKeys = referencedVariableClosure([...resetPreflightVariableReferences, ...generatedReferences, ...generatedMetaKeys], entries, scopedBlocks, variablePrefix);
        entries = entries.filter(([key]) => includedKeys?.has(decodeCssIdentifier(key)));
      }

      const modeCSS = createModeCSS(scopedBlocks, variablePrefix, includedKeys);

      if (entries.length > 0) {
        const css = entriesToCss(prefixedEntries(entries, variablePrefix));
        const roots = toArray(getOwn(theme as unknown as Record<string, Theme["preflightRoot"]>, "preflightRoot") ?? [":where(:root)"]);
        const rootCSS = roots.map((root) => `${root}{${css}}`).join("");
        return rootCSS + modeCSS;
      }
      return modeCSS || undefined;
    },
  };
}
