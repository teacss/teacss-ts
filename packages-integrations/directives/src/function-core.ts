import type { TeacssGenerator } from "@teacss/core";
import { findCssFunctionStart, hasIconFn, hasThemeFn, transformThemeFn, transformThemeString } from "@teacss/rule-helpers";
import type { FunctionNode, Value } from "css-tree";
import { parse } from "css-tree";
import { stringEnd } from "./css-items";

interface IconPresetAPI {
  encodeSvgForCss: (svg: string) => string;
  resolveIcon: (name: string) => Promise<{ svg: string } | undefined>;
}

type ReadSourceRange = (start: number, end: number) => string;

/**
 * With Standard, the variable its palette and role utilities write for a step
 * the theme defines, so `theme()` reaches modes and role switching.
 */
export function themeColorVariable(generator: TeacssGenerator): ((name: string, step: string) => string | undefined) | undefined {
  if (!generator.config.presets?.flat().some((preset) => preset.name === "@teacss/preset-standard")) return;
  const theme = generator.config.theme as Record<string, unknown>;
  const colors = Object.hasOwn(theme, "colors") ? theme.colors : undefined;
  return (name, step) => {
    const family = colors != null && typeof colors === "object" && Object.hasOwn(colors, name) ? (colors as Record<string, unknown>)[name] : undefined;
    if (family != null && typeof family === "object" && Object.hasOwn(family, step) && (family as Record<string, unknown>)[step] != null) return `var(--color-${name}-${step})`;
  };
}

/**
 * Where `var()` cannot be read, a role step (`var(--color-ink-500)`,
 * `var(--color-ink-000, white)`) followed to the palette step it names, whose
 * theme value is the light-mode literal; a role may name another role.
 */
function themeColorLiteral(generator: TeacssGenerator): (name: string, step: string) => string | undefined {
  const theme = generator.config.theme as Record<string, unknown>;
  const colors = Object.hasOwn(theme, "colors") && theme.colors != null && typeof theme.colors === "object" ? (theme.colors as Record<string, unknown>) : {};
  const lookup = (name: string, step: string) => {
    const family = Object.hasOwn(colors, name) ? colors[name] : undefined;
    return family != null && typeof family === "object" && Object.hasOwn(family, step) ? (family as Record<string, unknown>)[step] : undefined;
  };
  return (name, step) => {
    let value = lookup(name, step);
    // A chain longer than the number of families is a cycle.
    for (let hop = 0; hop <= Object.keys(colors).length && typeof value === "string"; hop++) {
      const reference = roleReference(value, step);
      if (!reference) break;
      const next = lookup(reference.palette, step) ?? reference.fallback;
      if (next === undefined) break;
      value = next;
    }
    return typeof value === "string" ? value : undefined;
  };
}

/** The palette and fallback of `var(--color-<palette>-<step>[, <fallback>])`. */
function roleReference(value: string, step: string): { palette: string; fallback?: string } | undefined {
  if (!value.startsWith("var(--color-") || !value.endsWith(")")) return;
  const inner = value.slice("var(--color-".length, -1);
  const comma = inner.indexOf(",");
  const variable = comma === -1 ? inner : inner.slice(0, comma).trimEnd();
  if (!variable.endsWith(`-${step}`)) return;
  return { palette: variable.slice(0, -step.length - 1), fallback: comma === -1 ? undefined : inner.slice(comma + 1).trim() };
}

/** A C0 control other than tab and the line breaks, or DEL: css-tree rejects it where teacss-rs reads it as part of the next argument. */
function isControl(character: string | undefined): boolean {
  const code = character?.charCodeAt(0) ?? 32;
  return code === 0x7f || (code < 0x20 && code !== 0x09 && code !== 0x0a && code !== 0x0c && code !== 0x0d);
}

/**
 * The call at `start`, whose `(` is at `open`, with the inside of each nested
 * parenthesis masked at its length: a fallback is read from the source, and its
 * `url(theme('…'))` is nothing the value grammar reads. `undefined` when the
 * call never closes.
 */
function maskedCall(value: string, start: number, open: number): string | undefined {
  let text = value.slice(start, open);
  let depth = 0;
  for (let index = open; index < value.length; ) {
    const character = value[index];
    let end = index + 1;
    if (character === "\\") end = index + 2;
    else if (character === '"' || character === "'") end = stringEnd(value, index, value.length);
    else if (character === "(") depth++;
    else if (character === ")") depth--;
    const opensNested = character === "(" && depth === 2;
    text += (depth > 1 && !opensNested) || isControl(character) ? "_".repeat(end - index) : value.slice(index, end);
    if (depth === 0) return text;
    index = end;
  }
}

/**
 * Every `theme()` and `icon()` call of a value, with locations from `offset`.
 * The calls are found in the text and only they are parsed: the value around
 * them may be nothing the value grammar reads, such as a `{…}` custom property,
 * an unquoted `url()` or a stray `)`. `accept` leaves out a call by its text and
 * the character before it.
 */
