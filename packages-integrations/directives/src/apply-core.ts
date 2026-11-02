import type { StringifiedUtil, TeacssGenerator } from "@teacss/core";
import { compareParentAtRules, DEFAULT_LAYERS, LAYER_UTILITIES, notNull } from "@teacss/core";
import type { CssNode, DeclarationList, ListItem, Rule, Selector, SelectorList, WalkContext } from "css-tree";
import { clone, generate, ident, List, parse, walk } from "css-tree";
import { globalizeModuleContext, isRootContextGuard } from "./css-modules";

type Writeable<T> = { -readonly [P in keyof T]: T[P] };
interface MergedApplyUtility {
  readonly topLevel: boolean;
  readonly value: Writeable<StringifiedUtil>;
}
type ApplyGroupIndex = Map<string | undefined, Map<string | undefined, Map<boolean, MergedApplyUtility>>>;
const APPLY_GROUP_INDEX_THRESHOLD = 64;

export type ResolvedApplyToken = readonly [name: string, utilities: Awaited<ReturnType<TeacssGenerator["parseToken"]>>];
export type PreparedApplyUtility =
  | { readonly kind: "inline"; readonly body: string }
  | { readonly kind: "top-level"; readonly body: string }
  | {
      readonly kind: "standalone";
      readonly selector: string | undefined;
      readonly body: string;
      readonly parent: string | undefined;
      readonly noMerge: boolean;
    };
export type StandaloneApplyUtility = Extract<PreparedApplyUtility, { kind: "standalone" }>;

export interface ApplyHost {
  readonly prelude: SelectorList;
  readonly selector: string;
  readonly replacementSelector: string;
}

function isTopLevelAtRuleBody(body: string): boolean {
  try {
    const declarations = parse(body, { context: "declarationList" }) as DeclarationList;
    for (const child of declarations.children) {
      if (child.type === "Atrule") return true;
    }
  } catch {
    // Keep malformed raw declarations on the existing inline path.
  }
  return false;
}

export async function resolveApplyTokens(classNames: readonly string[], generator: TeacssGenerator): Promise<ResolvedApplyToken[]> {
  return await Promise.all(classNames.map(async (name) => [name, await generator.parseToken(name, "-")] as const));
}

export function missingApplyTokens(tokens: readonly ResolvedApplyToken[]): string[] {
  return tokens.filter(([, utilities]) => utilities == null).map(([name]) => name);
}

export function formatMissingApplyTokens(missing: readonly string[]): string {
  return `[@teacss] @apply: no rule matched ${missing.map((name) => `"${name}"`).join(", ")}`;
}

function resolveScopePlaceholders(selector: string): string {
  let comment = false;
  let cursor = 0;
  let quote: string | undefined;
  let resolved = "";

  for (let index = 0; index < selector.length; index++) {
    const char = selector[index];
    if (comment) {
      if (char === "*" && selector[index + 1] === "/") {
        comment = false;
        index++;
      }
      continue;
    }
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === "/" && selector[index + 1] === "*") {
      comment = true;
      index++;
      continue;
    }
    if (char === "\\") {
      index++;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (!/\s/.test(char) || selector[index + 1] !== "$" || selector[index + 2] !== "$" || !/\s/.test(selector[index + 3] ?? "")) continue;

    let end = index + 4;
    while (end < selector.length && /\s/.test(selector[end])) end++;
    resolved += `${selector.slice(cursor, index)} `;
    cursor = end;
    index = end - 1;
  }

  return cursor ? resolved + selector.slice(cursor) : selector;
}

function splitParentChain(parent: string): string[] {
  const parents: string[] = [];
  let brackets = 0;
  let comment = false;
  let parentheses = 0;
  let quote: string | undefined;
  let start = 0;

  for (let index = 0; index < parent.length; index++) {
    const char = parent[index];
    if (comment) {
      if (char === "*" && parent[index + 1] === "/") {
        comment = false;
        index++;
      }
    } else if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
    } else if (char === "/" && parent[index + 1] === "*") {
      comment = true;
      index++;
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === "(") {
      parentheses++;
    } else if (char === ")") {
      if (parentheses > 0) parentheses--;
    } else if (char === "[") {
      brackets++;
    } else if (char === "]") {
      if (brackets > 0) brackets--;
    } else if (brackets === 0 && parentheses === 0 && parent.startsWith(" $$ ", index)) {
      parents.push(parent.slice(start, index));
      index += 3;
      start = index + 1;
    }
  }

  parents.push(parent.slice(start));
  return parents;
}

/**
 * Utilities that write the same rule (a repeated token, shortcuts sharing a
 * component, the `@property` of two utilities) once, at the last one's place,
 * as the sheet keeps the last of identical rules.
 */
function withoutRepeats(utilities: readonly StringifiedUtil[]): StringifiedUtil[] {
  const seen = new Set<string>();
  const kept: StringifiedUtil[] = [];
  for (let index = utilities.length - 1; index >= 0; index--) {
    const [, selector, body, parent, meta] = utilities[index];
    const key = JSON.stringify([meta?.layer ?? LAYER_UTILITIES, selector, parent, body, Boolean(meta?.noMerge)]);
    if (seen.has(key)) continue;
    seen.add(key);
    kept.push(utilities[index]);
  }
  return kept.reverse();
}

