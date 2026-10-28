import type { TeacssGenerator } from "@teacss/core";
import { hasIconFn, hasThemeFn, transformThemeFn, transformThemeString } from "@teacss/rule-helpers";
import type { FunctionNode } from "css-tree";
import { parse, walk } from "css-tree";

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

      let value = transformThemeString(node.children.first.value, generator.config.theme, !defaultValueLoc && throwOnMissing, literalColors ? undefined : themeColorVariable(generator));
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
      if (color) color = encodeURIComponent(transformThemeFn(color, generator.config.theme, throwOnMissing));
      return resolveIconValue(generator, icon, color);
    }
  }
}

async function resolveNestedCssFunctions(generator: TeacssGenerator, value: string, throwOnMissing: boolean, literalColors: boolean, depth: number) {
  if (!hasThemeFn(value) && !hasIconFn(value)) return value;
  if (depth > maxFallbackNesting) throw new Error("theme() fallbacks nest too deeply");

  const replacements: Array<{ end: number; start: number; value: string }> = [];
  const tasks: Promise<void>[] = [];
  const ast = parse(value, {
    context: "value",
    parseCustomProperty: true,
    positions: true,
  });

  walk(ast, function (node) {
    if (node.type !== "Function" || (node.name !== "theme" && node.name !== "icon") || !node.loc) return;
    tasks.push(
      resolveCssFunctionAt(generator, node, (start, end) => value.slice(start, end), throwOnMissing, literalColors, depth).then((replacement) => {
        if (replacement === undefined) return;
        replacements.push({ start: node.loc!.start.offset, end: node.loc!.end.offset, value: replacement });
      }),
    );
    return this.skip;
  });

  await Promise.all(tasks);

  let output = value;
  for (const replacement of replacements.sort((a, b) => b.start - a.start)) {
    output = `${output.slice(0, replacement.start)}${replacement.value}${output.slice(replacement.end)}`;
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
