import * as fs from "node:fs";
import { dirname, isAbsolute, relative, resolve } from "node:path";
import { type EntryColorAlias, parseCustomAlias } from "./customAlias";
import { assertEntryDirectives, EntryConfigError, type EntryDiagnostic, parseEntryList, RADIUS_REPEATED_MESSAGE, STRING_OR_COMMENT_RE } from "./entry-lists";
import { addPresetSourcesToError } from "./resolvePresets";
import { blankLineComments, type CssDialect, cssDialectOf, type ScannedTopLevelAtRule, scanTopLevelAtRules } from "./scanCustom";

export interface ExpandedEntryImports {
  /** Entry text with followed `@import` statements replaced by their file contents. */
  css: string;
  /** Absolute paths of every followed file, in first-visit order. */
  files: string[];
  /** Absolute paths of the followable imports that name no file yet; a watcher reloads when one appears. */
  missing: string[];
  /** @internal Alias origins in expanded source order, before any path rebasing. */
  aliases: EntryColorAlias[];
  /** @internal Whether the entry or a followed import writes `@radius`. */
  hasRadius: boolean;
}

interface RadiusCount {
  seen: boolean;
  /** Every `@radius` after the first across the import graph, where it is written. */
  repeated: EntryDiagnostic[];
}

function countRadius(rule: ScannedTopLevelAtRule, radius: RadiusCount, sourceFile: string | undefined): void {
  if (rule.name !== "radius" || (rule.terminator !== ";" && rule.terminator !== "eof")) return;
  if (radius.seen) radius.repeated.push({ file: sourceFile, start: rule.start, end: rule.end, message: `@radius: ${RADIUS_REPEATED_MESSAGE}; ${sourceFile ?? "the entry"} sets it again` });
  radius.seen = true;
}

const IMPORT_DEPTH_LIMIT = 32;

/**
 * Extract the path from an `@import` prelude when the prelude is nothing but
 * the path: `"p"`, `'p'`, `url(p)`, `url("p")`, or `url('p')`. A prelude that
 * carries anything after the path (layer, supports, media conditions) returns
 * undefined — conditional imports cannot scope entry directives, so they stay
 * native.
 */
function importPreludePath(prelude: string): string | undefined {
  let body = prelude;
  const urlMatch = /^url\(\s*([^)]*?)\s*\)$/i.exec(body);
  if (urlMatch) body = urlMatch[1];
  else if (/^url\(/i.test(body)) return undefined;
  const quote = body[0];
  if (quote === '"' || quote === "'") {
    if (body.length < 2 || body[body.length - 1] !== quote) return undefined;
    const inner = body.slice(1, -1);
    return inner.includes(quote) ? undefined : inner;
  }
  // Unquoted form is only valid inside url().
  return urlMatch ? body : undefined;
}

/** Whether the path is a local filesystem reference this expansion may follow. */
function isFollowablePath(path: string): boolean {
  if (!path || path.startsWith("//") || /^[a-z][\w+.-]*:/i.test(path)) return false;
  return true;
}

function toPosix(path: string): string {
  return path.split("\\").join("/");
}

/**
 * Rewrite a relative reference declared in `childDir` so it resolves identically
 * from `parentDir`.
 *
 * `@presets` names a package or a built-in unless it is spelled as a path, so
 * only an explicit `./` or `../` rebases there. A `@source` value is always a
 * path, so a bare `content/**` rebases too: it addresses the same directory as
 * `./content/**` in every glob engine, and leaving it alone silently scanned the
 * entry's directory instead of the importing file's.
 */
function rebaseRelative(reference: string, childDir: string, parentDir: string, bareIsRelative: boolean): string {
  if (!isFollowablePath(reference) || isAbsolute(reference)) return reference;
  if (!bareIsRelative && !reference.startsWith("./") && !reference.startsWith("../")) return reference;
  const rebased = toPosix(relative(parentDir, resolve(childDir, reference)));
  return rebased.startsWith(".") ? rebased : `./${rebased}`;
}

interface Edit {
  start: number;
  end: number;
  replacement: string;
}

