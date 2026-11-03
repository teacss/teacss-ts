import { COLOR_STEPS } from "./color-steps";
import type { ScannedTopLevelAtRule } from "./scanCustom";

export interface EntrySourceRange {
  file?: string;
  start: number;
  end: number;
}

export interface EntryColorAlias {
  name: string;
  family: string;
  statement: EntrySourceRange;
  nameRange: EntrySourceRange;
  familyRange: EntrySourceRange;
}

/** Shared statement grammar. Blocks keep their existing mode grammar. */
export function customAliasSyntax(rule: ScannedTopLevelAtRule): string | undefined {
  if (rule.terminator !== ";") return 'expected @custom <name> "<family>"; without a mode or block';
  const match = /^(\S+)\s+(["'])([^"']*)\2$/.exec(rule.prelude);
  if (!match) return "expected one name and one complete quoted target without extra arguments";
  if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(match[1]) || /^\d+$/.test(match[1].split("-").at(-1)!)) return "alias names must use lowercase kebab-case with a nonnumeric final segment";
  if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(match[3])) return "target must be one lowercase kebab-case palette name, without a list";
}

/** Recover original offsets even when comments occur between header tokens. An indented statement ends at its line break, without `;`. */
export function parseCustomAlias(css: string, rule: ScannedTopLevelAtRule, file?: string): EntryColorAlias | undefined {
  if (customAliasSyntax(rule)) return;
  const header = css.slice(rule.start, rule.end);
  const masked = header.replace(/(["'])(?:\\.|(?!\1)[\s\S])*?\1|\/\*[\s\S]*?\*\//g, (text) => (text.startsWith("/*") ? text.replace(/[^\r\n]/g, " ") : text));
  const match = /^@custom\s+(\S+)\s+(["'])([^"']*)\2\s*;?$/.exec(masked);
  if (!match) return;
  const nameStart = rule.start + masked.indexOf(match[1], "@custom".length);
  const familyStart = rule.start + masked.indexOf(match[2], nameStart - rule.start + match[1].length) + 1;
  return {
    name: match[1],
    family: match[3],
    statement: { file, start: rule.start, end: rule.end },
    nameRange: { file, start: nameStart, end: nameStart + match[1].length },
    familyRange: { file, start: familyStart, end: familyStart + match[3].length },
  };
}

export function aliasDeclarations(alias: EntryColorAlias) {
  return COLOR_STEPS.map((step) => ({ property: `--color-${alias.name}-${step}`, value: `var(--color-${alias.family}-${step}${step === "000" ? ", white" : ""})` }));
}
