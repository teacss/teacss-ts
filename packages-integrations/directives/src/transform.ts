import { type CssDialect, cssDialectOf, customPropertyValueEnd, declarationStartsAfter } from "@teacss/config";
import type { MagicStringLike, StringifiedUtil, TeacssGenerator } from "@teacss/core";
import { toArray } from "@teacss/core";
import { hasIconFn, hasThemeFn, transformThemeString } from "@teacss/rule-helpers";
import type { FunctionNode } from "css-tree";
import { type ApplyTarget, applyNoHostError, Enclosing, handleApply, placeStandalone } from "./apply";
import { hasPseudoElement } from "./apply-core";
import { generateApplyPreflights } from "./apply-preflights";
import { type AtRuleItem, type CallItem, type CssItem, type DeclarationItem, opensUrl, parseItems, type RuleItem, type Span, stringEnd, unreadableStatement, urlEnd } from "./css-items";
import { findFunctionNodes, isReadableCall } from "./function-core";
import { handleFunction } from "./functions";
import { handleScreen } from "./screen";
import { resolveScreenQuery } from "./screen-core";
import { hasStrayEntryDirectives, stripStrayEntryDirectives } from "./stripEntryDirectives";
import type { Nesting, TransformerDirectivesContext, TransformerDirectivesOptions } from "./types";

type Walk = TransformerDirectivesContext & { readonly hasApply: boolean; readonly hasScreen: boolean; readonly hasFn: boolean; readonly stripped: ReadonlySet<number> };

/** At-rules whose block holds descriptors, which reject `var()`. */
function isDescriptorAtRule(name: string): boolean {
  return /^(?:property|font-face|font-palette-values|counter-style)$/i.test(name);
}

/** The preprocessor `filename` is written for, by its extension or a `lang.<extension>` query. */
function preprocessorExtension(filename: string | undefined): string | undefined {
  return filename?.split("?").flatMap((part) => /\.(scss|sass|less|styl|stylus)$/.exec(part)?.[1] ?? [])[0];
}

// The walk recurses once per block level; past this depth it overflows the stack.
const MAX_CSS_NESTING = 512;

/** The closing quote of the string opened at `start`, on any line, and the line breaks before it. */
function closedString(css: string, start: number): { close: number; lineBreaks: number[] } | undefined {
  const lineBreaks: number[] = [];
  for (let index = start + 1; index < css.length; index++) {
    const character = css[index];
    if (character === "\\") index++;
    else if (character === css[start]) return { close: index, lineBreaks };
    else if (character === "\n" || character === "\r" || character === "\f") lineBreaks.push(index);
  }
}

/**
 * `css` with each line break inside a closed string read as a space, so a
 * quoted `@apply` list may span lines, and, for Sass, Less and Stylus, each
 * `//` comment outside strings, block comments, an unquoted `url(//cdn…)` and a
 * custom property's value other than `--at-apply`'s blanked; Sass maps and argument lists may hold one.
 * `keepsValue` names the other custom properties whose value holds no comment. A string still open at
 * the end keeps its line breaks, so it ends at the line as CSS reads it instead
 * of taking in the rest of the file. The length is kept, so offsets still
 * address `css`. Also returns the deepest block nesting, and whether an unquoted
 * `url(` runs to the end of the text.
 */
