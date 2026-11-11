function regexEnd(source: string, start: number, limit: number): number | undefined {
  let characterClass = false;
  for (let index = start + 1; index < limit; index++) {
    const char = source[index];
    if (char === "\n" || char === "\r") return;
    if (char === "\\") index++;
    else if (char === "[") characterClass = true;
    else if (char === "]") characterClass = false;
    else if (char === "/" && !characterClass) return index;
  }
}

/** Quoted markup attributes contain CSS escapes, not JavaScript escapes. */
export function isMarkupAttribute(source: string, start: number): boolean {
  let previous = start - 1;
  while (previous >= 0 && /\s/.test(source[previous])) previous--;
  if (source[previous] !== "=") return false;
  for (let tag = source.lastIndexOf("<", start); tag >= 0; tag = tag > 0 ? source.lastIndexOf("<", tag - 1) : -1) {
    if (!/^<[\w][\w.:-]*(?=[\s/>])/.test(source.slice(tag))) continue;
    let braces = 0;
    let quote = "";
    let closed = false;
    for (let index = tag + 1; index < start; index++) {
      const char = source[index];
      if (quote) {
        if (char === "\\" && braces) index++;
        else if (char === quote) quote = "";
      } else if (braces && char === "/" && source[index + 1] === "*") {
        const end = source.indexOf("*/", index + 2);
        if (end < 0 || end >= start) return false;
        index = end + 1;
      } else if (braces && char === "/" && source[index + 1] === "/") {
        while (index + 1 < start && !/[\r\n]/.test(source[index + 1])) index++;
      } else if (braces && char === "/" && /(?:[({[=,:;!?&|]|\b(?:return|throw|case|yield))\s*$/.test(source.slice(tag, index))) {
        index = regexEnd(source, index, start) ?? index;
      } else if (char === '"' || char === "'" || char === "`") quote = char;
      else if (char === "{") braces++;
      else if (char === "}") braces--;
      else if (char === ">" && braces === 0) {
        closed = true;
        break;
      }
    }
    if (!closed && !quote && braces === 0) return true;
    // A completed outer tag cannot own this attribute.
    if (closed) return false;
  }
  return false;
}

export function isJavaScriptLiteral(source: string, start: number, id: string): boolean {
  if (isMarkupAttribute(source, start)) return false;
  if (source[start] === "`" && /\bString\s*\.\s*raw\s*$/.test(source.slice(0, start))) return false;
  if (/\.(?:[cm]?[jt]sx?|astro|vue|svelte)(?:[?#]|$)/i.test(id)) return true;
  // HTML script contents have the same string semantics as a JS module.
  const before = source.slice(0, start);
  return /<script\b[^>]*>/i.test(before) && before.toLowerCase().lastIndexOf("<script") > before.toLowerCase().lastIndexOf("</script");
}

const escapes: Record<string, string> = { b: "\b", f: "\f", n: "\n", r: "\r", t: "\t", v: "\v", "0": "\0" };
const lowSurrogateEscapeRE = /^\\u(d[c-f][\da-f]{2})$/i;

export function hasTemplateExpressions(body: string): boolean {
  for (let index = 0; index < body.length; index++) {
    if (body[index] === "\\") index++;
    else if (body[index] === "$" && body[index + 1] === "{") return true;
  }
  return false;
}

/** Decode a static JS string without evaluating source or interpreting CSS escapes twice. */
export function decodeJavaScriptLiteral(body: string, quote: string): string | undefined {
  let result = "";
  for (let index = 0; index < body.length; index++) {
    let char = body[index];
    if (quote === "`" && char === "$" && body[index + 1] === "{") return;
    if (char !== "\\") {
      result += char;
      continue;
    }
    char = body[++index];
    if (char == null || /[1-9]/.test(char) || (char === "0" && /\d/.test(body[index + 1] ?? ""))) return;
    if (char === "\r" || char === "\n" || char === "\u2028" || char === "\u2029") {
      if (char === "\r" && body[index + 1] === "\n") index++;
    } else if (char === "x" || char === "u") {
      const braced = char === "u" && body[index + 1] === "{";
      const from = index + (braced ? 2 : 1);
      const end = braced ? body.indexOf("}", from) : from + (char === "x" ? 2 : 4);
      const digits = body.slice(from, end);
      if (end < from || (!braced && end > body.length) || !/^[\da-f]+$/i.test(digits)) return;
      let value = Number.parseInt(digits, 16);
      index = end - (braced ? 0 : 1);
      // A high surrogate escape pairs with the low surrogate escape right after it.
      const low = !braced && value >= 0xd800 && value <= 0xdbff ? lowSurrogateEscapeRE.exec(body.slice(index + 1, index + 7)) : null;
      if (low) {
        value = 0x10000 + ((value - 0xd800) << 10) + (Number.parseInt(low[1], 16) - 0xdc00);
        index += 6;
      }
      // teacss-rs cannot hold a lone surrogate, so such a literal stays the host's.
      if (value > 0x10ffff || (value >= 0xd800 && value <= 0xdfff)) return;
      result += String.fromCodePoint(value);
    } else result += Object.hasOwn(escapes, char) ? escapes[char] : char;
  }
  return result;
}

/** Kept unknown classes must remain valid within their original JS quote. */
export function encodeJavaScriptLiteral(value: string, quote: string): string {
  let encoded = JSON.stringify(value).slice(1, -1);
  if (quote !== '"') encoded = encoded.replaceAll(quote, `\\${quote}`);
  if (quote === "`") encoded = encoded.replaceAll("${", "\\${");
  return encoded;
}
