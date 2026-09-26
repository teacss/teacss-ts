import { scanTopLevelAtRules } from "./scanCustom";

export const ROLE_DIRECTIVES = ["primary", "neutral", "success", "warning", "failure", "general", "focused"] as const;
export type ColorRole = (typeof ROLE_DIRECTIVES)[number];
export type RolePalettes = Partial<Record<ColorRole, readonly string[]>>;

export interface EntryDiagnostic {
  start: number;
  end: number;
  message: string;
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
export function diagnoseEntry(css: string): EntryDiagnostic[] {
  const diagnostics: EntryDiagnostic[] = [];
  for (const rule of scanTopLevelAtRules(css, true)) {
    let message: string | undefined;
    const role = ROLE_DIRECTIVES.includes(rule.name as ColorRole);
    if (rule.name === "preset") message = '@preset was removed; use @presets "standard,official";';
    else if (rule.name === "custom" && rule.prelude.split(/\s+/)[0] === "theme") message = "named themes were removed; use global / mode @custom values and data-css-<role> palette selectors";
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
    }
    if (message) diagnostics.push({ start: rule.start, end: rule.end, message: `@${rule.name}: ${message}` });
  }
  return diagnostics;
}

export function assertEntryDirectives(css: string): void {
  const diagnostics = diagnoseEntry(css);
  if (diagnostics.length) throw new SyntaxError(diagnostics.map((item) => item.message).join("\n"));
}
