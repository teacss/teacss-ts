import type { Preflight } from "@teacss/core";
import { entriesToCss, toArray } from "@teacss/core";
import { decodeCssIdentifier, getOwn } from "@teacss/rule-helpers";
import { splitTopLevelCommas } from "@teacss/rule-helpers/css-syntax";
import { baseRegionSelector, regionScope, roleRegionSelector, validateContextNames } from "../context";
import { contextDependencyCSS } from "../context-dependencies";
import { standardThemeVariableName } from "../helpers/theme";
import { extractCssVariableReferences, rewriteInternalVariableName, rewriteInternalVariableReferences } from "../postprocessors/theme-variable-usage";
import { configuredRolePalettes, roleEntries } from "../role-palettes";
import type { PresetStandardOptions, Theme } from "../types";
import { resetPreflightCSS } from "./reset";

type ThemeVariableValue = string | number;

interface ModeBlock {
  selector: string;
  entries: [string, ThemeVariableValue][];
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
      base[standardThemeVariableName(themeKey, name)] = v;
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
      base[standardThemeVariableName("dropShadow", name)] = wrapped;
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

function prefixedEntries(entries: [string, ThemeVariableValue][], variablePrefix: string): [string, ThemeVariableValue][] {
  return entries.map(([key, value]) => [rewriteInternalVariableName(key, variablePrefix), typeof value === "string" ? rewriteInternalVariableReferences(value, variablePrefix) : value]);
}

function normalizeReference(value: string, knownKeys: ReadonlySet<string>, variablePrefix: string): string {
  const decoded = value;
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

function modeValues(theme: Theme, mode: string | null, defaultMode: string): Record<string, ThemeVariableValue> {
  if (mode === null || mode === defaultMode) return {};
  const definition = getOwn(getOwn(theme, "modes"), mode);
  return {
    ...paletteToEntries(getOwn(definition, "colors") ?? {}),
    ...semanticColorsToEntries(getOwn(definition, "semanticColors") ?? {}),
  };
}

export function preflightTheme(options: PresetStandardOptions): Preflight<Theme> {
  return {
    getCSS({ generated = [], theme }) {
      validateContextNames(theme);
      const base = { ...createPreflightBase(theme), ...getOwn(theme, "preflightBase") };
      const defaultMode = getOwn(theme, "defaultMode") ?? "light";
      const modes = [...new Set(["dark", "light", defaultMode, ...Object.keys(getOwn(theme, "modes") ?? {})])];
      const blocks: ModeBlock[] = [null, ...modes].map((mode) => ({
        selector: baseRegionSelector(mode, modes, options.modeSelectors),
        entries: Object.entries({ ...base, ...modeValues(theme, mode, defaultMode) }),
      }));
      const roleBlocks: ModeBlock[] = configuredRolePalettes(theme).map(([role, palette]) => ({
        selector: roleRegionSelector(role, palette, options.modeSelectors),
        entries: roleEntries(role, palette),
      }));
      const allKeys = new Set(blocks.flatMap((block) => block.entries.map(([key]) => key)));
      const variablePrefix = options.variablePrefix ?? "T-";
      const included =
        options.preflight === "on-demand"
          ? referencedVariableClosure([...resetPreflightVariableReferences, ...generated.flatMap((utility) => extractCssVariableReferences(utility[2])), ...generated.flatMap((utility) => utility[4]?.custom?.preflightKeys ?? [])], Object.entries(base), [...blocks, ...roleBlocks], variablePrefix)
          : undefined;
      const keys = [...allKeys].filter((key) => !included || included.has(decodeCssIdentifier(key)));
      if (!keys.length) return;
      // Every region gets a complete mapping. This avoids inherited partial
      // palettes and stale mode slots, including in regions created later by DOM updates.
      const grouped = new Map<string, string[]>();
      for (const block of blocks) {
        const values = Object.fromEntries(block.entries);
        const body = entriesToCss(
          prefixedEntries(
            keys.map((key) => [key, getOwn(values, key) ?? "initial"]),
            variablePrefix,
          ),
        );
        const selectors = grouped.get(body) ?? [];
        selectors.push(block.selector);
        grouped.set(body, selectors);
      }
      const declarationPoints = toArray(getOwn(theme, "preflightRoot") ?? [])
        .flatMap((selector) => splitTopLevelCommas(selector))
        .map((selector) => `:is(${selector}):where(:scope,*)`);
      const points = [":where(:scope)", ...declarationPoints].join(",");
      const baseCSS = [...grouped].map(([body, selectors]) => `${regionScope(selectors.join(","), options.modeSelectors)}{${points}{${body}}}`).join("");
      const roleCSS = roleBlocks
        .map((block) => {
          const entries = block.entries.filter(([key]) => !included || included.has(key));
          return entries.length ? `${regionScope(block.selector, options.modeSelectors)}{${points}{${entriesToCss(prefixedEntries(entries, variablePrefix))}}}` : "";
        })
        .join("");
      return contextDependencyCSS(options, theme) + baseCSS + roleCSS;
    },
  };
}
