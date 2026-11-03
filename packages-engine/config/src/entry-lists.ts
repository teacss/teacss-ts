import { customAliasSyntax } from "./customAlias";
import { blankLineComments, type CssDialect, cssDialectOf, scanCustomBlocks, scanTopLevelAtRules } from "./scanCustom";

export const ROLE_DIRECTIVES = ["primary", "neutral", "success", "warning", "failure", "general"] as const;
export type ColorRole = (typeof ROLE_DIRECTIVES)[number] | "focused";
export type RolePalettes = Partial<Record<ColorRole, readonly string[]>>;

const STATEMENT_DIRECTIVES = new Set(["source", "shortcut", "safelist"]);
const THEME_CALL_RE = /(?<![\w-])theme\(/;
/** @internal */
export const STRING_OR_COMMENT_RE = /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\*[\s\S]*?\*\//g;

export interface EntryDiagnostic {
  file?: string;
  start: number;
  end: number;
  message: string;
}

/** @internal Shared build/editor rejection with original source locations. */
export class EntryConfigError extends SyntaxError {
  constructor(readonly diagnostics: EntryDiagnostic[]) {
    super(diagnostics.map((item) => item.message).join("\n"));
    this.name = "EntryConfigError";
  }
}

/** Literal module names: commas separate items; CSS escapes are not decoded. */
export function parseEntryList(prelude: string): string[] {
  const quote = prelude[0];
  if (quote !== '"' && quote !== "'") throw new Error("expected one quoted comma-separated list");
  let end = 1;
  for (; end < prelude.length; end++) {
    if (prelude[end] === "\\") end++;
    else if (prelude[end] === quote) break;
  }
  if (end !== prelude.length - 1 || prelude[end] !== quote) throw new Error("expected one complete quoted list without extra arguments");
  const body = prelude.slice(1, -1);
  if (body.includes("\\,")) throw new Error("commas cannot be escaped; re-export the preset from a path without commas");
  const items = body.split(",").map((item) => item.trim());
  if (items.some((item) => !item)) throw new Error("empty lists, empty items and trailing commas are not allowed");
  return items;
}

/** Recoverable diagnostics for editors; build callers reject these before loading. */
export function diagnoseEntry(source: string, dialect: CssDialect = "css"): EntryDiagnostic[] {
  const css = dialect === "css" ? source : blankLineComments(source, dialect);
  const diagnostics: EntryDiagnostic[] = [];
  for (const rule of scanTopLevelAtRules(css, true, dialect)) {
    let message: string | undefined;
    const role = (ROLE_DIRECTIVES as readonly string[]).includes(rule.name);
    if (rule.name === "preset") message = '@preset was removed; use @presets "standard,icons,official";';
    else if (rule.name === "focused") message = 'removed; the site binds focus once with @custom focused "<family>";';
    else if (rule.name === "custom" && rule.terminator === "block" && rule.prelude.split(/\s+/)[0] === "theme") message = "named themes were removed; use global / mode @custom values and data-css-<role> palette selectors";
    else if (rule.name === "custom" && rule.terminator !== "block") message = rule.depth ? "configuration directives must be top-level" : customAliasSyntax(rule);
    else if (rule.name === "presets" || role) {
      if (rule.depth) message = "configuration directives must be top-level";
      else if (rule.terminator !== ";") message = "expected a quoted list ending with a semicolon, without a block";
      else {
        try {
          const items = parseEntryList(rule.prelude);
          if (role && items.some((item) => !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(item))) message = "palette names must use lowercase kebab-case";
        } catch (error) {
          message = (error as Error).message;
        }
      }
    } else if (STATEMENT_DIRECTIVES.has(rule.name.toLowerCase()) && !rule.depth && rule.terminator === "eof") message = "expected a statement ending with a semicolon";
    if (message) diagnostics.push({ start: rule.start, end: rule.end, message: `@${rule.name}: ${message}` });
  }
  for (const { declarations } of scanCustomBlocks(css, dialect)) {
    for (const { start, valueEnd, value } of declarations) {
      if (THEME_CALL_RE.test(value.replace(STRING_OR_COMMENT_RE, ""))) diagnostics.push({ start, end: valueEnd, message: "@custom: theme() cannot be resolved in a @custom value; write the value itself" });
    }
  }
  return diagnostics;
}

export function assertEntryDirectives(css: string, file?: string): void {
  const diagnostics = diagnoseEntry(css, cssDialectOf(file));
  if (diagnostics.length) throw new EntryConfigError(diagnostics.map((item) => ({ ...item, file })));
}
