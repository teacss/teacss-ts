import type { TeacssGenerator } from "@teacss/core";
import { collapseVariantGroup, notNull, parseVariantGroup } from "@teacss/core";

export async function sortRules(rules: string, generator: TeacssGenerator) {
  const unknown: string[] = [];

  // enable details for variant handlers
  if (!generator.config.details) generator.config.details = true;

  // const hasAttributify = !!generator.config.presets.find(i => i.name === '@teacss/preset-attributify')
  // const hasVariantGroup = !!generator.config.transformers?.find(i => i.name === '@teacss/transformer-variant-group')

  const expandedResult = parseVariantGroup(rules); // todo read seperators from config
  rules = expandedResult.expanded;

  const result: Array<[number, string] | undefined> = [];
  const arr = rules.split(/\s+/g);
  for (const i of arr) {
    if (!i) continue;
    const token = await generator.parseToken(i);
    if (token == null) {
      unknown.push(i);
      result.push(undefined);
      continue;
    }
    const variantRank = (token[0][5]?.variantHandlers?.length || 0) * 100_000;
    const order = token[0][0] + variantRank;
    result.push([order, i]);
  }

  let sorted = result
    .filter(notNull)
    .sort((a, b) => {
      let result = a[0] - b[0];
      if (result === 0) result = a[1].localeCompare(b[1]);
      return result;
    })
    .map((i) => i[1])
    .join(" ");

  if (expandedResult?.prefixes.length) sorted = collapseVariantGroup(sorted, expandedResult.prefixes);

  return [...unknown, sorted].join(" ").trim();
}
