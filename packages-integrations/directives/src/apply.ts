import { expandClassGroups, expandVariantGroup, splitClassTokens } from "@teacss/core";
import { transformThemeFn } from "@teacss/rule-helpers";
import type { CssNode } from "css-tree";
import { type ApplyHost, anchorToParent, formatMissingApplyTokens, generateSelectors, missingApplyTokens, parseApplyHost, prepareApplyUtilities, pseudoElementHosts, renderStandaloneApplyUtility, resolveApplyTokens, splitNestedSelectors, substituteNesting, withElement } from "./apply-core";
import { type CssItem, CssSyntaxError, parseItems, type RuleItem, type Span, syntaxProblem } from "./css-items";
import { themeColorVariable } from "./function-core";
import type { Nesting, TransformerDirectivesContext } from "./types";

/** The block an `@apply` is written in: a style rule's, or that of an at-rule with a `host`. */
export type ApplyTarget =
  | {
      readonly kind: "rule";
      readonly rule: RuleItem;
      /** The rule's prelude once its `theme()` calls are resolved. */
      readonly selector: string;
      /** Set when the rule's `&` takes a pseudo-element: its standalone CSS follows that rule. */
      readonly enclosing?: Enclosing;
    }
  | {
      readonly kind: "nested";
      readonly block: Span;
      /** The enclosing rule (`&`) for an at-rule nested in a style rule, the scoping root (`:scope`) in `@scope`. */
      readonly host: string;
      /** Set when `&` cannot take a condition in place: its standalone CSS follows this rule. */
      readonly enclosing?: Enclosing;
    };

/** An applied utility's CSS outside the block's declarations: in place, or after the enclosing rule under its `moved` host. */
export interface StandaloneRule {
  readonly css: string;
  readonly moved?: number;
}

/**
 * The rules written after an enclosing rule so far, and the at-rule heads still
 * open in them, outermost first: rules placed in the same at-rule share one
 * copy of its head.
 */
interface MovedRules {
  readonly end: number;
  css: string;
  open: Condition[];
}

/**
 * An at-rule between an enclosing rule and an `@apply`, linked to the one
 * around it, so nested at-rules share the chain rather than copy it per level.
 * The rule itself is the root, at depth 0.
 */
class Condition {
  private constructor(
    readonly moved: MovedRules,
    private readonly head: string,
    private readonly outer: Condition | undefined,
    private readonly depth: number,
  ) {}

  static root(end: number): Condition {
    return new Condition({ end, css: "", open: [] }, "", undefined, 0);
  }

  within(head: string): Condition {
    return new Condition(this.moved, head, this, this.depth + 1);
  }

  /** `css` after the enclosing rule, inside this at-rule and the ones around it: the heads open on this chain stay open, the others are closed. */
  place(css: string): void {
    const { moved } = this;
    const opening: Condition[] = [];
    let node: Condition = this;
    while (node.depth > 0 && moved.open[node.depth - 1] !== node) {
      opening.push(node);
      node = node.outer!;
    }
    moved.css += "}".repeat(moved.open.length - node.depth);
    moved.open.length = node.depth;
    for (const condition of opening.reverse()) {
      moved.css += `${condition.head}{`;
      moved.open.push(condition);
    }
    moved.css += css;
  }
}

/**
 * A host selector the standalone CSS is moved under, in `condition`. Below the
 * enclosing rule it is the nested rule's selectors that take the element,
 * followed by it; the next nested rule is written in `nested`, `&` standing for
 * them, which keeps the output linear in the nesting.
 */
interface MovedHost {
  readonly condition: Condition;
  readonly selector: string;
  /** `undefined` for the enclosing rule itself. */
  readonly nested?: string;
  readonly element: string;
}

/**
 * Where a block's standalone CSS goes when its `&` takes a pseudo-element:
 * after the rule that writes the element, under each of `hosts`, and in place
 * under `inPlace`, the selector a rule nested here keeps its own CSS under.
 * `plain` when a selector of the enclosing rule has no pseudo-element.
 */
export class Enclosing {
  private constructor(
    readonly hosts: readonly MovedHost[],
    private readonly inPlace: string | undefined,
    private readonly plain: boolean,
    private readonly nesting: Nesting,
  ) {}

  static root(selector: string, end: number, nesting: Nesting): Enclosing {
    return new Enclosing([{ condition: Condition.root(end), selector, element: "" }], undefined, false, nesting);
  }

  within(head: string): Enclosing {
    const hosts = this.hosts.map((host) => ({ ...host, condition: host.condition.within(head) }));
    return new Enclosing(hosts, this.inPlace === undefined ? undefined : "&", this.plain, this.nesting);
  }

