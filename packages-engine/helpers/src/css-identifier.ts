function isAsciiLetter(character: string | undefined): boolean {
  if (character == null) return false;
  const code = character.charCodeAt(0);
  return (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
}

function isAsciiDigit(character: string | undefined): boolean {
  if (character == null) return false;
  const code = character.charCodeAt(0);
  return code >= 48 && code <= 57;
}

function isAsciiHexDigit(character: string | undefined): boolean {
  if (character == null) return false;
  const code = character.charCodeAt(0);
  return (code >= 48 && code <= 57) || (code >= 65 && code <= 70) || (code >= 97 && code <= 102);
}

export function isCssWhitespace(character: string | undefined): boolean {
  return character === " " || character === "\t" || character === "\n" || character === "\r" || character === "\f";
}

export function isCssNameStartCharacter(character: string | undefined): boolean {
  return character != null && (character === "_" || isAsciiLetter(character) || character.charCodeAt(0) >= 0x80);
}

export function isCssNameCharacter(character: string | undefined): boolean {
  return character != null && (character === "-" || isAsciiDigit(character) || isCssNameStartCharacter(character));
}

export function consumeCssEscape(value: string, start: number): number | undefined {
  let cursor = start + 1;
  if (cursor >= value.length || value[cursor] === "\n" || value[cursor] === "\r" || value[cursor] === "\f") return;
  if (!isAsciiHexDigit(value[cursor])) return cursor + 1;

  let digits = 0;
  while (cursor < value.length && digits < 6 && isAsciiHexDigit(value[cursor])) {
    cursor++;
    digits++;
  }
  if (value[cursor] === "\r" && value[cursor + 1] === "\n") return cursor + 2;
  return isCssWhitespace(value[cursor]) ? cursor + 1 : cursor;
}

export function consumeCssName(value: string, start: number): number {
  let cursor = start;
  while (cursor < value.length) {
    if (isCssNameCharacter(value[cursor])) {
      cursor++;
      continue;
    }
    if (value[cursor] !== "\\") break;
    const next = consumeCssEscape(value, cursor);
    if (next == null) break;
    cursor = next;
  }
  return cursor;
}

function startsCssIdentifier(value: string, index = 0): boolean {
  if (isCssNameStartCharacter(value[index])) return true;
  if (value[index] === "\\") return consumeCssEscape(value, index) != null;
  if (value[index] !== "-") return false;
  return value[index + 1] === "-" || isCssNameStartCharacter(value[index + 1]) || (value[index + 1] === "\\" && consumeCssEscape(value, index + 1) != null);
}

export function consumeCssIdentifier(value: string, index = 0): number | undefined {
  if (!startsCssIdentifier(value, index)) return;
  return consumeCssName(value, index);
}

export function isCssIdentifier(value: string): boolean {
  return consumeCssIdentifier(value) === value.length;
}

/** Decode CSS identifier escapes so equivalent spellings share one identity. */
export function decodeCssIdentifier(value: string): string {
  let decoded = "";
  for (let index = 0; index < value.length; ) {
    if (value[index] !== "\\") {
      decoded += value[index];
      index++;
      continue;
    }

    index++;
    if (index >= value.length) break;
    if (!isAsciiHexDigit(value[index])) {
      decoded += value[index];
      index++;
      continue;
    }

    const hexStart = index;
    while (index < value.length && index - hexStart < 6 && isAsciiHexDigit(value[index])) index++;
    const codePoint = Number.parseInt(value.slice(hexStart, index), 16);
    decoded += codePoint === 0 || codePoint > 0x10ffff || (codePoint >= 0xd800 && codePoint <= 0xdfff) ? "�" : String.fromCodePoint(codePoint);
    if (value[index] === "\r" && value[index + 1] === "\n") index += 2;
    else if (isCssWhitespace(value[index])) index++;
  }
  return decoded;
}
