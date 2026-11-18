import { stylusTokenEnd } from "@teacss/config";
import type { StringifiedUtil, TeacssGenerator } from "@teacss/core";
import { compareParentAtRules, DEFAULT_LAYERS, isPseudoElementChain, LAYER_UTILITIES, notNull } from "@teacss/core";
import type { CssNode, DeclarationList, ListItem, Rule, Selector, SelectorList, WalkContext } from "css-tree";
import { clone, generate, ident, List, parse, walk } from "css-tree";
import { opensInterpolation, stringEnd } from "./css-items";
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

const INTERPOLATION_OPEN = "";
const INTERPOLATION_CLOSE = "";
const MASKED_INTERPOLATION = /([0-9a-f]*)/g;

/** Past the interpolation opened at `start`; `undefined` when it does not close. */
function interpolationEnd(text: string, start: number): number | undefined {
  let depth = 0;
  for (let index = start + 1; index < text.length; index++) {
    const character = text[index];
    if (character === "\\") index++;
    else if (character === '"' || character === "'") index = stringEnd(text, index, text.length) - 1;
    else if (character === "{") depth++;
    else if (character === "}" && --depth === 0) return index + 1;
  }
}

/** `selector` with each `#{…}`, `@{…}` and Stylus `{name}` as identifier text, which css-tree reads as part of a name. */
function maskInterpolation(selector: string): string {
  if (!selector.includes("{")) return selector;
  let masked = "";
  let copied = 0;
  for (let index = 0; index < selector.length; index++) {
    const character = selector[index];
    if (character === "\\") index++;
    else if (character === '"' || character === "'") index = stringEnd(selector, index, selector.length) - 1;
    else if (opensInterpolation(selector, index) || stylusTokenEnd(selector, index, selector.length) !== undefined) {
      const token = stylusTokenEnd(selector, index, selector.length);
      const end = token === undefined ? interpolationEnd(selector, index) : token + 1;
      if (end === undefined) return selector;
      const units = Array.from({ length: end - index }, (_, offset) =>
        selector
          .charCodeAt(index + offset)
          .toString(16)
          .padStart(4, "0"),
      );
      masked += `${selector.slice(copied, index)}${INTERPOLATION_OPEN}${units.join("")}${INTERPOLATION_CLOSE}`;
      copied = end;
      index = end - 1;
    }
  }
  return masked + selector.slice(copied);
}

function restoreInterpolation(selector: string): string {
  return selector.replace(MASKED_INTERPOLATION, (_, hex: string) => String.fromCharCode(...hex.match(/.{4}/g)!.map((unit) => Number.parseInt(unit, 16))));
}

/** A prelude that does not parse is kept as one type selector of its trimmed text. */
function parseSelectorList(text: string): SelectorList {
  try {
    return parse(maskInterpolation(text), { context: "selectorList" }) as SelectorList;
  } catch {
    const name: CssNode = { type: "TypeSelector", name: text.trim() };
    const selector: CssNode = { type: "Selector", children: new List<CssNode>().fromArray([name]) };
    return { type: "SelectorList", children: new List<CssNode>().fromArray([selector]) };
  }
}

export function parseApplyHost(prelude: string): ApplyHost {
  const list = parseSelectorList(prelude);
  return { prelude: list, selector: restoreInterpolation(generate(list)), replacementSelector: prelude };
}