  /**
   * A rule nested here with `prelude`, when `&` in a selector of it takes the
   * pseudo-element. `textual` for a preprocessor, which joins `&` as text over
   * the whole enclosing list, so its selectors without a pseudo-element move too.
   */
  nested(prelude: string, textual: boolean): Enclosing | undefined {
    const split = splitNestedSelectors(prelude);
    if (!split) return;
    const { taking, others } = split;
    let hosts: MovedHost[];
    let plain = this.plain;
    if (this.hosts.every((host) => host.nested === undefined)) {
      const root = this.hosts[0];
      const { groups, plain: plainBases } = pseudoElementHosts(root.selector);
      plain = !textual && plainBases.length > 0;
      if (textual && plainBases.length) groups.push({ bases: plainBases, element: "" });
      hosts = groups.map(({ bases, element }) => {
        const resolved = substituteNesting(taking, this.anchored(bases, taking), textual);
        return { condition: root.condition, selector: withElement(resolved, element), nested: generateSelectors(resolved), element };
      });
    } else {
      const nested = generateSelectors(taking);
      hosts = this.hosts.map((host) => ({ condition: host.condition.within(host.nested ?? ""), selector: withElement(taking, host.element), nested, element: host.element }));
    }
    const inPlace = plain ? prelude.trim() : others.length ? generateSelectors(others) : undefined;
    return new Enclosing(hosts, inPlace, plain, this.nesting);
  }

  private anchored(bases: CssNode[][], taking: CssNode[][]): CssNode[][] {
    if (this.nesting === "style-rule") return anchorToParent(bases, taking, false);
    if (this.nesting === "scope") return anchorToParent(bases, taking, true);
    return bases;
  }

  /** The host selectors of a block's standalone CSS, by the moved host each one goes to. */
  standaloneHosts(): [moved: number | undefined, selector: string][] {
    const hosts = this.hosts.map((host, index): [number, string] => [index, host.selector]);
    return this.inPlace === undefined ? hosts : [...hosts, [undefined, this.inPlace]];
  }
}

function targetBlock(target: ApplyTarget): Span {
  return target.kind === "rule" ? target.rule.block : target.block;
}

function standaloneHosts(target: ApplyTarget): [moved: number | undefined, selector: string][] {
  if (target.enclosing) return target.enclosing.standaloneHosts();
  return [[undefined, target.kind === "rule" ? target.selector : target.host]];
}

export function applyNoHostError(body: string, filename?: string): Error {
  return new Error(`[@teacss] @apply: "${body}" is outside a style rule or @scope${filename ? ` in ${filename}` : ""}`);
}

function applyEmptyError(filename?: string): Error {
  return new Error(`[@teacss] @apply: no token to apply${filename ? ` in ${filename}` : ""}`);
}

function applyInKeyframesError(body: string, filename?: string): Error {
  return new Error(`[@teacss] @apply: "${body}" needs a selector or condition, which a @keyframes block cannot hold${filename ? ` in ${filename}` : ""}`);
}

/**
 * Every directive in the block. A style rule is removed when nothing of it is
 * left. The block's standalone CSS comes back for `placeStandalone`, once the
 * walk is done with its at-rules.
 */
export async function handleApply(ctx: TransformerDirectivesContext, target: ApplyTarget, walkNestedRule: (item: RuleItem) => Promise<void>): Promise<StandaloneRule[]> {
  const consumedRanges: Span[] = [];
  const standalone: StandaloneRule[] = [];
  let hasInlineUtility = false;
  const [blockStart, blockEnd] = targetBlock(target);

  for (const child of parseItems(ctx.source, blockStart, blockEnd, ctx.preprocessor)) {
    if (child.kind === "rule") {
      await walkNestedRule(child);
      continue;
    }
    const result = await parseApply(ctx, target, child);
    if (!result) continue;
    consumedRanges.push(result.consumedRange);
    standalone.push(...result.standalone);
    hasInlineUtility ||= result.hasInlineUtility;
  }

  if (target.kind === "rule" && !hasInlineUtility && consumedRanges.length > 0) {
    let cursor = blockStart;
    const emptied = consumedRanges.every(([start, end]) => {
      const blank = !ctx.source.slice(cursor, start).trim();
      cursor = end;
      return blank;
    });
    if (emptied && !ctx.source.slice(cursor, blockEnd).trim()) ctx.code.remove(target.rule.start, target.rule.end);
  }
  return standalone;
}

/**
 * A block's standalone CSS. A style rule's follows it, after the rules moved
 * out of its nested at-rules and rules when it is an enclosing rule, as a rule
 * without a pseudo-element keeps those in place. A nested at-rule's stays at
 * its block end. A block with an enclosing rule places it after that rule,
 * after the rules moved out of the block.
 */
export function placeStandalone({ code }: TransformerDirectivesContext, target: ApplyTarget, enclosing: Enclosing | undefined, standalone: readonly StandaloneRule[]) {
  const inPlace = target.kind === "rule" ? target.rule.end : target.block[1];
  if (target.kind === "rule" && !target.enclosing && enclosing) {
    const { moved } = enclosing.hosts[0].condition;
    if (moved.css) {
      code.appendLeft(moved.end, moved.css + "}".repeat(moved.open.length));
      moved.css = "";
      moved.open = [];
    }
  }
  for (const rule of standalone) {
    if (rule.moved !== undefined && target.enclosing) target.enclosing.hosts[rule.moved].condition.place(rule.css);
    else code.appendLeft(inPlace, rule.css);
  }
}