function parseSource(css: string, dialect: CssDialect, keepsValue: (property: string) => boolean): { source: string; blockDepth: number; unclosedUrl: boolean } {
  const lineComments = dialect !== "css";
  let output = "";
  let copied = 0;
  let depth = 0;
  let blockDepth = 0;
  let parens = 0;
  let unclosedUrl = false;
  let declarationStart = true;
  for (let index = 0; index < css.length; index++) {
    const character = css[index];
    if (character === "/" && css[index + 1] === "*") {
      const close = css.indexOf("*/", index + 2);
      index = close === -1 ? css.length : close + 1;
      continue;
    }
    if (lineComments && character === "/" && css[index + 1] === "/") {
      let end = index;
      while (end < css.length && css[end] !== "\n" && css[end] !== "\r" && css[end] !== "\f") end++;
      output += css.slice(copied, index) + " ".repeat(end - index);
      copied = end;
      index = end - 1;
      continue;
    }
    if (lineComments && declarationStart && customPropertyValueEnd(css, index, dialect) > index && keepsValue(/^--[\w\u0080-\uffff-]*/.exec(css.slice(index, index + 256))![0])) {
      index = customPropertyValueEnd(css, index, dialect) - 1;
      declarationStart = false;
      continue;
    }
    declarationStart = declarationStartsAfter(character, declarationStart, dialect);
    if (character === "\\") index++;
    else if (character === '"' || character === "'") {
      const string = closedString(css, index);
      if (string) {
        for (const lineBreak of string.lineBreaks) {
          output += `${css.slice(copied, lineBreak)} `;
          copied = lineBreak + 1;
        }
        index = string.close;
      } else index = stringEnd(css, index, css.length) - 1;
    } else if (opensUrl(css, index)) {
      const end = urlEnd(css, index, css.length, lineComments);
      unclosedUrl = end === -1;
      index = (unclosedUrl ? css.length : end) - 1;
    } else if (character === "(") parens++;
    else if (character === ")" && parens) parens--;
    else if (parens && !lineComments) continue;
    else if (character === "}") depth = Math.max(0, depth - 1);
    else if (character === "{") blockDepth = Math.max(blockDepth, ++depth);
  }
  return { source: copied ? output + css.slice(copied) : css, blockDepth, unclosedUrl };
}

function opensWith(line: string, directive: string): boolean {
  return line.startsWith(directive) && !/[\w-]/.test(line[directive.length] ?? "");
}

/** Whether a directive opens a line inside a statement, which only indentation can have put under its head. */
function hasIndentedDirective(source: string, start: number, end: number, directives: readonly string[]): boolean {
  return parseItems(source, start, end, true).some((item) => {
    const block = item.kind === "rule" || item.kind === "at-rule" ? item.block : undefined;
    const continuation = blankNestedText(source.slice(item.start, block?.[0] ?? item.end))
      .split("\n")
      .slice(1);
    return continuation.some((line) => directives.some((directive) => opensWith(line.trimStart(), directive))) || (block !== undefined && hasIndentedDirective(source, block[0], block[1], directives));
  });
}

const CSS_SYNTAX_ERRORS = {
  bracket: "CSS statement has no semicolon or block",
  statement: "CSS statement has no semicolon or block",
  close: "unexpected closing brace",
  rule: "qualified rule requires a block",
  name: "at-rule name is empty",
} as const;

