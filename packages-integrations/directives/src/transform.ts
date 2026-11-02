import type { MagicStringLike, StringifiedUtil, TeacssGenerator } from "@teacss/core";
import { toArray } from "@teacss/core";
import { hasIconFn, hasThemeFn, isCssNameCharacter } from "@teacss/rule-helpers";
import type { CssNode, DeclarationList, Rule, WalkContext } from "css-tree";
import { parse, walk } from "css-tree";
import { applyDirectiveBody, applyNoHostError, handleApply } from "./apply";
import { generateApplyPreflights } from "./apply-preflights";
import { handleFunction } from "./functions";
import { handleScreen } from "./screen";
import { hasStrayEntryDirectives, stripStrayEntryDirectives } from "./stripEntryDirectives";
import type { TransformerDirectivesContext, TransformerDirectivesOptions } from "./types";

export async function transformDirectives(code: MagicStringLike, generator: TeacssGenerator, options: TransformerDirectivesOptions, filename?: string, originalCode?: string, offset?: number) {
  const applyUtilities = new Map<number, StringifiedUtil[]>();
  const hoisted = new Map<number, string[]>();
  const { source, blockDepth } = parseSource(code.original, filename);
  await transformStylesheet(code, source, generator, options, applyUtilities, hoisted, filename, originalCode, offset, undefined, blockDepth);
  const atRules = [...new Set([...hoisted].sort(([a], [b]) => a - b).flatMap(([, css]) => css.flatMap(topLevelItems)))];
  if (atRules.length) code.appendLeft(code.original.length, `\n${atRules.join("")}`);
  // Keep dependencies with the CSS module that consumes them. Bundlers may
  // generate the entry before visiting this module, and removing/replacing it
  // must not retain old dependencies in a generator-wide cache.
  const generated = [...applyUtilities].sort(([a], [b]) => a - b).flatMap(([, utilities]) => utilities);
  const preflights = await generateApplyPreflights(generator, generated, filename);
  if (preflights) code.appendLeft(code.original.length, `\n${preflights}`);
}

function topLevelItems(css: string): string[] {
  const ast = parse(css, { positions: true });
  return ast.type === "StyleSheet" ? ast.children.toArray().map((node) => css.slice(node.loc!.start.offset, node.loc!.end.offset)) : [css];
}

/** At-rules whose block holds descriptors, which reject `var()`. */
function isDescriptorAtRule(name: string): boolean {
  return /^(?:property|font-face|font-palette-values|counter-style)$/i.test(name);
}

/** Sass, Less and Stylus read `//` to the end of the line as a comment. */
function hasLineComments(filename: string): boolean {
  return filename.split("?").some((part) => /\.(?:scss|sass|less|styl|stylus)$/.test(part));
}

// css-tree parses blocks recursively; past this depth it overflows the stack.
const MAX_CSS_NESTING = 512;

/**
 * `css` with each line break inside a closed string read as a space, so a
 * quoted `@apply` list may span lines, and, for Sass, Less and Stylus, each
 * `//` comment outside strings, block comments and an unquoted `url(//cdn…)`
 * blanked; Sass maps and argument lists may hold one. A string still open at
 * the end keeps its line breaks, so css-tree ends it at the line as before
 * instead of reading the rest of the file into it. The length is kept, so
 * offsets still address `css`. Also returns the deepest block nesting outside
 * parentheses, which css-tree recurses on.
 */
function parseSource(css: string, filename?: string): { source: string; blockDepth: number } {
  const lineComments = filename !== undefined && hasLineComments(filename);
  let output = "";
  let copied = 0;
  let depth = 0;
  let blockDepth = 0;
  let parens = 0;
  // The parenthesis depth an unquoted `url(` opened at; `//` inside it is a URL, not a comment.
  let urlParens = 0;
  let quote: string | undefined;
  let lineBreaks: number[] = [];
  for (let index = 0; index < css.length; index++) {
    const character = css[index];
    if (quote) {
      if (character === "\\") index++;
      else if (character === quote) {
        quote = undefined;
        for (const lineBreak of lineBreaks) {
          output += `${css.slice(copied, lineBreak)} `;
          copied = lineBreak + 1;
        }
        lineBreaks = [];
      } else if (character === "\n" || character === "\r" || character === "\f") lineBreaks.push(index);
    } else if (character === "/" && css[index + 1] === "*") {
      const close = css.indexOf("*/", index + 2);
      index = close === -1 ? css.length : close + 1;
    } else if (lineComments && !urlParens && character === "/" && css[index + 1] === "/") {
      const lineEnd = css.indexOf("\n", index);
      const end = lineEnd === -1 ? css.length : lineEnd;
      output += css.slice(copied, index) + " ".repeat(end - index);
      copied = end;
      index = end - 1;
    } else if (character === "\\") index++;
    else if (character === '"' || character === "'") quote = character;
    else if (character === "(") {
      parens++;
      if (!urlParens && /url$/i.test(css.slice(Math.max(0, index - 3), index)) && !isCssNameCharacter(css[index - 4])) urlParens = parens;
    } else if (character === ")" && parens) {
      if (parens === urlParens) urlParens = 0;
      parens--;
    } else if (parens) continue;
    else if (character === "}") depth = Math.max(0, depth - 1);
    else if (character === "{") blockDepth = Math.max(blockDepth, ++depth);
  }
  return { source: copied ? output + css.slice(copied) : css, blockDepth };
}