interface ParsedApply {
  consumedRange: Span;
  hasInlineUtility: boolean;
  standalone: StandaloneRule[];
}

const hasOuterRule = (nesting: Nesting) => nesting === "style-rule" || nesting === "keyframes";

async function parseApply(ctx: TransformerDirectivesContext, target: ApplyTarget, child: CssItem): Promise<ParsedApply | undefined> {
  const { code, source, generator, applyVariable, options, filename, applyUtilities, hoisted, nesting } = ctx;
  let body: string;
  let directiveEnd: number;
  if (child.kind === "at-rule" && child.name === "apply") {
    directiveEnd = child.prelude[1];
    body = removeQuotes(source.slice(...child.prelude));
  } else if (child.kind === "declaration" && applyVariable.includes(child.name)) {
    directiveEnd = source[child.end - 1] === ";" ? child.end - 1 : child.end;
    // Past `child.value`, which ends before a flag: `!important` is a token here, as it is in `@apply`.
    body = splitClassTokens(removeQuotes(source.slice(child.value[0], directiveEnd).trim()))
      .map((item) => removeQuotes(item))
      .join(" ");
  } else return;

  body = removeComments(body);

  // Resolve `theme()` before token parsing: the utility bodies are emitted from this text.
  body = transformThemeFn(body, generator.config.theme, options.throwOnMissing ?? true, themeColorVariable(generator));

  const classNames = splitClassTokens(expandVariantGroup(expandClassGroups(body)));
  if (!classNames.length) throw applyEmptyError(filename);

  // Resolve each token; track the ones that matched no rule (typo / undefined
  // token) so unknown @apply fails loudly instead of silently shipping raw.
  const parsed = await resolveApplyTokens(classNames, generator);
  const missing = missingApplyTokens(parsed);
  if (missing.length && (options.throwOnMissing ?? true)) {
    throw new Error(`${formatMissingApplyTokens(missing)}${filename ? ` in ${filename}` : ""}`);
  }

  const utils = prepareApplyUtilities(parsed, generator.parentOrders, generator.config.layers, (utilities) => generator.sheetOrder(utilities));
  applyUtilities.set(
    child.start,
    parsed.flatMap(([, utilities]) => utilities ?? []),
  );

  const consumedRange: Span = [child.start, source[child.end - 1] === ";" ? child.end : directiveEnd];

  // Nothing resolved (and not throwing) — strip the directive so raw `@apply`
  // never ships to the browser.
  if (!utils.length) {
    code.remove(...consumedRange);
    return { consumedRange, hasInlineUtility: false, standalone: [] };
  }

  let hosts: [moved: number | undefined, host: ApplyHost][] | undefined;
  let hasInlineUtility = false;
  const standalone: StandaloneRule[] = [];
  for (const utility of utils) {
    if (utility.kind === "top-level") {
      if (nesting === "top-level" || nesting === "scope") standalone.push({ css: utility.body });
      else hoist(hoisted, utility.body);
    } else if (utility.kind === "standalone") {
      hosts ??= standaloneHosts(target).map(([moved, prelude]) => [moved, parseApplyHost(prelude)]);
      // An at-rule utility (`@property --x`), not a rule wrapped in a nested `@media`.
      const atRule = utility.selector?.startsWith("@") ?? false;
      for (const [moved, host] of hosts) {
        const css = renderStandaloneApplyUtility(host, utility, filename);
        if (!css) continue;
        if (nesting === "keyframes" && !atRule) throw applyInKeyframesError(body, filename);
        if (atRule && hasOuterRule(nesting)) hoist(hoisted, css);
        else standalone.push({ css, moved });
      }
    } else {
      hasInlineUtility = true;
      // Keep the insertion anchored outside the range removed for this directive.
      code.appendLeft(child.start, utility.body);
    }
  }
  code.remove(...consumedRange);
  return { consumedRange, hasInlineUtility, standalone };
}

/** Each at-rule of `css` not hoisted yet, or all of `css` as one when teacss-rs cannot read it as rules. */
function hoist(hoisted: string[], css: string) {
  for (const rule of hoistedRules(css)) {
    if (!hoisted.includes(rule)) hoisted.push(rule);
  }
}

function hoistedRules(css: string): string[] {
  if (syntaxProblem(css, false) !== undefined) return [css];
  try {
    return parseItems(css, 0, css.length, false, true).map((item) => css.slice(item.start, item.end));
  } catch (error) {
    if (error instanceof CssSyntaxError) return [css];
    throw error;
  }
}

function removeQuotes(value: string) {
  return value.replace(/^(['"])([\s\S]*)\1$/, "$2");
}

function removeComments(value: string) {
  return value.replace(/\/\*[\s\S]*?\*\//g, "");
}
