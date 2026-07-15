import { LAYER_UTILITIES, parseClassToken, toEscapedSelector } from "@teacss/core";

function declarations(body) {
  const result = [];
  let start = 0;
  let depth = 0;
  let quote;

  for (let index = 0; index <= body.length; index++) {
    const char = body[index] ?? ";";
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === "/" && body[index + 1] === "*") {
      const end = body.indexOf("*/", index + 2);
      if (end === -1) return [];
      index = end + 1;
      continue;
    }
    if (char === '"' || char === "'") quote = char;
    else if (char === "(" || char === "[") depth++;
    else if (char === ")" || char === "]") depth = Math.max(0, depth - 1);
    else if (char === ";" && depth === 0) {
      const declaration = withoutCssComments(body.slice(start, index)).trim();
      const colon = declaration.indexOf(":");
      if (colon > 0) result.push({ property: declaration.slice(0, colon).trim(), value: declaration.slice(colon + 1).trim() });
      start = index + 1;
    }
  }
  return result;
}

function withoutCssComments(value) {
  let result = "";
  let quote;
  for (let index = 0; index < value.length; index++) {
    const char = value[index];
    if (quote) {
      result += char;
      if (char === "\\" && index + 1 < value.length) result += value[++index];
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      result += char;
      continue;
    }
    if (char === "/" && value[index + 1] === "*") {
      const end = value.indexOf("*/", index + 2);
      if (end === -1) return result;
      result += " ";
      index = end + 1;
      continue;
    }
    result += char;
  }
  return result;
}

function hasTerminalImportant(value) {
  return /!\s*important\s*$/i.test(withoutCssComments(value));
}

/**
 * Prove that generation used only an exact static rule owned by the standard
 * preset. Dynamic rules can read public theme/config, and shortcuts can expand
 * through either dynamic rules or inline declarations, so neither is eligible
 * without explicit config-invariant metadata.
 */
export function isStandardStaticRuleOutput(data, standardStaticRules) {
  if (!data.length) return false;

  return data.every((item) => {
    const context = item[5];
    const matchedRules = context?.rules;
    return context != null && (context.shortcuts?.length ?? 0) === 0 && matchedRules?.length === 1 && typeof matchedRules[0][0] === "string" && standardStaticRules.has(matchedRules[0]);
  });
}

/** Prove that every class-targeting declaration is later than `all`, resettable by it, and free of embedded importance. */
export function isFullySupersededByAll(cls, data, allResetRuleIndex) {
  const selector = toEscapedSelector(cls);
  const styleRules = data.filter((item) => item[1] === selector);
  if (!styleRules.length) return false;

  for (const item of styleRules) {
    const declarationsForRule = declarations(item[2]);
    if (item[0] <= allResetRuleIndex || item[3] != null || (item[4]?.layer ?? LAYER_UTILITIES) !== LAYER_UTILITIES || !declarationsForRule.length) return false;
    if (declarationsForRule.some(({ property, value }) => property.startsWith("--") || property === "direction" || property === "unicode-bidi" || hasTerminalImportant(value))) return false;
  }

  // Even reset-independent resources can be consumed by later tokens. Dropping
  // their producer would change the generated stylesheet, so any attachment is
  // a hard boundary rather than an exception to the declaration proof.
  return data.every((item) => item[1] === selector);
}

/**
 * Keep only exact generated tokens. Prefixes may share an identical value list,
 * but no finite observation is promoted into an open-ended value kind.
 */