export function prepareApplyUtilities(tokens: readonly ResolvedApplyToken[], parentOrders: ReadonlyMap<string, number>, layers: Readonly<Record<string, number>> = DEFAULT_LAYERS): PreparedApplyUtility[] {
  const layerOrder = (layer: string) => (Object.hasOwn(layers, layer) ? (layers[layer] ?? 0) : 0);
  const sorted = tokens
    .flatMap(([, utilities]) => utilities ?? [])
    .filter(notNull)
    .sort((a, b) => {
      const aLayer = a[4]?.layer ?? LAYER_UTILITIES;
      const bLayer = b[4]?.layer ?? LAYER_UTILITIES;
      const nameOrder = aLayer === bLayer ? 0 : aLayer < bLayer ? -1 : 1;
      return layerOrder(aLayer) - layerOrder(bLayer) || nameOrder || compareParentAtRules(parentOrders, a[3] ?? "", b[3] ?? "") || a[0] - b[0];
    });
  const utilities = withoutRepeats(sorted);
  if (!utilities.length) return [];

  const applied = tokens.map(([name]) => name);
  const merged: MergedApplyUtility[] = [];
  let layerGroups: MergedApplyUtility[] = [];
  let currentLayer: string | undefined;
  let groupIndex: ApplyGroupIndex | undefined;
  for (const utility of utilities) {
    const layer = utility[4]?.layer ?? LAYER_UTILITIES;
    if (layer !== currentLayer) {
      // Merging a later utility back into an earlier shortcut block would move
      // it ahead of conditioned shortcut declarations and change the cascade.
      currentLayer = layer;
      layerGroups = [];
      groupIndex = undefined;
    }
    if (!groupIndex && layerGroups.length === APPLY_GROUP_INDEX_THRESHOLD) {
      // A few repeated groups are cheaper to scan. Index only after the
      // number of distinct selector/parent pairs makes scanning expensive.
      groupIndex = new Map();
      for (const group of layerGroups) addApplyGroup(groupIndex, group);
    }

    const rawSelector = utility[1];
    const selector = rawSelector?.includes(".\\-") ? (meetAppliedClasses(rawSelector, applied) ?? rawSelector) : rawSelector;
    const parent = utility[3];
    const topLevel = selector === undefined && parent === undefined && isTopLevelAtRuleBody(utility[2]);
    const target = groupIndex ? groupIndex.get(parent)?.get(selector)?.get(topLevel) : layerGroups.find((candidate) => candidate.value[1] === selector && candidate.value[3] === parent && candidate.topLevel === topLevel);
    if (target) {
      target.value[2] += utility[2];
      continue;
    }

    const value: Writeable<StringifiedUtil> = [...utility];
    value[1] = selector;
    const prepared: MergedApplyUtility = { topLevel, value };
    merged.push(prepared);
    layerGroups.push(prepared);

    if (groupIndex) addApplyGroup(groupIndex, prepared);
  }

  return merged.map(({ topLevel, value: [, rawSelector, body, parent, meta] }): PreparedApplyUtility => {
    const selector = rawSelector ? resolveScopePlaceholders(rawSelector) : rawSelector;
    const noMerge = Boolean(selector && meta?.noMerge);
    if (topLevel) return { kind: "top-level", body };
    if (parent || (selector && selector !== ".\\-") || noMerge) {
      return { kind: "standalone", selector, body, parent, noMerge };
    }
    return { kind: "inline", body };
  });
}

const isHostClass = (node: CssNode) => node.type === "ClassSelector" && ident.decode(node.name) === "-";

/**
 * A class in the host placeholder's compound that names an applied token is a
 * requirement the host meets: `menu--horizontal` is `.menu.\-`, and applied
 * with `menu` the host is the menu. The class becomes `:is(.\-)` after the
 * placeholder, which keeps its specificity. `undefined` when the template has
 * no such class.
 */
function meetAppliedClasses(template: string, applied: readonly string[]): string | undefined {
  const list = parse(template, { context: "selectorList" }) as SelectorList;
  return meetInList(list, applied) ? generate(list) : undefined;
}

function meetInList(list: SelectorList, applied: readonly string[]): boolean {
  let changed = false;
  list.children.forEach((selector) => {
    if (selector.type === "Selector") changed = meetInSelector(selector, applied) || changed;
  });
  return changed;
}

