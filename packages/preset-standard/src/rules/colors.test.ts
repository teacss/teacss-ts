import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("colors (#13)", () => {
  // palette: name-NN -> var(--color-name-NN)
  assertRule("bg:red-06", ".bg\\:red-06{background-color:var(--color-red-06);}");
  assertRule("c:slate-12", ".c\\:slate-12{color:var(--color-slate-12);}");

  // bare color name / keyword / hex = raw CSS value
  assertRule("c:red", ".c\\:red{color:red;}");
  assertRule("c:transparent", ".c\\:transparent{color:transparent;}");
  assertRule("c:currentColor", ".c\\:currentColor{color:currentColor;}");
  // `current` is the shorthand alias for the CSS `currentColor` keyword
  assertRule("c:current", ".c\\:current{color:currentColor;}");
  assertRule("bg:current", ".bg\\:current{background-color:currentColor;}");
  assertRule("c:current/50", ".c\\:current\\/50{color:color-mix(in oklab, currentColor 50%, transparent);}");

  // css-var shorthand `$x` -> var(--x) (family-wide)
  assertRule("c:$x", ".c\\:\\$x{color:var(--x);}");
  assertRule("bg:$x", ".bg\\:\\$x{background-color:var(--x);}");
  assertRule("c:$x,red", ".c\\:\\$x\\,red{color:var(--x, red);}");
  assertRule("c:$x/50", ".c\\:\\$x\\/50{color:color-mix(in oklab, var(--x) 50%, transparent);}");
  // hex passes through as a raw value; the `#` in the class name is escaped (#04)
  assertRule("c:#fff", ".c\\:\\#fff{color:#fff;}");

  // opacity after a palette color
  assertRule("bg:red-06/50", ".bg\\:red-06\\/50{background-color:color-mix(in oklab, var(--color-red-06) 50%, transparent);}");

  // invalid palette reference: `red` is a known family but step 13 is absent → no output
  assertRule("c:red-13", "");
});

describe("W3C: arbitrary color spaces (underscore → space)", () => {
  assertRule("c:[oklch(0.7_0.1_200)]", ".c\\:\\[oklch\\(0\\.7_0\\.1_200\\)\\]{color:oklch(0.7 0.1 200);}");
  assertRule("bg:[lab(50%_40_59.5)]", ".bg\\:\\[lab\\(50\\%_40_59\\.5\\)\\]{background-color:lab(50% 40 59.5);}");
});
