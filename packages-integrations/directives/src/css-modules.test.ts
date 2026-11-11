import { expect, test } from "bun:test";
import { globalizeModuleContext } from "./css-modules";

const output = (css: string) => globalizeModuleContext(css, "a.module.css", true);

test("a plus keeps the whitespace calc() needs", () => {
  for (const [css, expected] of [
    [".a{width:calc(1px + 2px)}", ":global(.a){width:calc(1px + 2px)}"],
    [".a{width:calc(var(--a) + var(--b))}", ":global(.a){width:calc(var(--a) + var(--b))}"],
    [".a{width:calc(1px  +  2px)}", ":global(.a){width:calc(1px + 2px)}"],
    [".a{margin:+1px -2px}", ":global(.a){margin:+1px -2px}"],
  ]) {
    expect([css, output(css)]).toEqual([css, expected]);
  }
});

test("a unicode-range stays one token", () => {
  for (const css of ["@font-face{unicode-range:U+0020-007E}", "@font-face{unicode-range:U+4??,u+0025-00FF}"]) expect(output(css)).toBe(css);
});