function applyEdits(css: string, edits: Edit[]): string {
  if (edits.length === 0) return css;
  edits.sort((a, b) => a.start - b.start);
  let out = "";
  let cursor = 0;
  for (const edit of edits) {
    out += css.slice(cursor, edit.start) + edit.replacement;
    cursor = edit.end;
  }
  return out + css.slice(cursor);
}

/** Whether `css` ends inside a statement a braced reader would continue past the end: its last character outside trailing comments and whitespace is no `;` or `}`. */
function leavesStatementOpen(css: string): boolean {
  let end = css.length;
  for (;;) {
    while (end > 0 && /\s/.test(css[end - 1]!)) end--;
    const open = css.endsWith("*/", end) ? css.lastIndexOf("/*", end - 3) : -1;
    if (open === -1) break;
    end = open;
  }
  return end > 0 && css[end - 1] !== ";" && css[end - 1] !== "}";
}

/**
 * `css`, written in `from`, as a reader in `to` finds the same top-level statements in it. An
 * indented file's statements that a line break ends gain the `;` a braced reader needs, and a braced
 * file's line breaks inside a statement become spaces an indented reader does not end it at.
 */
function readableAs(css: string, from: CssDialect, to: CssDialect): string {
  if ((from === "indented") === (to === "indented")) return css;
  const edits: Edit[] = [];
  for (const rule of scanTopLevelAtRules(css, false, from)) {
    if (from === "indented") {
      edits.push({ start: rule.start, end: rule.start, replacement: ";" });
      if (rule.terminator === ";" && css[rule.end - 1] !== ";") edits.push({ start: rule.end, end: rule.end, replacement: ";" });
    } else {
      edits.push({ start: rule.start, end: rule.end, replacement: css.slice(rule.start, rule.end).replace(/[\n\r\f]/g, " ") });
    }
  }
  return applyEdits(css, edits);
}

/**
 * Rewrite path-bearing directive preludes (`@presets "./…"`, `@source "./…"`)
 * declared in `childDir` so they keep their meaning once the text is spliced
 * into a file resolved from `parentDir`. Named presets, package specifiers,
 * and absolute paths pass through untouched.
 */
function rebaseDirectivePaths(css: string, childDir: string, parentDir: string, dialect: CssDialect): string {
  if (childDir === parentDir) return css;
  const edits: Edit[] = [];
  for (const rule of scanTopLevelAtRules(css, false, dialect)) {
    if (rule.terminator !== ";" || (rule.name !== "presets" && rule.name !== "source")) continue;
    const quote = rule.prelude[0];
    if ((quote !== '"' && quote !== "'") || rule.prelude[rule.prelude.length - 1] !== quote) continue;
    if (rule.name === "presets") {
      const items = parseEntryList(rule.prelude).map((item) => {
        const rebased = rebaseRelative(item, childDir, parentDir, false);
        if (rebased.includes(",")) throw new SyntaxError("@presets: rebased module paths cannot contain commas; re-export from a path without commas");
        return rebased;
      });
      edits.push({ start: rule.start, end: rule.end, replacement: `@presets ${quote}${items.join(",")}${quote};` });
      continue;
    }
    // `parseEntry` trims the quoted value, so rebasing has to read the same
    // string it will: ` ./content/**` is that directive's path, spaces and all.
    const value = rule.prelude.slice(1, -1).trim();
    const exclude = rule.name === "source" && value.startsWith("!");
    const reference = exclude ? value.slice(1) : value;
    const rebased = rebaseRelative(reference, childDir, parentDir, rule.name === "source");
    if (rebased === reference) continue;
    const statement = css.slice(rule.start, rule.end);
    const string = [...statement.matchAll(STRING_OR_COMMENT_RE)].find((match) => !match[0].startsWith("/*"))!;
    const start = rule.start + string.index;
    edits.push({ start, end: start + string[0].length, replacement: `${quote}${exclude ? "!" : ""}${rebased}${quote}` });
  }
  return applyEdits(css, edits);
}

