import { colordx, extend } from "@colordx/core";
import cmyk from "@colordx/core/plugins/cmyk";
import hwb from "@colordx/core/plugins/hwb";
import lab from "@colordx/core/plugins/lab";
import lch from "@colordx/core/plugins/lch";
import names from "@colordx/core/plugins/names";
import p3 from "@colordx/core/plugins/p3";
import type { Color } from "vscode-languageserver-types";

extend([cmyk, hwb, lab, lch, names, p3]);

const matchCssVarNameRE = /var\((?<cssVarName>--[^,|)]+)(?:,(?<fallback>[^)]+))?\)/g;
const cssColorSource = String.raw`(?:#|0x)(?:[a-f0-9]{3}|[a-f0-9]{4}|[a-f0-9]{6}|[a-f0-9]{8})\b|(?:rgb|rgba|hsl|hsla|hwb|oklch|oklab|lab|lch|device-cmyk|color)\([^)]*\)`;
const cssColorRE = new RegExp(cssColorSource, "g");
const varFnRE = /var\((--[^,|)]+)(?:,([^)]+))?\)/;
// Matches any CSS property ended with `-color`, includes `color`, `fill`, `stroke`.
// This also covers custom properties such as `--shadow-color` and `--ring-color`.
const cssColorPropertySource = String.raw`(?:^|[;{]\s*)(?:[\w-]+-color|color|fill|stroke)\s*:\s*(?<value>[^;}{]+)`;
const cssColorPropertyRE = new RegExp(cssColorPropertySource, "gm");
const cssVariableDeclarationRE = /(?:^|[;{])\s*--[^\s:;{}]+\s*:/m;
const possibleCssColorRE = new RegExp(cssColorSource, "i");
const possibleCssColorPropertyRE = new RegExp(cssColorPropertySource, "m");
const colorMixWithWeightRE = new RegExp(String.raw`color-mix\([^,]+,\s*(?<color>${cssColorSource})\s+(?<weight>\d+(?:\.\d+)?%)\s*,\s*transparent\s*\)`, "i");

/** Whether a generated fragment can change `getColorString()`'s result. */
export function mayAffectColorString(str: string): boolean {
  return cssVariableDeclarationRE.test(str) || possibleCssColorPropertyRE.test(str) || hasExplicitColorString(str);
}

/** Whether a selector or parent contains an explicit CSS color literal. */
export function hasExplicitColorString(str: string): boolean {
  return possibleCssColorRE.test(str);
}

function getCssVariables(code: string) {
  const regex = /(?:^|[;{])\s*(?<key>--[^\s:;{}]+)\s*:\s*(?<value>[^;{}]+)(?=;|})/gm;
  const cssVariables = new Map<string, string>();
  for (const match of code.matchAll(regex)) {
    const key = match.groups?.key;
    if (key) cssVariables.set(key, (match.groups?.value ?? "").trim().replace(/\s*!important\s*$/, ""));
  }

  return cssVariables;
}

function resolveVarToken(value: string, cssVars: Map<string, string>): string | undefined {
  let nextValue = value.trim();
  const seen = new Set<string>();

  while (nextValue.startsWith("var(")) {
    const varMatch = nextValue.match(varFnRE);
    if (!varMatch) break;

    const varName = varMatch[1].trim();
    const fallback = varMatch[2]?.trim();
    if (seen.has(varName)) return fallback;
    seen.add(varName);

    const cssVarValue = cssVars.get(varName)?.trim();
    if (cssVarValue) {
      nextValue = cssVarValue;
      continue;
    }

    if (fallback) return fallback;

    return "1";
  }

  return nextValue;
}

function resolveCssVars(value: string, cssVars: Map<string, string>) {
  let output = value;
  for (const match of value.matchAll(matchCssVarNameRE)) {
    const matchedString = match[0];
    const cssVarName = match.groups?.cssVarName?.trim();
    const fallback = match.groups?.fallback;
    if (!cssVarName) continue;

    const cssVarValue = cssVars.get(cssVarName);
    if (cssVarValue) output = output.replaceAll(matchedString, resolveVarToken(cssVarValue, cssVars) ?? fallback ?? "1");
    else if (fallback) output = output.replaceAll(matchedString, fallback);
  }

  return output.replaceAll(/,?\s+var\(--.*?\)/g, "");
}

function getColorStringFromValue(value: string, cssVars: Map<string, string>) {
  const resolvedValue = resolveCssVars(value, cssVars);

  // Keep the resolved color and carry an explicit color-mix percentage through as alpha.
  const colorMixMatch = resolvedValue.match(colorMixWithWeightRE);
  if (colorMixMatch?.groups?.color) {
    const colorFromMix = colorMixMatch.groups.color;
    const weight = colorMixMatch.groups.weight;
    if (colorFromMix) {
      return /\//.test(colorFromMix) ? colorFromMix : colorFromMix.replace(/\)$/, ` / ${weight})`);
    }
  }

  let colorString = resolvedValue.match(cssColorRE)?.[0];
  if (!colorString) {
    const candidate = resolvedValue.trim().replace(/\s*!important$/, "");
    if (colordx(candidate).isValid()) return candidate;
    return;
  }

  if (/\/\)/.test(colorString)) colorString = colorString.replace(/ \/\)/g, "/ 1)");

  return colorString;
}

/**
 * Get CSS color string from CSS string
 *
 * @example Input with CSS var
 * ```css
 *.dark [border="dark\:gray-700"] {
 *  --border-opacity: 1;
 *  border-color: rgb(55 65 81 / var(--border-opacity));
 *}
 * ```
 * return `rgb(55 65 81 / 1)`
 *
 * @example Input with no-value CSS var and its fallback value
 * ```css
 *.bg-brand-primary {
 *  background-color: hsl(217 78% 51% / var(--no-value, 0.5));
 *}
 * ```
 * return `hsl(217 78% 51% / 0.5)`
 *
 * @example Input with no-value CSS var
 * ```css
 *.bg-brand-primary {
 *  background-color: hsl(217 78% 51% / var(--no-value));
 *}
 * ```
 * return `rgb(217 78% 51%)`
 *
 * @param str - CSS string
 * @returns The **first** CSS color string (hex, rgb[a], hsl[a]) or `undefined`
 */
export function getColorString(str: string) {
  const cssVars = getCssVariables(str);

  for (const match of str.matchAll(cssColorPropertyRE)) {
    const value = match.groups?.value;
    if (!value) continue;

    const color = getColorStringFromValue(value, cssVars);
    if (color) return color;
  }

  return getColorStringFromValue(str, cssVars);
}

export function parseColorToRGBA(colorString: string): Color | undefined {
  const color = colordx(colorString);
  if (!color.isValid()) return undefined;

  const rgb = color.toRgb();

  return {
    red: rgb.r / 255,
    green: rgb.g / 255,
    blue: rgb.b / 255,
    alpha: rgb.alpha,
  };
}