function meetInSelector(selector: Selector, applied: readonly string[]): boolean {
  const namesToken = (node: CssNode) => node.type === "ClassSelector" && !isHostClass(node) && applied.includes(ident.decode(node.name));
  const nodes = selector.children.toArray();
  const output: CssNode[] = [];
  let changed = false;
  for (let start = 0; start < nodes.length; ) {
    let end = nodes.findIndex((node, index) => index >= start && node.type === "Combinator");
    end = end === -1 ? nodes.length : end + 1;
    const compound = nodes.slice(start, end);
    start = end;
    const met = compound.filter(namesToken).length;
    if (!met || !compound.some(isHostClass)) {
      for (const node of compound) {
        if (node.type === "PseudoClassSelector" && node.children && !isRootContextGuard(node)) {
          node.children.forEach((child) => {
            if (child.type === "SelectorList") changed = meetInList(child, applied) || changed;
          });
        }
        output.push(node);
      }
      continue;
    }
    changed = true;
    for (const node of compound) {
      if (namesToken(node)) continue;
      output.push(node);
      if (isHostClass(node)) {
        for (let index = 0; index < met; index++) output.push((parse(":is(.\\-)", { context: "selector" }) as Selector).children.first!);
      }
    }
  }
  if (changed) selector.children = new List<CssNode>().fromArray(output);
  return changed;
}

function addApplyGroup(index: ApplyGroupIndex, group: MergedApplyUtility): void {
  const parent = group.value[3];
  let selectors = index.get(parent);
  if (!selectors) {
    selectors = new Map();
    index.set(parent, selectors);
  }
  const selector = group.value[1];
  let classifications = selectors.get(selector);
  if (!classifications) {
    classifications = new Map();
    selectors.set(selector, classifications);
  }
  classifications.set(group.topLevel, group);
}

export function renderStandaloneApplyUtility(host: ApplyHost, utility: StandaloneApplyUtility, filename?: string): string {
  let newSelector = host.selector;
  let fixedSelector = false;

  if (utility.selector && utility.selector !== ".\\-") {
    const rendered = renderScopedSelector(host.prelude, utility.selector);
    newSelector = rendered.selector;
    fixedSelector = !rendered.hasHost;
  }

  // Dependencies without a host placeholder address the surrounding document.
  // Globalize them before wrapping parents, which may themselves be local hosts.
  let css = globalizeModuleContext(`${newSelector}{${utility.body}}`, filename, fixedSelector);

  if (utility.parent) {
    const parents = splitParentChain(utility.parent);
    if (parents.length > 1) {
      css = `${parents.join("{")}{${css}${"}".repeat(parents.length)}`;
    } else if (utility.parent === ".\\-") {
      css = `${host.replacementSelector}{${css}}`;
    } else {
      css = `${utility.parent}{${css}}`;
    }
  }

  return globalizeModuleContext(css, filename, false);
}

function renderScopedSelector(hostPrelude: SelectorList, selector: string): { selector: string; hasHost: boolean } {
  const rule = parse(`${selector}{}`, { context: "rule" }) as Rule;
  const templatePrelude = rule.prelude as SelectorList;
  let hasHost = false;
  walk(templatePrelude, {
    enter(this: WalkContext, node: CssNode) {
      if (isRootContextGuard(node)) return this.skip;
      if (node.type === "ClassSelector" && ident.decode(node.name) === "-") hasHost = true;
    },
  });
  if (!hasHost) return { selector: generate(templatePrelude), hasHost };

  const expandedPrelude = clone(templatePrelude) as SelectorList;
  expandedPrelude.children.clear();

  hostPrelude.children.forEach((hostSelector) => {
    // The host's pseudo-element ends the selector, after the conditions, as in the token form.
    const hostNodes = (hostSelector as Selector).children.toArray();
    const elementStart = pseudoElementStart(hostNodes);
    const element = hostNodes.slice(elementStart);
    templatePrelude.children.forEach((templateSelector) => {
      const expandedSelector = clone(templateSelector) as Selector;
      walk(expandedSelector, {
        enter(this: WalkContext, node: CssNode, item: ListItem<CssNode>, list: List<CssNode>) {
          if (isRootContextGuard(node)) return this.skip;
          if (node.type === "ClassSelector" && ident.decode(node.name) === "-") list.replace(item, new List<CssNode>().fromArray(hostNodes.slice(0, elementStart).map((hostNode) => clone(hostNode))));
        },
      });
      if (element.length) {
        const nodes = expandedSelector.children.toArray();
        const at = pseudoElementStart(nodes);
        expandedSelector.children = new List<CssNode>().fromArray([...nodes.slice(0, at), ...element.map((node) => clone(node)), ...nodes.slice(at)]);
      }
      expandedPrelude.children.appendData(expandedSelector);
    });
  });

  return { selector: generate(expandedPrelude), hasHost };
}

const LEGACY_PSEUDO_ELEMENTS = new Set(["before", "after", "first-line", "first-letter"]);

/** A pseudo-element, in `::` or the legacy single-colon spelling. */
function isPseudoElement(node: CssNode): boolean {
  return node.type === "PseudoElementSelector" || (node.type === "PseudoClassSelector" && node.children === null && LEGACY_PSEUDO_ELEMENTS.has(ident.decode(node.name).toLowerCase()));
}

/** Where the pseudo-element that ends the last compound starts; the length when there is none. */
function pseudoElementStart(nodes: readonly CssNode[]): number {
  let compound = nodes.length;
  while (compound > 0 && nodes[compound - 1].type !== "Combinator") compound--;
  const offset = nodes.slice(compound).findIndex(isPseudoElement);
  return offset === -1 ? nodes.length : compound + offset;
}
