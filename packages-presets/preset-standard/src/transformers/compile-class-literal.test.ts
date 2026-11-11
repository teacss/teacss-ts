import { expect, it } from "bun:test";
import { decodeJavaScriptLiteral } from "./compile-class-literal";

it("decodes a surrogate pair escape to one character", () => {
  expect(decodeJavaScriptLiteral("a\\uD83D\\uDE00b", '"')).toBe("a\u{1F600}b");
  expect(decodeJavaScriptLiteral("\\u{1F600}", '"')).toBe("\u{1F600}");
});

it("leaves a literal with a lone surrogate escape to the host", () => {
  for (const lone of ["\\uD83D", "\\uD83Dx", "\\uDE00", "\\uD83D\\u0041", "\\uDE00\\uD83D", "\\u{D83D}\\u{DE00}"]) expect([lone, decodeJavaScriptLiteral(lone, '"')]).toEqual([lone, undefined]);
});

it("takes hex digits only in hex escapes", () => {
  for (const bad of ["\\x+f", "\\u{+41}", "\\u+041", "\\u{}", "\\u{110000}"]) expect([bad, decodeJavaScriptLiteral(bad, '"')]).toEqual([bad, undefined]);
  expect(decodeJavaScriptLiteral("\\x41B\\u{43}", '"')).toBe("ABC");
});