export async function transformDirectives(code: MagicStringLike, generator: TeacssGenerator, options: TransformerDirectivesOptions, filename?: string) {
  const preprocessor = preprocessorExtension(filename);
  const applyVariable = toArray((options.applyVariable ?? ["--at-apply"]) || []);
  // An apply variable's value is a list TeaCSS reads, so its comments go.
  const keepsValue = (property: string) => !applyVariable.includes(property);
  const { source, blockDepth, unclosedUrl } = parseSource(code.original, cssDialectOf(filename), keepsValue);
  const hasApply = source.includes("@apply") || applyVariable.some((variable) => source.includes(variable));
  const hasScreen = source.includes("@screen");
  const hasFn = hasThemeFn(source) || hasIconFn(source);

  // Entry directives strayed into a non-entry stylesheet (an @import'ed
  // shortcut/safelist file) are config input, not CSS — drop them from the output.
  const stripped = hasStrayEntryDirectives(source) ? stripStrayEntryDirectives(code, source, cssDialectOf(filename)) : new Set<number>();

  if (!hasApply && !hasFn && !hasScreen) return;
  if (preprocessor === "sass") throw new Error(`TeaCSS directives need braces; indented Sass is not supported, write it as SCSS${filename ? ` in ${filename}` : ""}`);
  if (blockDepth > MAX_CSS_NESTING) throw new Error(`[@teacss] CSS blocks nest deeper than ${MAX_CSS_NESTING} levels${filename ? ` in ${filename}` : ""}`);
  if (unclosedUrl) throw new Error(`[@teacss] url() is not closed${filename ? ` in ${filename}` : ""}`);
  const unreadable = unreadableStatement(source, preprocessor !== undefined);
  if (unreadable === "close") throw new Error(`${CSS_SYNTAX_ERRORS.close}${filename ? ` in ${filename}` : ""}`);
  if (unreadable === "block") throw new Error(`CSS block is not closed${filename ? ` in ${filename}` : ""}`);
  // A preprocessor statement may end with the file, and the preprocessor reports its own brackets.
  if (unreadable === "bracket" && preprocessor !== undefined) return;
  if (unreadable && preprocessor === undefined) throw new Error(`${CSS_SYNTAX_ERRORS[unreadable]}${filename ? ` in ${filename}` : ""}`);
  if ((preprocessor === "styl" || preprocessor === "stylus") && hasIndentedDirective(source, 0, source.length, ["@apply", "@screen", ...applyVariable])) throw new Error(`TeaCSS directives need braces; indented Stylus is not supported, write it with braces${filename ? ` in ${filename}` : ""}`);

  const applyUtilities = new Map<number, StringifiedUtil[]>();
  const hoisted: string[] = [];
  const walkState: Walk = { options, applyVariable, generator, code, source, filename, preprocessor: preprocessor !== undefined, applyUtilities, hoisted, nesting: "top-level", literalColors: false, hasApply, hasScreen, hasFn, stripped };
  await walkItems(walkState, parseItems(source, 0, source.length, walkState.preprocessor), undefined);

  if (hoisted.length) code.appendLeft(code.original.length, `\n${hoisted.join("")}`);
  // Keep dependencies with the CSS module that consumes them. Bundlers may
  // generate the entry before visiting this module, and removing/replacing it
  // must not retain old dependencies in a generator-wide cache.
  const generated = [...applyUtilities].sort(([a], [b]) => a - b).flatMap(([, utilities]) => utilities);
  const preflights = await generateApplyPreflights(generator, generated, filename);
  if (preflights) code.appendLeft(code.original.length, `\n${preflights}`);
}

const containsApplySyntax = ({ source, applyVariable }: Walk, [start, end]: Span) => {
  const text = source.slice(start, end);
  return text.includes("@apply") || applyVariable.some((variable) => text.includes(variable));
};

const insideRule = (nesting: Nesting): Nesting => (nesting === "top-level" || nesting === "scope" ? "style-rule" : nesting);

/** Runs `body` with `state` set on the walk, and sets the walk back after it. */
async function within(walk: Walk, state: Pick<Walk, "nesting" | "enclosing"> & Partial<Pick<Walk, "literalColors">>, body: () => Promise<void>) {
  const { nesting, enclosing, literalColors } = walk;
  Object.assign(walk, state);
  try {
    await body();
  } finally {
    Object.assign(walk, { nesting, enclosing, literalColors });
  }
}

/** `host` is what an `@apply` in a nested at-rule resolves against; a directive reached here has none. */
async function walkItems(walk: Walk, items: readonly CssItem[], host: string | undefined) {
  for (const item of items) {
    if (walk.stripped.has(item.start)) continue;
    if (item.kind === "rule") await walkRule(walk, item);
    else if (item.kind === "at-rule") {
      if (item.name === "apply" && !isLessVariable(walk, item)) throw applyNoHostError(walk.source.slice(...item.prelude), walk.filename);
      await walkAtRule(walk, item, host);
    } else if (item.kind === "declaration") {
      if (host === undefined && walk.hasApply && walk.applyVariable.includes(item.name)) throw applyNoHostError(walk.source.slice(...item.value), walk.filename);
      await walkDeclaration(walk, item);
    } else await walkCall(walk, item);
  }
}

async function walkCall(walk: Walk, { start, end, rulesets }: CallItem) {
  await walkHead(walk, [start, rulesets[0]?.[0] ?? end]);
  for (const ruleset of rulesets) await walkIncludedBody(walk, ruleset);
}