export function findFunctionNodes(value: string, offset = 0, accept: (call: string, previous: string | undefined) => boolean = () => true): FunctionNode[] {
  const nodes: FunctionNode[] = [];
  for (let from = 0; ; ) {
    const [start, name] = (["theme", "icon"] as const).map((name) => [findCssFunctionStart(value, name, from), name] as const).reduce((first, next) => (first[0] === -1 || (next[0] !== -1 && next[0] < first[0]) ? next : first));
    if (start === -1) return nodes;
    const call = maskedCall(value, start, start + name.length);
    if (call === undefined) return nodes;
    if (accept(call, value[start - 1])) nodes.push((parse(call, { context: "value", positions: true, offset: offset + start }) as Value).children.first as FunctionNode);
    from = start + call.length;
  }
}

/** Whether the value grammar reads a call `findFunctionNodes` would parse; a preprocessor's arguments may be nothing it reads. */
export function isReadableCall(call: string): boolean {
  try {
    parse(call, { context: "value" });
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolve a TeaCSS declaration-value function without mutating an adapter's
 * source. `literalColors` keeps theme colors literal where `var()` is rejected,
 * such as `@property` descriptors.
 */
export function resolveCssFunction(generator: TeacssGenerator, node: FunctionNode, readSourceRange: ReadSourceRange, throwOnMissing = true, literalColors = false): Promise<string | undefined> {
  return resolveCssFunctionAt(generator, node, readSourceRange, throwOnMissing, literalColors, 0);
}

/** Each fallback level is several stack frames, so its depth is bounded like CSS block nesting. */
const maxFallbackNesting = 512;

async function resolveCssFunctionAt(generator: TeacssGenerator, node: FunctionNode, readSourceRange: ReadSourceRange, throwOnMissing: boolean, literalColors: boolean, depth: number): Promise<string | undefined> {
  switch (node.name) {
    case "theme": {
      if (!node.children.size) throw new Error("theme() expect exact one argument");
      if (node.children.first!.type !== "String") throw new Error("theme() expect a string argument");

      let defaultValueLoc: [number, number] | undefined;
      if (node.children.size > 1) {
        const remains = node.children.toArray().slice(1);
        if (!(remains[0].type === "Operator" && remains[0].value === ",")) throw new Error("theme() expect a comma between expression string and default value");
        if (remains.length > 1) defaultValueLoc = [remains[1].loc!.start.offset, node.children.last!.loc!.end.offset];
      }

      let value = transformThemeString(node.children.first.value, generator.config.theme, !defaultValueLoc && throwOnMissing, literalColors ? themeColorLiteral(generator) : themeColorVariable(generator));
      if (value === undefined && defaultValueLoc) {
        const fallback = readSourceRange(defaultValueLoc[0], defaultValueLoc[1]);
        value = await resolveNestedCssFunctions(generator, fallback, throwOnMissing, literalColors, depth + 1);
      }
      return value;
    }
    case "icon": {
      const params = node.children
        .toArray()
        .filter((child) => child.type === "String")
        .map((child) => child.value);

      if (params.length === 0) throw new Error("icon() expects at least one argument");

      let [icon, color] = params as [string, string?];
      if (color) color = encodeURIComponent(transformThemeFn(color, generator.config.theme, throwOnMissing, themeColorLiteral(generator)));
      return resolveIconValue(generator, icon, color);
    }
  }
}

async function resolveNestedCssFunctions(generator: TeacssGenerator, value: string, throwOnMissing: boolean, literalColors: boolean, depth: number) {
  if (!hasThemeFn(value) && !hasIconFn(value)) return value;
  if (depth > maxFallbackNesting) throw new Error("theme() fallbacks nest too deeply");

  let output = value;
  for (const node of findFunctionNodes(value).reverse()) {
    const replacement = await resolveCssFunctionAt(generator, node, (start, end) => value.slice(start, end), throwOnMissing, literalColors, depth);
    if (replacement !== undefined) output = `${output.slice(0, node.loc!.start.offset)}${replacement}${output.slice(node.loc!.end.offset)}`;
  }
  return output;
}

async function resolveIconValue(generator: TeacssGenerator, icon: string, color?: string): Promise<string | undefined> {
  const presetIcons = generator.config.presets?.flat()?.find((preset) => preset.name === "@teacss/preset-icons");
  if (!presetIcons) {
    console.warn("@teacss/preset-icons not found, icon() directive will be kept as-is");
    return;
  }

  const api = presetIcons.api as IconPresetAPI;
  const parsed = await api.resolveIcon(icon);
  if (!parsed) return;

  const svg = api.encodeSvgForCss(parsed.svg);
  return `url("data:image/svg+xml;utf8,${color ? svg.replace(/currentcolor/gi, color) : svg}")`;
}