/** Whether a selector of the host ends with a pseudo-element. */
export function hasPseudoElement(prelude: string): boolean {
  return selectorsOf(parseSelectorList(prelude)).some((nodes) => pseudoElementStart(nodes) < nodes.length);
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

function byIndex(utilities: readonly StringifiedUtil[]): StringifiedUtil[] {
  return [...utilities].sort((a, b) => a[0] - b[0]);
}

/**
 * The utilities by layer order, layer name and parent, each layer and parent in
 * the sheet's order; utilities of one layer with the same selector, parent and
 * top-level kind merged into the first; then each classified as inline,
 * top-level or standalone.
 */
export function prepareApplyUtilities(tokens: readonly ResolvedApplyToken[], parentOrders: ReadonlyMap<string, number>, layers: Readonly<Record<string, number>> = DEFAULT_LAYERS, sheetOrder: (utilities: readonly StringifiedUtil[]) => StringifiedUtil[] = byIndex): PreparedApplyUtility[] {
  const layerOrder = (layer: string) => (Object.hasOwn(layers, layer) ? (layers[layer] ?? 0) : 0);
  const blocks = new Map<string, { layer: string; parent: string; utilities: StringifiedUtil[] }>();
  for (const utility of tokens.flatMap(([, utilities]) => utilities ?? []).filter(notNull)) {
    const layer = utility[4]?.layer ?? LAYER_UTILITIES;
    const parent = utility[3] ?? "";
    const key = JSON.stringify([layer, parent]);
    const block = blocks.get(key);
    if (block) block.utilities.push(utility);
    else blocks.set(key, { layer, parent, utilities: [utility] });
  }
  const sorted = [...blocks.values()].sort((a, b) => {
    const nameOrder = a.layer === b.layer ? 0 : a.layer < b.layer ? -1 : 1;
    return layerOrder(a.layer) - layerOrder(b.layer) || nameOrder || compareParentAtRules(parentOrders, a.parent, b.parent);
  });
  const utilities = sorted.flatMap((block) => withoutRepeats(sheetOrder(block.utilities)));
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
    if (!rendered.selector) return "";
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
    // The host's pseudo-element ends the selector, after the conditions, as in the token form;
    // a host selector whose pseudo-element cannot precede the template's is left out.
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
        const tail = [...element.map((node) => clone(node)), ...nodes.slice(at)];
        if (!endsWithPseudoElementChain(tail)) return;
        expandedSelector.children = new List<CssNode>().fromArray([...nodes.slice(0, at), ...tail]);
      }
      expandedPrelude.children.appendData(expandedSelector);
    });
  });

  return { selector: restoreInterpolation(generate(expandedPrelude)), hasHost };
}

/**
 * A selector may end with these pseudo-elements and the pseudo-classes after
 * them: those a token may write, or the `::marker` of generated content.
 */