/**
 * `@screen: 768px;`, `@apply: x;`: a Less variable that happens to be named like a directive.
 * No directive's prelude opens with a colon; a detached ruleset (`@r: { … }`) has a block and is walked.
 */
function isLessVariable({ source, preprocessor }: Walk, { block, prelude }: AtRuleItem): boolean {
  return preprocessor && !block && source.startsWith(":", prelude[0]);
}

/** A Sass `@mixin` body or `@include` content block, or a Less detached ruleset (`@r: {…}`, a `{…}` call argument). */
function isIncludedBody({ source }: Walk, { name, prelude }: AtRuleItem): boolean {
  return name === "mixin" || name === "include" || source.slice(...prelude) === ":";
}

/** Where the group opened at `start` ends, past its closing bracket; quoted brackets are text. */
function groupEnd(text: string, start: number, open: string, close: string): number {
  let depth = 0;
  for (let index = start; index < text.length; index++) {
    const character = text[index];
    if (character === "\\") index++;
    else if (character === '"' || character === "'") index = stringEnd(text, index, text.length) - 1;
    else if (character === open) depth++;
    else if (character === close && --depth === 0) return index + 1;
  }
  return text.length;
}

/** `prelude` with strings, comments, attribute selectors and interpolations blanked, so text in them (`[title="a when b"]`) reads as no keyword. */
function blankNestedText(prelude: string): string {
  let blanked = "";
  let copied = 0;
  for (let index = 0; index < prelude.length; ) {
    const character = prelude[index];
    let end: number;
    if (character === "\\") {
      index += 2;
      continue;
    }
    if (character === '"' || character === "'") end = stringEnd(prelude, index, prelude.length);
    else if (character === "[") end = groupEnd(prelude, index, "[", "]");
    else if ((character === "#" || character === "@") && prelude[index + 1] === "{") end = groupEnd(prelude, index + 1, "{", "}");
    else if (prelude.startsWith("/*", index)) {
      const close = prelude.indexOf("*/", index + 2);
      end = close === -1 ? prelude.length : close + 2;
    } else {
      index++;
      continue;
    }
    blanked += prelude.slice(copied, index) + " ".repeat(end - index);
    copied = end;
    index = end;
  }
  return blanked + prelude.slice(copied);
}

/**
 * A Less or Stylus mixin definition (`.m()`, `#m(@a; @b) when (…)`, `m()`), a
 * Less guarded ruleset (`.a when (…)`) or one that extends (`.a:extend(.b)`).
 * Its prelude is no selector a rule written after it can repeat, so `@apply` in
 * it renders against `&` inside the body.
 */