function expand(source: string, base: string, visited: Set<string>, files: string[], missing: string[], aliases: EntryColorAlias[], radius: RadiusCount, depth: number, sourceOverrides?: ReadonlyMap<string, string>, sourceFile?: string): string {
  // A preprocessor file's `//` comments are blanked before its text joins the entry's.
  const dialect = cssDialectOf(sourceFile);
  const css = dialect === "css" ? source : blankLineComments(source, dialect);
  assertEntryDirectives(css, sourceFile);
  if (depth > IMPORT_DEPTH_LIMIT) {
    // Text at the import limit still reaches parseEntry; retain its alias origins.
    for (const rule of scanTopLevelAtRules(css, false, dialect)) {
      countRadius(rule, radius, sourceFile);
      if (rule.name !== "custom" || rule.terminator !== ";") continue;
      const alias = parseCustomAlias(css, rule, sourceFile);
      if (alias) aliases.push(alias);
    }
    return css;
  }
  const edits: Edit[] = [];
  for (const rule of scanTopLevelAtRules(css, false, dialect)) {
    if (rule.name === "custom" && rule.terminator === ";") {
      const alias = parseCustomAlias(css, rule, sourceFile);
      if (alias) aliases.push(alias);
    }
    countRadius(rule, radius, sourceFile);
    if (rule.name.toLowerCase() !== "import" || (rule.terminator !== ";" && rule.terminator !== "eof")) continue;
    const path = importPreludePath(rule.prelude);
    if (path === undefined || !isFollowablePath(path)) continue;
    const file = resolve(base, path);
    if (!sourceOverrides?.has(file)) {
      try {
        if (!fs.statSync(file).isFile()) continue;
      } catch {
        missing.push(file);
        continue; // missing → stays a native @import
      }
    }
    if (visited.has(file)) {
      // A file already inlined earlier expands to nothing, like CSS's own
      // duplicate-import deduplication; this also breaks cycles.
      edits.push({ start: rule.start, end: rule.end, replacement: "" });
      continue;
    }
    visited.add(file);
    files.push(file);
    const childDir = dirname(file);
    let childCss = expand(sourceOverrides?.get(file) ?? fs.readFileSync(file, "utf8"), childDir, visited, files, missing, aliases, radius, depth + 1, sourceOverrides, file);
    const childDialect = cssDialectOf(file);
    childCss = readableAs(rebaseDirectivePaths(childCss, childDir, base, childDialect), childDialect, dialect);
    // End of file closes the child's last statement; the parent's text after it must not extend it.
    const unterminated = scanTopLevelAtRules(childCss, false, dialect).at(-1)?.terminator === "eof" || (dialect !== "indented" && leavesStatementOpen(childCss));
    edits.push({ start: rule.start, end: rule.end, replacement: unterminated ? `${childCss};` : childCss });
  }
  return applyEdits(css, edits);
}

/**
 * Recursively inline followable top-level `@import` statements so entry
 * directives declared in imported local CSS files take effect exactly as if
 * written at the import's position. Followed: an unconditional `@import` whose
 * prelude is only a quoted path or `url(…)`, resolving to an existing local
 * file relative to the importing file. Everything else (URLs, protocol paths,
 * conditional imports, missing files) stays a native `@import`.
 */
export function expandEntryImports(css: string, base: string, entryFile?: string, sourceOverrides?: ReadonlyMap<string, string>): ExpandedEntryImports {
  const files: string[] = [];
  const missing: string[] = [];
  const aliases: EntryColorAlias[] = [];
  const radius: RadiusCount = { seen: false, repeated: [] };
  const visited = new Set(entryFile ? [resolve(base, entryFile)] : []);
  try {
    const expanded = expand(css, base, visited, files, missing, aliases, radius, 0, sourceOverrides, entryFile ? resolve(base, entryFile) : undefined);
    if (radius.repeated.length) throw new EntryConfigError(radius.repeated);
    return { css: expanded, files, missing, aliases, hasRadius: radius.seen };
  } catch (error) {
    addPresetSourcesToError(error, [...files, ...missing]);
    throw error;
  }
}