function endsWithPseudoElementChain(chain: readonly CssNode[]): boolean {
  const names = chain.filter(isPseudoElement).map((node) => ident.decode((node as { name: string } & CssNode).name).toLowerCase());
  return (names.length === 2 && (names[0] === "before" || names[0] === "after") && names[1] === "marker") || isPseudoElementChain(generateNodes(chain));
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

function generateNodes(nodes: readonly CssNode[]): string {
  return restoreInterpolation(generate({ type: "Selector", children: new List<CssNode>().fromArray([...nodes]) }));
}

function selectorsOf(list: SelectorList): CssNode[][] {
  return list.children.toArray().map((selector) => (selector as Selector).children.toArray());
}

export function generateSelectors(selectors: readonly CssNode[][]): string {
  return selectors.map(generateNodes).join(",");
}

function lastCompoundStart(nodes: readonly CssNode[]): number {
  let compound = nodes.length;
  while (compound > 0 && nodes[compound - 1].type !== "Combinator") compound--;
  return compound;
}

/** The selectors of a pseudo-class argument such as `:is(…)`. */
function selectorArguments(node: CssNode): CssNode[][] | undefined {
  if (node.type !== "PseudoClassSelector") return;
  const argument = node.children?.first;
  return argument?.type === "SelectorList" ? selectorsOf(argument) : undefined;
}

/** Whether a selector holds `&`, or `:scope` when `scope`, also in a pseudo-class argument. */
function namesRoot(selectors: readonly CssNode[][], scope: boolean): boolean {
  return selectors.some((nodes) =>
    nodes.some((node) => {
      if (node.type === "NestingSelector") return true;
      if (node.type !== "PseudoClassSelector") return false;
      if (node.children === null) return scope && ident.decode(node.name).toLowerCase() === "scope";
      const inner = selectorArguments(node);
      return inner !== undefined && namesRoot(inner, scope);
    }),
  );
}

/**
 * Whether `&` in a selector nested in a pseudo-element rule takes that element:
 * it is written only in the last compound, which has no pseudo-element of its
 * own, and neither joined to a name (`&div`, Sass `&-x`) nor in a pseudo-class
 * argument.
 */
function takesElement(nodes: readonly CssNode[]): boolean {
  const compound = lastCompoundStart(nodes);
  let nesting = false;
  for (const [index, node] of nodes.entries()) {
    if (node.type === "Combinator" && index === 0) return false;
    if (node.type === "NestingSelector") {
      const next = nodes[index + 1]?.type;
      if (index < compound || next === "TypeSelector" || next === "Percentage") return false;
      nesting = true;
      continue;
    }
    const inner = selectorArguments(node);
    if (inner && namesRoot(inner, false)) return false;
    if (index >= compound && isPseudoElement(node)) return false;
  }
  return nesting;
}

/**
 * The selectors of a rule nested in a pseudo-element rule, split by whether `&`
 * takes the element; `undefined` when none takes it.
 */
export function splitNestedSelectors(nested: string): { taking: CssNode[][]; others: CssNode[][] } | undefined {
  const selectors = selectorsOf(parseSelectorList(nested));
  const taking = selectors.filter(takesElement);
  return taking.length ? { taking, others: selectors.filter((nodes) => !takesElement(nodes)) } : undefined;
}

/**
 * The selectors of `parent` that end with a pseudo-element, each before it,
 * grouped by the element and its pseudo-classes; and those without one.
 */
export function pseudoElementHosts(parent: string): { groups: { bases: CssNode[][]; element: string }[]; plain: CssNode[][] } {
  const groups: { bases: CssNode[][]; element: string }[] = [];
  const plain: CssNode[][] = [];
  for (const nodes of selectorsOf(parseSelectorList(parent))) {
    const at = pseudoElementStart(nodes);
    if (at === nodes.length) {
      plain.push(nodes);
      continue;
    }
    const element = generateNodes(nodes.slice(at));
    const base = nodes.slice(0, at);
    if (!base.length || base.at(-1)!.type === "Combinator") base.push({ type: "TypeSelector", name: "*" });
    const group = groups.find((known) => known.element === element);
    if (group) group.bases.push(base);
    else groups.push({ bases: [base], element });
  }
  return { groups, plain };
}

/**
 * `bases` of a rule nested in a style rule, or directly in a CSS `@scope` when
 * `scope`, for `taking`: where `&` does not lead a selector of it, a base
 * without `&` (in `@scope`, nor `:scope`) is written as `& base`, which reads
 * the parent it is relative to.
 */
export function anchorToParent(bases: readonly CssNode[][], taking: readonly CssNode[][], scope: boolean): CssNode[][] {
  if (taking.every((nodes) => nodes[0]?.type === "NestingSelector")) return [...bases];
  return bases.map((base) => (namesRoot([base], scope) ? base : [{ type: "NestingSelector" }, { type: "Combinator", name: " " }, ...base]));
}

function replaceNesting(nodes: readonly CssNode[], replacement: readonly CssNode[]): CssNode[] {
  return nodes.flatMap((node) => (node.type === "NestingSelector" ? [...replacement] : [node]));
}

/**
 * `taking` with `&` standing for `bases`. A preprocessor joins `&` as text, one
 * selector per base; in CSS `&` is `:is(bases)`, written as the base itself
 * where that reads the same: one compound that `&` does not follow a name in.
 */
export function substituteNesting(taking: readonly CssNode[][], bases: readonly CssNode[][], textual: boolean): CssNode[][] {
  if (textual) return bases.flatMap((base) => taking.map((nodes) => replaceNesting(nodes, base)));
  const [base] = bases;
  const nestingStartsCompounds = taking.every((nodes) => nodes.every((node, index) => node.type !== "NestingSelector" || index === 0 || nodes[index - 1].type === "Combinator"));
  if (bases.length === 1 && !base.some((node) => node.type === "Combinator") && (base[0]?.type !== "TypeSelector" || nestingStartsCompounds)) return taking.map((nodes) => replaceNesting(nodes, base));
  const selectors = bases.map((nodes): CssNode => ({ type: "Selector", children: new List<CssNode>().fromArray(nodes) }));
  const list: CssNode = { type: "SelectorList", children: new List<CssNode>().fromArray(selectors) };
  const is: CssNode = { type: "PseudoClassSelector", name: "is", children: new List<CssNode>().fromArray([list]) };
  return taking.map((nodes) => replaceNesting(nodes, [is]));
}

/** Each selector followed by `element`. */
export function withElement(selectors: readonly CssNode[][], element: string): string {
  return selectors.map((nodes) => generateNodes(nodes) + element).join(",");
}