export function buildAllResetLookup(records) {
  const tokenSafety = new Map();
  const publishedTokens = new Set();
  const retainedTokens = new Set();

  for (const { cls, publish, retain, safe } of records) {
    const parsed = parseClassToken(cls);
    const prefix = parsed.property ?? parsed.body;
    if (prefix === "all") continue;

    const tokenResults = tokenSafety.get(parsed.body) ?? new Set();
    tokenResults.add(safe);
    tokenSafety.set(parsed.body, tokenResults);
    if (publish) publishedTokens.add(parsed.body);
    if (retain) retainedTokens.add(parsed.body);
  }

  const safeTokens = new Set();
  const valuesByPrefix = new Map();
  for (const body of publishedTokens) {
    const results = tokenSafety.get(body);
    if (results?.size !== 1 || !results.has(true)) continue;
    safeTokens.add(body);
    const parsed = parseClassToken(body);
    const prefix = parsed.property ?? parsed.body;
    if (parsed.value == null || parsed.value.includes("\n")) continue;
    const values = valuesByPrefix.get(prefix) ?? new Set();
    values.add(parsed.value);
    valuesByPrefix.set(prefix, values);
  }

  const prefixesByValues = new Map();
  for (const [prefix, valueSet] of valuesByPrefix) {
    const values = [...valueSet].sort();
    const key = JSON.stringify(values);
    const group = prefixesByValues.get(key) ?? { prefixes: [], values };
    group.prefixes.push(prefix);
    prefixesByValues.set(key, group);
  }

  const valueFrequencies = new Map();
  for (const group of prefixesByValues.values()) {
    group.prefixes.sort();
    for (const value of group.values) valueFrequencies.set(value, (valueFrequencies.get(value) ?? 0) + 1);
  }
  const valueDictionary = [...valueFrequencies].sort(([leftValue, leftFrequency], [rightValue, rightFrequency]) => rightFrequency - leftFrequency || leftValue.localeCompare(rightValue)).map(([value]) => value);
  const valueIds = new Map(valueDictionary.map((value, index) => [value, index]));
  const valueGroups = [...prefixesByValues.values()].map(({ prefixes, values }) => ({ prefixes, valueIds: values.map((value) => valueIds.get(value)).sort((left, right) => left - right) })).sort((left, right) => left.prefixes[0].localeCompare(right.prefixes[0]));

  const exactTokens = [];
  for (const body of safeTokens) {
    const parsed = parseClassToken(body);
    if (parsed.value == null || parsed.value.includes("\n")) exactTokens.push(body);
  }

  const uniqueExactTokens = [...new Set(exactTokens)].sort();
  return {
    acceptedTokenCount: safeTokens.size,
    exactTokens: uniqueExactTokens,
    missingRetainedTokens: [...retainedTokens].filter((body) => !safeTokens.has(body)).sort(),
    valueDictionary,
    valueGroups,
  };
}

export function renderAllResetLookup({ acceptedTokenCount, exactTokens, valueDictionary, valueGroups }) {
  const renderedExactTokens = exactTokens.map((token) => JSON.stringify(token)).join(", ");
  const encodedGroups = valueGroups.map(({ valueIds }) => `.${valueIds.map((valueId) => valueId.toString(36)).join(".")}.`).join("\n");
  const encodedPrefixes = valueGroups.map(({ prefixes }, groupId) => `${prefixes.join(" ")}\t${groupId.toString(36)}`).join("\n");
  const prefixCount = valueGroups.reduce((count, { prefixes }) => count + prefixes.length, 0);
  return `// Generated by scripts/gen-vocab.mjs. Do not edit.\n// All ${acceptedTokenCount} accepted tokens are exact preset-standard static-rule proofs across ${prefixCount} prefixes.\n// Values and shared prefix groups are dictionary-encoded without approximate membership or open-ended value kinds.\nconst allResettableExactTokens = new Set<string>([${renderedExactTokens}]);\n// biome-ignore format: generated packed lookup\nconst allResettableValueIds = new Map(${renderStringLiteral(valueDictionary.join("\n"))}.split("\\n").map((value, index) => [value, index]));\n// biome-ignore format: generated packed lookup\nconst allResettableValueGroups = ${renderStringLiteral(encodedGroups)}.split("\\n");\nconst allResettablePrefixGroups = new Map<string, string>();\n\n// biome-ignore format: generated packed lookup\nfor (const row of ${renderStringLiteral(encodedPrefixes)}.split("\\n")) {\n  const separator = row.lastIndexOf("\\t");\n  const group = allResettableValueGroups[Number.parseInt(row.slice(separator + 1), 36)];\n  for (const prefix of row.slice(0, separator).split(" ")) allResettablePrefixGroups.set(prefix, group);\n}\n\nexport function isAllResettableDeclarationToken(prefix: string, value: string | undefined, body: string): boolean {\n  if (allResettableExactTokens.has(body)) return true;\n  const group = allResettablePrefixGroups.get(prefix);\n  const valueId = value == null ? undefined : allResettableValueIds.get(value);\n  return group != null && valueId != null && group.includes(\`.\${valueId.toString(36)}.\`);\n}\n`;
}

function renderStringLiteral(value) {
  const doubleQuoted = JSON.stringify(value);
  let singleQuoted = "'";
  for (const character of value) {
    if (character === "\\") singleQuoted += "\\\\";
    else if (character === "'") singleQuoted += "\\'";
    else if (character === "\n") singleQuoted += "\\n";
    else if (character === "\r") singleQuoted += "\\r";
    else if (character === "\t") singleQuoted += "\\t";
    else if (character === "\b") singleQuoted += "\\b";
    else if (character === "\f") singleQuoted += "\\f";
    else if (character.charCodeAt(0) < 0x20 || character === "\u2028" || character === "\u2029") singleQuoted += `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`;
    else singleQuoted += character;
  }
  singleQuoted += "'";
  return singleQuoted.length < doubleQuoted.length ? singleQuoted : doubleQuoted;
}
