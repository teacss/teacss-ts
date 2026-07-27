import fs from "node:fs";
import path from "node:path";

const CONVENTIONAL_ENTRIES = ["index.css", "src/index.css"] as const;
const AT_RULE_NAME_CHARACTER = /[\w-]/;

function skipComment(css: string, start: number): number {
  const close = css.indexOf("*/", start + 2);
  return close < 0 ? css.length : close + 2;
}

function skipString(css: string, start: number): number {
  const quote = css[start];
  for (let index = start + 1; index < css.length; index++) {
    if (css[index] === "\\") index++;
    else if (css[index] === quote) return index + 1;
  }
  return css.length;
}

function hasOnlyTrivia(css: string, start: number, end: number): boolean {
  for (let index = start; index < end; index++) {
    if (/\s/.test(css[index])) continue;
    if (css[index] === "/" && css[index + 1] === "*") {
      index = skipComment(css, index) - 1;
      continue;
    }
    return false;
  }
  return true;
}

/** Match the same empty, non-block, top-level `@teacss` entry directive as config. */
export function hasTeacssDirective(css: string): boolean {
  let depth = 0;

  scanCss: for (let index = 0; index < css.length; index++) {
    if (css[index] === "/" && css[index + 1] === "*") {
      index = skipComment(css, index) - 1;
      continue;
    }
    if (css[index] === '"' || css[index] === "'") {
      index = skipString(css, index) - 1;
      continue;
    }
    if (css[index] === "{") {
      depth++;
      continue;
    }
    if (css[index] === "}") {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (depth !== 0 || css[index] !== "@") continue;

    const atRuleStart = index;
    let nameEnd = atRuleStart + 1;
    while (AT_RULE_NAME_CHARACTER.test(css[nameEnd] ?? "")) nameEnd++;
    if (nameEnd === atRuleStart + 1) continue;

    const name = css.slice(atRuleStart + 1, nameEnd);
    const closers: string[] = [];
    for (let cursor = nameEnd; cursor < css.length; cursor++) {
      if (css[cursor] === "/" && css[cursor + 1] === "*") {
        cursor = skipComment(css, cursor) - 1;
        continue;
      }
      if (css[cursor] === '"' || css[cursor] === "'") {
        cursor = skipString(css, cursor) - 1;
        continue;
      }
      if (css[cursor] === "(") {
        closers.push(")");
        continue;
      }
      if (css[cursor] === "[") {
        closers.push("]");
        continue;
      }
      if (css[cursor] === closers.at(-1)) {
        closers.pop();
        continue;
      }
      if (closers.length === 0 && css[cursor] === ";") {
        if (name === "teacss" && hasOnlyTrivia(css, nameEnd, cursor)) return true;
        index = cursor;
        continue scanCss;
      }
      if (closers.length === 0 && (css[cursor] === "{" || css[cursor] === "}")) {
        index = cursor - 1;
        continue scanCss;
      }
    }

    return name === "teacss" && hasOnlyTrivia(css, nameEnd, css.length);
  }

  return false;
}

/** Resolve `package.json#teacss.entry` even when its target does not exist yet. */
export function getCustomEntryCandidate(directory: string): string | undefined {
  try {
    const manifest = JSON.parse(fs.readFileSync(path.join(directory, "package.json"), "utf8"));
    const entry = manifest?.teacss?.entry;
    return typeof entry === "string" && entry ? path.resolve(directory, entry) : undefined;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

/** Find an entry with the same override → convention priority as `@teacss/config`. */
export function findTeacssEntry(directory: string, options?: { customEntry?: string }): string | undefined {
  const customEntry = options ? options.customEntry : getCustomEntryCandidate(directory);
  if (customEntry && fs.existsSync(customEntry) && fs.statSync(customEntry).isFile()) return customEntry;

  for (const relativeEntry of CONVENTIONAL_ENTRIES) {
    const entry = path.join(directory, relativeEntry);
    if (!fs.existsSync(entry) || !fs.statSync(entry).isFile()) continue;
    if (hasTeacssDirective(fs.readFileSync(entry, "utf8"))) return entry;
  }

  return undefined;
}

function isInside(directory: string, file: string): boolean {
  const relative = path.relative(directory, file);
  return relative === "" || (!relative.startsWith(`..${path.sep}`) && relative !== ".." && !path.isAbsolute(relative));
}

/** Escape a literal path for VS Code's glob-pattern grammar. */
export function escapeGlobPattern(value: string): string {
  return [...value]
    .map((character) => {
      if (character === "*") return "[*]";
      if (character === "?") return "[?]";
      if (character === "[") return "[[]";
      if (character === "]") return "[]]";
      if (character === "{") return "[{]";
      if (character === "}") return "[}]";
      return character;
    })
    .join("");
}

/** Search document ancestors up to the closest containing workspace root. */
export function findClosestTeacssEntry(file: string, workspaceRoots: readonly string[]): string | undefined {
  const boundary = workspaceRoots
    .map((root) => path.normalize(root))
    .filter((root) => isInside(root, file))
    .sort((first, second) => second.length - first.length)[0];
  if (!boundary) return undefined;

  let directory = path.dirname(file);
  while (isInside(boundary, directory)) {
    const entry = findTeacssEntry(directory);
    if (entry) return entry;
    if (directory === boundary) break;
    directory = path.dirname(directory);
  }

  return undefined;
}
