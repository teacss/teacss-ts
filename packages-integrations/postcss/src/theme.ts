import type { TeacssGenerator } from "@teacss/core";
import { resolveCssFunction } from "@teacss/directives/core";
import { hasIconFn, hasThemeFn } from "@teacss/rule-helpers";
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

  walk(ast, function (node) {
    if (node.type !== "Function" || (node.name !== "theme" && node.name !== "icon") || !node.loc) return;
    tasks.push(
      resolveCssFunction(generator, node, (start, end) => value.slice(start, end)).then((replacement) => {
        if (replacement === undefined) return;
        replacements.push({
          start: node.loc!.start.offset,
          end: node.loc!.end.offset,
          value: replacement,
        });
      }),
    );
    return this.skip;
  });

  await Promise.all(tasks);

  return applyReplacements(value, replacements);
}

function applyReplacements(value: string, replacements: Replacement[]) {
  let output = value;
  for (const replacement of replacements.sort((a, b) => b.start - a.start)) {
    output = `${output.slice(0, replacement.start)}${replacement.value}${output.slice(replacement.end)}`;
  }
  return output;
}