async function transformStylesheet(code: MagicStringLike, source: string, generator: TeacssGenerator, options: TransformerDirectivesOptions, applyUtilities: Map<number, StringifiedUtil[]>, hoisted: Map<number, string[]>, filename?: string, originalCode?: string, offset?: number, host?: string, blockDepth = 0) {
  const applyVariable = toArray((options.applyVariable ?? ["--at-apply"]) || []);

  const containsApplySyntax = (code: string) => code.includes("@apply") || applyVariable.some((s) => code.includes(s));

  const parseCode = originalCode || source;
  const hasApply = containsApplySyntax(parseCode);
  const hasScreen = parseCode.includes("@screen");
  const hasFn = hasThemeFn(parseCode) || hasIconFn(parseCode);

  // Entry directives strayed into a non-entry stylesheet (an @import'ed
  // shortcut/safelist file) are config input, not CSS — drop them from the
  // output. Top-level invocation only: nested Raw re-entries carry offsets
  // into the same MagicString.
  if (originalCode === undefined && hasStrayEntryDirectives(parseCode)) stripStrayEntryDirectives(code, parseCode);

  if (!hasApply && !hasFn && !hasScreen) return;
  if (blockDepth > MAX_CSS_NESTING) throw new Error(`[@teacss] CSS blocks nest deeper than ${MAX_CSS_NESTING} levels${filename ? ` in ${filename}` : ""}`);

  const ast = parse(parseCode, {
    parseCustomProperty: true,
    parseAtrulePrelude: false,
    positions: true,
    filename,
    offset,
  });

  if (ast.type !== "StyleSheet") return;

  const stack: Promise<void>[] = [];
  const applyRules = new WeakSet<Rule>();
  const scheduledRawRules = new WeakSet<Rule>();

  const ctx: TransformerDirectivesContext = {
    options,
    applyVariable,
    generator,
    code,
    source,
    filename,
    offset,
    applyUtilities,
    hoisted,
  };

  // A raw re-entry is read from inside a style rule.
  const transformRaw = (value: string, nestedOffset: number) => transformStylesheet(code, source, generator, options, applyUtilities, hoisted, filename, value, nestedOffset, "&");

  const transformRawChildren = async (rule: Rule) => {
    for (const child of rule.block.children) {
      if (child.type === "Raw") await transformRaw(child.value, child.loc!.start.offset);
    }
  };

  // What an `@apply` resolves against at each depth: `&` in a style rule and
  // the at-rules nested in it, `:scope` in `@scope` (CSS Cascade 6 §2.5).
  const hosts: (string | undefined)[] = [host];
  let styleRuleDepth = host === "&" ? 1 : 0;
  let descriptorDepth = 0;
  let noHost: Error | undefined;

  walk(ast, {
    enter(this: WalkContext, node: CssNode) {
      if (node.type === "Rule") {
        hosts.push("&");
        styleRuleDepth++;
      } else if (node.type === "Atrule") {
        if (hasApply && node.name === "apply" && hosts.at(-1) === undefined) {
          noHost = applyNoHostError(applyDirectiveBody(source, node.loc!.start.offset), filename);
          return walk.break;
        }
        hosts.push(node.name === "scope" ? ":scope" : hosts.at(-1));
        if (isDescriptorAtRule(node.name)) descriptorDepth++;
      }

      if (hasScreen && node.type === "Atrule" && node.name === "screen") handleScreen(ctx, node);
      if (hasFn && node.type === "Function" && (node.name === "theme" || node.name === "icon")) {
        stack.push(handleFunction(ctx, node, this.declaration?.property, descriptorDepth > 0));
        return this.skip;
      } else if (hasApply && node.type === "Rule" && containsApplySyntax(source.slice(node.loc!.start.offset, node.loc!.end.offset))) {
        applyRules.add(node);
        stack.push(handleApply(ctx, { rule: node }, transformRaw, styleRuleDepth > 1));
      } else if (hasApply && node.type === "Atrule" && node.name !== "apply" && node.block && containsApplySyntax(source.slice(node.block.loc!.start.offset, node.block.loc!.end.offset))) {
        const blockHost = hosts.at(-1);
        if (blockHost !== undefined) stack.push(handleApply(ctx, { block: node.block, host: blockHost }, transformRaw, styleRuleDepth > 0));
      } else if (hasApply && node.type === "Raw" && hosts.at(-1) === undefined && applyVariable.some((variable) => node.value.includes(variable))) {
        const variable = (parse(node.value, { context: "declarationList", parseCustomProperty: true, positions: true, offset: node.loc!.start.offset }) as DeclarationList).children.toArray().find((child) => child.type === "Declaration" && applyVariable.includes(child.property));
        if (variable?.type === "Declaration") {
          noHost = applyNoHostError(source.slice(variable.value.loc!.start.offset, variable.value.loc!.end.offset).trim(), filename);
          return walk.break;
        }
      } else if (node.type === "Raw" && this.rule && !applyRules.has(this.rule) && !scheduledRawRules.has(this.rule)) {
        scheduledRawRules.add(this.rule);
        stack.push(transformRawChildren(this.rule));
      }
    },
    leave(node: CssNode) {
      if (node.type === "Rule" || node.type === "Atrule") hosts.pop();
      if (node.type === "Rule") styleRuleDepth--;
      if (node.type === "Atrule" && isDescriptorAtRule(node.name)) descriptorDepth--;
    },
  });

  await Promise.all(stack);
  if (noHost) throw noHost;
}
