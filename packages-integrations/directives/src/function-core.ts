import type { TeacssGenerator } from "@teacss/core";
import { hasIconFn, hasThemeFn, transformThemeFn, transformThemeString } from "@teacss/rule-helpers";
import type { FunctionNode } from "css-tree";
import { parse, walk } from "css-tree";

interface IconPresetAPI {
  encodeSvgForCss: (svg: string) => string;
  resolveIcon: (name: string) => Promise<{ svg: string } | undefined>;
}

type ReadSourceRange = (start: number, end: number) => string;

/** Resolve a TeaCSS declaration-value function without mutating an adapter's source. */
export async function resolveCssFunction(generator: TeacssGenerator, node: FunctionNode, readSourceRange: ReadSourceRange, throwOnMissing = true): Promise<string | undefined> {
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

      let value = transformThemeString(node.children.first.value, generator.config.theme, !defaultValueLoc && throwOnMissing);
      if (value === undefined && defaultValueLoc) {
        const fallback = readSourceRange(defaultValueLoc[0], defaultValueLoc[1]);
        value = await resolveNestedCssFunctions(generator, fallback, throwOnMissing);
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

async function resolveNestedCssFunctions(generator: TeacssGenerator, value: string, throwOnMissing: boolean) {
  if (!hasThemeFn(value) && !hasIconFn(value)) return value;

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
      resolveCssFunction(generator, node, (start, end) => value.slice(start, end), throwOnMissing).then((replacement) => {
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
