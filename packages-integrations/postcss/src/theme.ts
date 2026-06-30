import type { TeacssGenerator } from "@teacss/core";
import { toArray } from "@teacss/core";
import { hasIconFn, hasThemeFn, transformThemeFn, transformThemeString } from "@teacss/rule-helpers";
import type { FunctionNode } from "css-tree";
import { parse, walk } from "css-tree";
import type { Root } from "postcss";

interface Replacement {
  end: number;
  start: number;
  value: string;
}

export async function parseTheme(root: Root, generator: TeacssGenerator) {
  const tasks: Promise<void>[] = [];

  root.walkDecls((decl) => {
    if (!hasThemeFn(decl.value) && !hasIconFn(decl.value)) return;
    tasks.push(
      transformDeclarationValue(decl.value, generator).then((value) => {
        decl.value = value;
      }),
    );
  });

  await Promise.all(tasks);
}

async function transformDeclarationValue(value: string, generator: TeacssGenerator) {
  const replacements: Replacement[] = [];
  const tasks: Promise<void>[] = [];
  const ast = parse(value, {
    context: "value",
    parseCustomProperty: true,
    positions: true,
  });

  walk(ast, (node) => {
    if (node.type !== "Function" || !node.loc) return;
    tasks.push(
      resolveFunctionValue(value, generator, node).then((replacement) => {
        if (!replacement) return;
        replacements.push({
          start: node.loc!.start.offset,
          end: node.loc!.end.offset,
          value: replacement,
        });
      }),
    );
  });

  await Promise.all(tasks);

  return applyReplacements(value, replacements);
}

async function resolveFunctionValue(original: string, generator: TeacssGenerator, node: FunctionNode) {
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

      const themeStr = node.children.first.value;
      let value = transformThemeString(themeStr, generator.config.theme, !defaultValueLoc);
      if (!value && defaultValueLoc) value = original.slice(defaultValueLoc[0], defaultValueLoc[1]);
      return value;
    }
    case "icon": {
      const params = node.children
        .toArray()
        .filter((child) => child.type === "String")
        .map((child) => child.value);

      if (params.length === 0) throw new Error("icon() expects at least one argument");

      let [icon, color] = params as [string, string?];
      if (color) color = encodeURIComponent(transformThemeFn(color, generator.config.theme));

      return transformIconString(generator, icon, color);
    }
  }
}

function applyReplacements(value: string, replacements: Replacement[]) {
  return replacements.sort((a, b) => b.start - a.start).reduce((output, replacement) => `${output.slice(0, replacement.start)}${replacement.value}${output.slice(replacement.end)}`, value);
}

async function transformIconString(generator: TeacssGenerator, icon: string, color?: string) {
  const presetIcons = generator.config.presets?.flat()?.find((preset) => preset.name === "@teacss/preset-icons");

  if (!presetIcons) {
    console.warn("@teacss/preset-icons not found, icon() directive will be kept as-is");
    return;
  }

  const { scale = 1, prefix = "i-", collections: customCollections, customizations = {}, autoInstall = false, iconifyCollectionsNames, collectionsNodeResolvePath, unit } = presetIcons.options as any;
  const api = presetIcons.api as any;

  const loaderOptions = {
    addXmlNs: true,
    scale,
    customCollections,
    autoInstall,
    cwd: collectionsNodeResolvePath,
    warn: undefined,
    customizations: {
      ...customizations,
      trimCustomSvg: true,
      async iconCustomizer(collection: string, icon: string, props: Record<string, string>) {
        await customizations.iconCustomizer?.(collection, icon, props);
        if (unit) {
          if (!props.width) props.width = `${scale}${unit}`;
          if (!props.height) props.height = `${scale}${unit}`;
        }
      },
    },
  };

  const loader = (await api.createNodeLoader?.()) || (async () => undefined);

  for (const p of toArray(prefix)) {
    if (!icon.startsWith(p)) continue;
    const parsed = await api.parseIconWithLoader(icon.slice(p.length), loader, loaderOptions, iconifyCollectionsNames);
    if (parsed) return `url("data:image/svg+xml;utf8,${color ? api.encodeSvgForCss(parsed.svg).replace(/currentcolor/gi, color) : api.encodeSvgForCss(parsed.svg)}")`;
  }
}
