export { consumeCssEscape, consumeCssIdentifier, consumeCssName, decodeCssIdentifier, isCssIdentifier, isCssNameCharacter, isCssNameStartCharacter, isCssWhitespace } from "@teacss/core";

/** Lower-cases A–Z only: CSS keywords compare ASCII case-insensitively, so U+212A KELVIN SIGN is not `k`. */
export function toAsciiLowerCase(value: string): string {
  return value.replace(/[A-Z]+/g, (letters) => letters.toLowerCase());
}
