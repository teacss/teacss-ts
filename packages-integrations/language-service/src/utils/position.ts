import path from "node:path";
import { fileURLToPath } from "node:url";
import { searchAttrKey } from "@teacss/autocomplete";

export { getMatchedPositionsFromCode } from "../match-positions";

/** Convert a document URI to a filesystem path, tolerating non-file URIs. */
export function uriToFsPath(uri: string): string {
  try {
    return fileURLToPath(uri);
  } catch {
    try {
      const url = new URL(uri);
      if (url.protocol === "file:") return uri;
      return decodeURIComponent(url.pathname.replace(/^\/([a-z]:)/i, "$1"));
    } catch {
      return uri;
    }
  }
}

const styleTagsRe = /<style[^>]*>[\s\S]*?(?:<\/style>|<\/>|$)/g;
const closingStyleTagRe = /(?:<\/style>|<\/>)$/;
const pugTemplateRe = /<template\b[^>]*\slang\s*=\s*(?:'pug'|"pug")[^>]*>/i;

export function shouldProvideAutocomplete(code: string, id: string, offset: number) {
  const isSfcLike = id.match(/\.(svelte|vue|astro|marko)$/);

  const isPugVue = isSfcLike && isVueWithPug(code, id);
  if (isPugVue) {
    const codeBeforeCursor = code.slice(0, offset);
    if (/\.$/.test(codeBeforeCursor) || /\.\S+$/.test(codeBeforeCursor)) {
      return true;
    }
  }

  // Whole-document CSS hosts (and `@apply` files) always complete; for every
  // other host the attribute/start-tag checks below decide, otherwise the
  // strict setting is a no-op outside SFCs.
  const isInStyleTag = isSfcLike
    ? [...code.matchAll(styleTagsRe)].some((match) => {
        const start = match.index;
        const end = start + match[0].length;
        const isUnclosedAtEnd = end === code.length && !closingStyleTagRe.test(match[0]);
        return offset > start && (offset < end || (isUnclosedAtEnd && offset === end));
      })
    : /\.(?:css|scss|sass|less|styl(?:us)?|pcss|postcss)$/i.test(id);

  if (isInStyleTag) return true;
  if (searchAttrKey(code, offset) !== undefined) return true;

  const codeStripStrings = code.slice(offset).replace(/"[^"]*"|\{[^}]*\}|'[^']*'/g, "");

  const isInStartTag = /^[^<>]*>/.test(codeStripStrings);

  return isInStartTag;
}

export function isVueWithPug(code: string, id: string): boolean {
  return id.endsWith(".vue") && pugTemplateRe.test(code);
}

export function isSubdir(parent: string, child: string): boolean {
  const relative = path.relative(parent, child);
  return relative !== "" && relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}