function isLessMixinOrGuard(text: string): boolean {
  const prelude = blankNestedText(text);
  return /^[.#]?[\w-]+\s*\(/.test(prelude) || /[\s)]when[\s(]/.test(prelude) || prelude.includes(":extend(");
}

/** A body that is included elsewhere lands in a style rule, so its directives resolve against `&` wherever it is written. */
function walkIncludedBody(walk: Walk, block: Span) {
  return within(walk, { nesting: insideRule(walk.nesting), enclosing: undefined }, () => walkBlock(walk, block, "&"));
}

/** The head an applied utility's rule is wrapped in to stay under an at-rule; `undefined` for one that is no condition, or whose copy could not stand on its own (`@else`). */
function conditionHead({ generator }: Walk, name: string, text: string): string | undefined {
  if (/^screen$/i.test(name)) {
    const query = resolveScreenQuery(text, generator.config.theme);
    return query === undefined ? undefined : `@media ${query}`;
  }
  return /^(?:media|supports|container|layer|starting-style)$/i.test(name) ? `@${name} ${text}` : undefined;
}

/** A call with a literal key the theme holds: in a preprocessor file a `theme` function of its own may take any other. */
function isThemeKeyCall({ generator }: Walk, call: string): boolean {
  const literal = /^theme\(\s*(?:"([^"]*)"|'([^']*)')\s*[,)]/.exec(call);
  return literal !== null && transformThemeString(literal[1] ?? literal[2]!, generator.config.theme, false) !== undefined && isReadableCall(call);
}

/**
 * Each `theme()` of the span that is TeaCSS's, which is no declaration value. A
 * Less mixin `.theme('…')` is not one.
 */
function themeCalls(walk: Walk, [start, end]: Span): FunctionNode[] {
  const { source, hasFn, preprocessor } = walk;
  if (!hasFn || !hasThemeFn(source.slice(start, end))) return [];
  return findFunctionNodes(source.slice(start, end), start, (call, previous) => previous !== "." && previous !== "#" && (preprocessor ? isThemeKeyCall(walk, call) : /^theme\(\s*["']/.test(call)));
}

function rejectThemeCalls(walk: Walk, span: Span) {
  if (themeCalls(walk, span).length) throw new Error(`[@teacss] theme() cannot be resolved in "${walk.source.slice(...span).trim()}"; use it in a declaration value, an at-rule condition or a preprocessor value${walk.filename ? ` in ${walk.filename}` : ""}`);
}

/** `icon()` is a `url()`, which no selector or at-rule prelude reads; in a preprocessor file a function of its own may share the name. */
function rejectIconCalls({ source, hasFn, filename }: Walk, [start, end]: Span) {
  const text = source.slice(start, end);
  if (!hasFn || !hasIconFn(text)) return;
  const calls = findFunctionNodes(text, start, (call, previous) => previous !== "." && previous !== "#" && /^icon\(\s*["']/.test(call));
  if (calls.length) throw new Error(`[@teacss] icon() cannot be resolved in "${text.trim()}"; use it in a declaration value${filename ? ` in ${filename}` : ""}`);
}

/** What the span reads once its `theme()` calls are resolved. */
async function resolveThemeCalls(walk: Walk, span: Span, property: string | undefined, literalColors: boolean): Promise<string> {
  let resolved = walk.source.slice(...span);
  for (const node of themeCalls(walk, span).reverse()) {
    const replacement = await handleFunction(walk, node, property, literalColors);
    if (replacement !== undefined) resolved = `${resolved.slice(0, node.loc!.start.offset - span[0])}${replacement}${resolved.slice(node.loc!.end.offset - span[0])}`;
  }
  return resolved;
}

/** What a selector or a Less or Stylus call reads, whose `theme()` calls only a preprocessor can take. */
async function walkHead(walk: Walk, span: Span): Promise<string> {
  if (walk.preprocessor) return resolveThemeCalls(walk, span, "value", walk.literalColors);
  rejectThemeCalls(walk, span);
  rejectIconCalls(walk, span);
  return walk.source.slice(...span);
}

/** What an at-rule prelude reads once its `theme()` calls are resolved; a Sass callee or definition name is no call. */
async function walkPrelude(walk: Walk, item: AtRuleItem): Promise<string> {
  const [start, end] = item.prelude;
  const callee = /^(?:include|mixin|function)$/.test(item.name) ? (/^(?:\s|\/\*[\s\S]*?\*\/)*[\w.-]+/.exec(walk.source.slice(start, end))?.[0].length ?? 0) : 0;
  const condition = /^(?:media|supports|container|custom-media|import)$/i.test(item.name);
  if (!walk.preprocessor) rejectIconCalls(walk, [start + callee, end]);
  if (!condition && !walk.preprocessor) {
    rejectThemeCalls(walk, [start + callee, end]);
    return walk.source.slice(start, end);
  }
  return walk.source.slice(start, start + callee) + (await resolveThemeCalls(walk, [start + callee, end], condition ? undefined : item.name, condition || walk.literalColors));
}

/** Declarations directly in `@scope` apply to its scoping root (CSS Cascade 6 §2.5). */
async function walkAtRule(walk: Walk, item: AtRuleItem, outerHost: string | undefined) {
  const prelude = await walkPrelude(walk, item);
  if (walk.hasScreen && item.name === "screen" && !isLessVariable(walk, item)) handleScreen(walk, item);
  const { block } = item;
  if (!block) return;
  if (walk.preprocessor && isIncludedBody(walk, item)) return walkIncludedBody(walk, block);
  if (/keyframes$/i.test(item.name)) return within(walk, { nesting: "keyframes", enclosing: walk.enclosing }, () => walkBlock(walk, block, undefined));
  const scope = /^scope$/i.test(item.name);
  const host = scope ? ":scope" : outerHost;
  let enclosing: Enclosing | undefined;
  if (walk.enclosing && host === "&") {
    const head = conditionHead(walk, item.name, prelude);
    if (head !== undefined) enclosing = walk.enclosing.within(head);
  }
  const nesting = scope && !walk.preprocessor && walk.nesting === "top-level" ? "scope" : walk.nesting;
  await within(walk, { nesting, enclosing, literalColors: walk.literalColors || isDescriptorAtRule(item.name) }, () => walkBlock(walk, block, host));
}

async function walkBlock(walk: Walk, block: Span, host: string | undefined) {
  if (host !== undefined && walk.hasApply && containsApplySyntax(walk, block)) return walkApplyBlock(walk, { kind: "nested", block, host, enclosing: walk.enclosing });
  await walkItems(walk, parseItems(walk.source, block[0], block[1], walk.preprocessor), host);
}

async function walkRule(walk: Walk, item: RuleItem) {
  const prelude = await walkHead(walk, item.prelude);
  if (walk.preprocessor && isLessMixinOrGuard(prelude)) return walkIncludedBody(walk, item.block);
  if (walk.hasApply && containsApplySyntax(walk, [item.start, item.end])) return walkApplyBlock(walk, { kind: "rule", rule: item, selector: prelude, enclosing: walk.enclosing?.nested(prelude, walk.preprocessor) });
  await within(walk, { nesting: insideRule(walk.nesting), enclosing: walk.enclosing }, () => walkItems(walk, parseItems(walk.source, item.block[0], item.block[1], walk.preprocessor), "&"));
}

/**
 * Where the standalone CSS of `@apply` in the block's nested at-rules and rules
 * goes when `&` there takes a pseudo-element: after the rule whose selector ends
 * with it.
 */
function blockEnclosing({ nesting }: Walk, target: ApplyTarget): Enclosing | undefined {
  if (target.enclosing || target.kind !== "rule") return target.enclosing;
  return hasPseudoElement(target.selector) ? Enclosing.root(target.selector, target.rule.end, nesting) : undefined;
}

async function walkApplyBlock(walk: Walk, target: ApplyTarget) {
  // Rules whose standalone CSS follows an enclosing rule are walked with the
  // at-rules, so the moved rules keep the order they are written in.
  const enclosing = blockEnclosing(walk, target);
  const deferred = enclosing !== undefined;
  const nested = target.kind === "rule" ? insideRule(walk.nesting) : walk.nesting;
  const standalone = await handleApply(walk, target, (rule) => (deferred ? Promise.resolve() : within(walk, { nesting: nested, enclosing: undefined }, () => walkRule(walk, rule))));

  // The block's own declarations, at-rules and deferred rules are walked after its directives.
  const block = target.kind === "rule" ? target.rule.block : target.block;
  await within(walk, { nesting: nested, enclosing }, async () => {
    for (const child of parseItems(walk.source, block[0], block[1], walk.preprocessor)) {
      if (child.kind === "declaration") {
        if (!walk.applyVariable.includes(child.name)) await walkDeclaration(walk, child);
      } else if (child.kind === "at-rule") {
        if (child.name !== "apply") await walkAtRule(walk, child, target.kind === "rule" ? "&" : target.host);
      } else if (child.kind === "call") await walkCall(walk, child);
      else if (deferred) await walkRule(walk, child);
    }
  });
  placeStandalone(walk, target, enclosing, standalone);
}

/** Every `theme()` and `icon()` of the declaration's value. */
async function walkDeclaration(walk: Walk, { name, value }: DeclarationItem) {
  if (!walk.hasFn) return;
  const text = walk.source.slice(...value);
  if (!hasThemeFn(text) && !hasIconFn(text)) return;
  for (const node of findFunctionNodes(text, value[0])) await handleFunction(walk, node, name, walk.literalColors);
}
