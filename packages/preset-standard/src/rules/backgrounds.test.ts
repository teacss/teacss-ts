import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("background-color (background-color / bg-color / bg)", () => {
  // full `background-color:` + `bg-color:` abbrev — parity with the `bg:` abbrev across the color grammar
  assertRule("background-color:red-06", ".background-color\\:red-06{background-color:var(--color-red-06);}");
  assertRule("bg-color:red-06", ".bg-color\\:red-06{background-color:var(--color-red-06);}");
  assertRule("bg-color:current", ".bg-color\\:current{background-color:currentColor;}");
  assertRule("bg-color:[#abc]", ".bg-color\\:\\[\\#abc\\]{background-color:#abc;}");
  assertRule("bg-color:inherit", ".bg-color\\:inherit{background-color:inherit;}");
  // `bg:inherit` stays background-color (globals not in the `bg:` position keyword set)
  assertRule("bg:inherit", ".bg\\:inherit{background-color:inherit;}");
  assertRule("background-color:red", ".background-color\\:red{background-color:red;}");
  assertRule("background-color:current", ".background-color\\:current{background-color:currentColor;}");
  assertRule("background-color:transparent", ".background-color\\:transparent{background-color:transparent;}");
  assertRule("background-color:[#abc]", ".background-color\\:\\[\\#abc\\]{background-color:#abc;}");
  assertRule("background-color:$x", ".background-color\\:\\$x{background-color:var(--x);}");
  assertRule("background-color:red-06/50", ".background-color\\:red-06\\/50{background-color:color-mix(in oklab, var(--color-red-06) 50%, transparent);}");
  assertRule("background-color:inherit", ".background-color\\:inherit{background-color:inherit;}");
  assertRule("background-color:red-13", ""); // invalid palette step → no output
  // palette: name-NN -> var(--color-name-NN)
  assertRule("bg:red-06", ".bg\\:red-06{background-color:var(--color-red-06);}");
  assertRule("bg:slate-12", ".bg\\:slate-12{background-color:var(--color-slate-12);}");
  // bare color name / keyword / hex = raw CSS value
  assertRule("bg:red", ".bg\\:red{background-color:red;}");
  assertRule("bg:transparent", ".bg\\:transparent{background-color:transparent;}");
  assertRule("bg:currentColor", ".bg\\:currentColor{background-color:currentColor;}");
  // `current` is the shorthand alias for the CSS `currentColor` keyword
  assertRule("bg:current", ".bg\\:current{background-color:currentColor;}");
  assertRule("bg:current/50", ".bg\\:current\\/50{background-color:color-mix(in oklab, currentColor 50%, transparent);}");
  // css-var shorthand `$x` -> var(--x)
  assertRule("bg:$x", ".bg\\:\\$x{background-color:var(--x);}");
  assertRule("bg:$x,red", ".bg\\:\\$x\\,red{background-color:var(--x, red);}");
  assertRule("bg:$x/50", ".bg\\:\\$x\\/50{background-color:color-mix(in oklab, var(--x) 50%, transparent);}");
  // hex passes through; the `#` in the class name is escaped
  assertRule("bg:#fff", ".bg\\:\\#fff{background-color:#fff;}");
  // opacity after a palette color
  assertRule("bg:red-06/50", ".bg\\:red-06\\/50{background-color:color-mix(in oklab, var(--color-red-06) 50%, transparent);}");
  // invalid palette reference: `red` is a known family but step 13 is absent → no output
  assertRule("bg:red-13", "");
  // arbitrary color spaces (underscore → space)
  assertRule("bg:[lab(50%_40_59.5)]", ".bg\\:\\[lab\\(50\\%_40_59\\.5\\)\\]{background-color:lab(50% 40 59.5);}");
});

describe("background-position (background-position / bg-position / bg)", () => {
  // keywords + combos (placementMap) on all three prefixes; `bg:` is overloaded (keyword → position, color → background-color)
  assertRule("bg-position:center", ".bg-position\\:center{background-position:center;}");
  assertRule("bg-position:top-left", ".bg-position\\:top-left{background-position:top left;}");
  assertRule("background-position:center", ".background-position\\:center{background-position:center;}");
  assertRule("background-position:top-left", ".background-position\\:top-left{background-position:top left;}");
  assertRule("bg:center", ".bg\\:center{background-position:center;}");
  assertRule("bg:top", ".bg\\:top{background-position:top;}");
  assertRule("bg:top-left", ".bg\\:top-left{background-position:top left;}");
  // <length-percentage> + arbitrary/$var/global
  assertRule("background-position:50%", ".background-position\\:50\\%{background-position:50%;}");
  assertRule("background-position:10px", ".background-position\\:10px{background-position:10px;}");
  assertRule("bg-position:[10px_20px]", ".bg-position\\:\\[10px_20px\\]{background-position:10px 20px;}");
  assertRule("background-position:$x", ".background-position\\:\\$x{background-position:var(--x);}");
  assertRule("background-position:inherit", ".background-position\\:inherit{background-position:inherit;}");
});

describe("background-origin / clip", () => {
  assertRule("bg-origin:border", ".bg-origin\\:border{background-origin:border-box;}");
  assertRule("bg-origin:content", ".bg-origin\\:content{background-origin:content-box;}");
  assertRule("bg-clip:border", ".bg-clip\\:border{background-clip:border-box;}");
  assertRule("bg-clip:text", ".bg-clip\\:text{background-clip:text;}");
});

describe("background-repeat", () => {
  assertRule("bg-repeat:x", ".bg-repeat\\:x{background-repeat:repeat-x;}");
  assertRule("bg-repeat:y", ".bg-repeat\\:y{background-repeat:repeat-y;}");
  assertRule("bg-repeat:both", ".bg-repeat\\:both{background-repeat:repeat;}");
  assertRule("bg-repeat:none", ".bg-repeat\\:none{background-repeat:no-repeat;}");
  assertRule("bg-repeat:space", ".bg-repeat\\:space{background-repeat:space;}");
});

describe("background-image", () => {
  assertRule("bg-image:none", ".bg-image\\:none{background-image:none;}");
  assertRule("bg-image:[url(x.png)]", ".bg-image\\:\\[url\\(x\\.png\\)\\]{background-image:url(x.png);}");
});

describe("background-attachment / blend-mode", () => {
  assertRule("bg-attach:fixed", ".bg-attach\\:fixed{background-attachment:fixed;}");
  assertRule("bg-attach:local", ".bg-attach\\:local{background-attachment:local;}");
  assertRule("bg-blend:multiply", ".bg-blend\\:multiply{background-blend-mode:multiply;}");
  assertRule("bg-blend:screen", ".bg-blend\\:screen{background-blend-mode:screen;}");
});

describe("background-size", () => {
  assertRule("bg-size:cover", ".bg-size\\:cover{background-size:cover;}");
  assertRule("bg-size:contain", ".bg-size\\:contain{background-size:contain;}");
  assertRule("bg-size:auto", ".bg-size\\:auto{background-size:auto;}");
  assertRule("bg-size:full", ".bg-size\\:full{background-size:100%;}");
  assertRule("bg-size:[200px]", ".bg-size\\:\\[200px\\]{background-size:200px;}");
});

describe("W3C: global keywords", () => {
  assertRule("bg-clip:inherit", ".bg-clip\\:inherit{background-clip:inherit;}");
  assertRule("bg-size:inherit", ".bg-size\\:inherit{background-size:inherit;}");
  assertRule("bg-repeat:inherit", ".bg-repeat\\:inherit{background-repeat:inherit;}");
});
