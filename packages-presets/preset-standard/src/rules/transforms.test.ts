import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

// translate composes per-axis vars; unset axes fall back to 0.
const TR = "var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0)";
// scale composes per-axis vars too; unset axes fall back to the identity `1`.
const SC = "var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1)";
// rotate-x/-y/-z and skew-x/-y share one composable transform chain (empty fallbacks drop unset slots).
const TF = "var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,)";

describe("perspective", () => {
  // `none` keyword (static enum).
  assertRule("perspective:none", ".perspective\\:none{perspective:none;}");
  // bare number → px (incl. 0, decimals, negatives — engine emits them verbatim).
  assertRule("perspective:0", ".perspective\\:0{perspective:0px;}");
  assertRule("perspective:800", ".perspective\\:800{perspective:800px;}");
  assertRule("perspective:1.5", ".perspective\\:1\\.5{perspective:1.5px;}");
  assertRule("perspective:-100", ".perspective\\:-100{perspective:-100px;}");
  // value already carrying a unit passes through (px / rem / %, etc.).
  assertRule("perspective:800px", ".perspective\\:800px{perspective:800px;}");
  assertRule("perspective:2rem", ".perspective\\:2rem{perspective:2rem;}");
  assertRule("perspective:50%", ".perspective\\:50\\%{perspective:50%;}");
  // arbitrary `[…]` (underscores → spaces, calc allowed) and `$var`.
  assertRule("perspective:[800px]", ".perspective\\:\\[800px\\]{perspective:800px;}");
  assertRule("perspective:[50vmin]", ".perspective\\:\\[50vmin\\]{perspective:50vmin;}");
  assertRule("perspective:[calc(100px_+_1rem)]", ".perspective\\:\\[calc\\(100px_\\+_1rem\\)\\]{perspective:calc(100px + 1rem);}");
  assertRule("perspective:$x", ".perspective\\:\\$x{perspective:var(--x);}");
  // every CSS-wide global keyword.
  assertRule("perspective:inherit", ".perspective\\:inherit{perspective:inherit;}");
  assertRule("perspective:initial", ".perspective\\:initial{perspective:initial;}");
  assertRule("perspective:revert", ".perspective\\:revert{perspective:revert;}");
  assertRule("perspective:revert-layer", ".perspective\\:revert-layer{perspective:revert-layer;}");
  assertRule("perspective:unset", ".perspective\\:unset{perspective:unset;}");
  // unparseable values → nothing (bare calc must be bracketed; non-dimension words rejected).
  assertRule("perspective:foo", "");
});

describe("perspective-origin", () => {
  // placement keywords: single-edge pass through; corners expand to two values.
  assertRule("perspective-origin:top", ".perspective-origin\\:top{perspective-origin:top;}");
  assertRule("perspective-origin:bottom", ".perspective-origin\\:bottom{perspective-origin:bottom;}");
  assertRule("perspective-origin:left", ".perspective-origin\\:left{perspective-origin:left;}");
  assertRule("perspective-origin:right", ".perspective-origin\\:right{perspective-origin:right;}");
  assertRule("perspective-origin:center", ".perspective-origin\\:center{perspective-origin:center;}");
  assertRule("perspective-origin:top-left", ".perspective-origin\\:top-left{perspective-origin:top left;}");
  assertRule("perspective-origin:top-right", ".perspective-origin\\:top-right{perspective-origin:top right;}");
  assertRule("perspective-origin:bottom-left", ".perspective-origin\\:bottom-left{perspective-origin:bottom left;}");
  assertRule("perspective-origin:bottom-right", ".perspective-origin\\:bottom-right{perspective-origin:bottom right;}");
  // every CSS-wide global keyword.
  assertRule("perspective-origin:inherit", ".perspective-origin\\:inherit{perspective-origin:inherit;}");
  assertRule("perspective-origin:initial", ".perspective-origin\\:initial{perspective-origin:initial;}");
  assertRule("perspective-origin:revert", ".perspective-origin\\:revert{perspective-origin:revert;}");
  assertRule("perspective-origin:revert-layer", ".perspective-origin\\:revert-layer{perspective-origin:revert-layer;}");
  assertRule("perspective-origin:unset", ".perspective-origin\\:unset{perspective-origin:unset;}");
  // arbitrary `[…]` (underscores → spaces): lengths, keyword pairs, percentages; plus `$var`.
  assertRule("perspective-origin:[10px_20px]", ".perspective-origin\\:\\[10px_20px\\]{perspective-origin:10px 20px;}");
  assertRule("perspective-origin:[left_center]", ".perspective-origin\\:\\[left_center\\]{perspective-origin:left center;}");
  assertRule("perspective-origin:[50%_50%]", ".perspective-origin\\:\\[50\\%_50\\%\\]{perspective-origin:50% 50%;}");
  assertRule("perspective-origin:$x", ".perspective-origin\\:\\$x{perspective-origin:var(--x);}");
  // bare length / percentage is NOT a keyword → must be bracketed; junk + bare emit nothing.
  assertRule("perspective-origin:50%", "");
});

describe("transform-origin", () => {
  // placement keywords: single-edge pass through; corners expand to two values.
  assertRule("transform-origin:top", ".transform-origin\\:top{transform-origin:top;}");
  assertRule("transform-origin:bottom", ".transform-origin\\:bottom{transform-origin:bottom;}");
  assertRule("transform-origin:left", ".transform-origin\\:left{transform-origin:left;}");
  assertRule("transform-origin:right", ".transform-origin\\:right{transform-origin:right;}");
  assertRule("transform-origin:center", ".transform-origin\\:center{transform-origin:center;}");
  assertRule("transform-origin:top-left", ".transform-origin\\:top-left{transform-origin:top left;}");
  assertRule("transform-origin:top-right", ".transform-origin\\:top-right{transform-origin:top right;}");
  assertRule("transform-origin:bottom-left", ".transform-origin\\:bottom-left{transform-origin:bottom left;}");
  assertRule("transform-origin:bottom-right", ".transform-origin\\:bottom-right{transform-origin:bottom right;}");
  // every CSS-wide global keyword.
  assertRule("transform-origin:inherit", ".transform-origin\\:inherit{transform-origin:inherit;}");
  assertRule("transform-origin:initial", ".transform-origin\\:initial{transform-origin:initial;}");
  assertRule("transform-origin:revert", ".transform-origin\\:revert{transform-origin:revert;}");
  assertRule("transform-origin:revert-layer", ".transform-origin\\:revert-layer{transform-origin:revert-layer;}");
  assertRule("transform-origin:unset", ".transform-origin\\:unset{transform-origin:unset;}");
  // arbitrary `[…]` (underscores → spaces): two-value lengths, keyword pairs, percentages,
  // and the three-value form (x y z-offset); plus `$var`.
  assertRule("transform-origin:[10px_20px]", ".transform-origin\\:\\[10px_20px\\]{transform-origin:10px 20px;}");
  assertRule("transform-origin:[left_center]", ".transform-origin\\:\\[left_center\\]{transform-origin:left center;}");
  assertRule("transform-origin:[50%_50%]", ".transform-origin\\:\\[50\\%_50\\%\\]{transform-origin:50% 50%;}");
  assertRule("transform-origin:[center_top_8px]", ".transform-origin\\:\\[center_top_8px\\]{transform-origin:center top 8px;}");
  assertRule("transform-origin:$x", ".transform-origin\\:\\$x{transform-origin:var(--x);}");
  // bare length / percentage is NOT a keyword → must be bracketed; junk + bare emit nothing.
  assertRule("transform-origin:50%", "");
  // `origin:` abbrev and dash forms are not supported.
  assertRule("origin:center", "");
  assertRule("origin-top", "");
  assertRule("transform-origin-top", "");
});

describe("translate", () => {
  // composed from per-axis vars (Tailwind-style) so axes stack; unset axes → 0.
  // axis-less `translate:` sets both x and y; spacing numbers go through the scale.
  assertRule("translate:4", `.translate\\:4{--T-translate-x:calc(var(--spacing) * 4);--T-translate-y:calc(var(--spacing) * 4);translate:${TR};}`);
  assertRule("translate-x:4", `.translate-x\\:4{--T-translate-x:calc(var(--spacing) * 4);translate:${TR};}`);
  assertRule("translate-y:8", `.translate-y\\:8{--T-translate-y:calc(var(--spacing) * 8);translate:${TR};}`);
  assertRule("translate-z:2", `.translate-z\\:2{--T-translate-z:calc(var(--spacing) * 2);translate:${TR};}`);
  // negative spacing, `full` → 100%, fraction → %, arbitrary, cssvar (per axis).
  assertRule("translate-x:-4", `.translate-x\\:-4{--T-translate-x:calc(var(--spacing) * -4);translate:${TR};}`);
  assertRule("translate-y:full", `.translate-y\\:full{--T-translate-y:100%;translate:${TR};}`);
  assertRule("translate-x:1/2", `.translate-x\\:1\\/2{--T-translate-x:50%;translate:${TR};}`);
  assertRule("translate-x:[10px]", `.translate-x\\:\\[10px\\]{--T-translate-x:10px;translate:${TR};}`);
  assertRule("translate-x:$x", `.translate-x\\:\\$x{--T-translate-x:var(--x);translate:${TR};}`);
  assertRule("translate:[10px]", `.translate\\:\\[10px\\]{--T-translate-x:10px;--T-translate-y:10px;translate:${TR};}`);
  // the whole point: x and y compose instead of overwriting each other.
  assertRule(["translate-x:4", "translate-y:8"], `.translate-x\\:4{--T-translate-x:calc(var(--spacing) * 4);translate:${TR};}.translate-y\\:8{--T-translate-y:calc(var(--spacing) * 8);translate:${TR};}`);
  // `none` is single-valued (not composed); unknown bare value → nothing.
  assertRule("translate:none", ".translate\\:none{translate:none;}");
  assertRule("translate:foo", "");

  for (const narrow of ["translate-x:8", "translate-y:8"]) {
    assertMerge(["translate:4", narrow], `translate:4 ${narrow}`);
    assertMerge([narrow, "translate:4"], "translate:4");
  }
  assertMerge(["translate-x:4", "translate-x:8"], "translate-x:8");
  assertMerge(["translate-y:4", "translate-y:8"], "translate-y:8");
  assertMerge(["translate-x:4", "translate-y:8"], "translate-x:4 translate-y:8");
  assertMerge(["translate:4", "translate-z:2"], "translate:4 translate-z:2");
  assertMerge(["translate-z:2", "translate:4"], "translate-z:2 translate:4");
  assertMerge(["translate:4!", "translate-x:8"], "translate:4!");
  assertMerge(["translate-x:8", "translate:4!"], "translate:4!");
  assertMerge(["translate:4@hover", "translate-x:8"], "translate:4@hover translate-x:8");
  assertMerge(["translate-x:8@hover", "translate:4@hover"], "translate:4@hover");
});

describe("rotate", () => {
  // plain `rotate:<angle>` is a 2D rotation on the `rotate` property (none / arbitrary / cssvar / globals too).
  assertRule("rotate:45", ".rotate\\:45{rotate:45deg;}");
  assertRule("rotate:-45", ".rotate\\:-45{rotate:-45deg;}");
  assertRule("rotate:none", ".rotate\\:none{rotate:none;}");
  assertRule("rotate:[0.5turn]", ".rotate\\:\\[0\\.5turn\\]{rotate:0.5turn;}");
  assertRule("rotate:$x", ".rotate\\:\\$x{rotate:var(--x);}");
  assertRule("rotate:inherit", ".rotate\\:inherit{rotate:inherit;}");
  // axis rotations compose through the shared `transform` chain (the `rotate` property can't hold multiple axes).
  assertRule("rotate-x:90", `.rotate-x\\:90{--T-rotate-x:rotateX(90deg);transform:${TF};}`);
  assertRule("rotate-y:90", `.rotate-y\\:90{--T-rotate-y:rotateY(90deg);transform:${TF};}`);
  assertRule("rotate-z:90", `.rotate-z\\:90{--T-rotate-z:rotateZ(90deg);transform:${TF};}`);
  assertRule("rotate-x:[0.5turn]", `.rotate-x\\:\\[0\\.5turn\\]{--T-rotate-x:rotateX(0.5turn);transform:${TF};}`);
  assertRule("rotate-x:$x", `.rotate-x\\:\\$x{--T-rotate-x:rotateX(var(--x));transform:${TF};}`);
  // a global keyword on an axis rotation applies to the composed `transform` property.
  assertRule("rotate-x:inherit", ".rotate-x\\:inherit{transform:inherit;}");
  // the fix: rotate-x and rotate-y compose instead of overwriting each other.
  assertRule(["rotate-x:45", "rotate-y:30"], `.rotate-x\\:45{--T-rotate-x:rotateX(45deg);transform:${TF};}.rotate-y\\:30{--T-rotate-y:rotateY(30deg);transform:${TF};}`);
});

describe("scale", () => {
  // composed from per-axis vars (Tailwind-style) so axes stack; unset axes → 1.
  // bare number → percent (`50` = 50%); axis-less `scale:` sets both x and y.
  assertRule("scale:50", `.scale\\:50{--T-scale-x:50%;--T-scale-y:50%;scale:${SC};}`);
  assertRule("scale-x:75", `.scale-x\\:75{--T-scale-x:75%;scale:${SC};}`);
  assertRule("scale-y:75", `.scale-y\\:75{--T-scale-y:75%;scale:${SC};}`);
  assertRule("scale-z:75", `.scale-z\\:75{--T-scale-z:75%;scale:${SC};}`);
  // negative; bracket keeps the raw multiplier (no `%`); cssvar.
  assertRule("scale-x:-1", `.scale-x\\:-1{--T-scale-x:-1%;scale:${SC};}`);
  assertRule("scale:[1.5]", `.scale\\:\\[1\\.5\\]{--T-scale-x:1.5;--T-scale-y:1.5;scale:${SC};}`);
  assertRule("scale-x:[1.25]", `.scale-x\\:\\[1\\.25\\]{--T-scale-x:1.25;scale:${SC};}`);
  assertRule("scale:$x", `.scale\\:\\$x{--T-scale-x:var(--x);--T-scale-y:var(--x);scale:${SC};}`);
  // the whole point: x and y compose instead of overwriting each other.
  assertRule(["scale-x:50", "scale-y:75"], `.scale-x\\:50{--T-scale-x:50%;scale:${SC};}.scale-y\\:75{--T-scale-y:75%;scale:${SC};}`);
  // `none` and global keywords are single-valued (not composed); axis is ignored for globals.
  assertRule("scale:none", ".scale\\:none{scale:none;}");
  assertRule("scale:inherit", ".scale\\:inherit{scale:inherit;}");
  assertRule("scale-x:inherit", ".scale-x\\:inherit{scale:inherit;}");
  // unknown bare value → nothing.
  assertRule("scale:foo", "");

  for (const narrow of ["scale-x:75", "scale-y:75"]) {
    assertMerge(["scale:50", narrow], `scale:50 ${narrow}`);
    assertMerge([narrow, "scale:50"], "scale:50");
  }
  assertMerge(["scale-x:50", "scale-x:75"], "scale-x:75");
  assertMerge(["scale-y:50", "scale-y:75"], "scale-y:75");
  assertMerge(["scale-x:50", "scale-y:75"], "scale-x:50 scale-y:75");
  assertMerge(["scale:50", "scale-z:75"], "scale:50 scale-z:75");
  assertMerge(["scale-z:75", "scale:50"], "scale-z:75 scale:50");
  assertMerge(["scale:50!", "scale-y:75"], "scale:50!");
  assertMerge(["scale-y:75", "scale:50!"], "scale:50!");
  assertMerge(["scale:50@hover", "scale-y:75"], "scale:50@hover scale-y:75");
  assertMerge(["scale-y:75@hover", "scale:50@hover"], "scale:50@hover");
});

describe("skew", () => {
  // axis-less `skew:` sets both axes (skewX + skewY); `skew-x`/`-y` set one. All via the transform chain.
  assertRule("skew:6", `.skew\\:6{--T-skew-x:skewX(6deg);--T-skew-y:skewY(6deg);transform:${TF};}`);
  assertRule("skew:[0.5turn]", `.skew\\:\\[0\\.5turn\\]{--T-skew-x:skewX(0.5turn);--T-skew-y:skewY(0.5turn);transform:${TF};}`);
  assertRule("skew:$x", `.skew\\:\\$x{--T-skew-x:skewX(var(--x));--T-skew-y:skewY(var(--x));transform:${TF};}`);
  assertRule("skew-x:6", `.skew-x\\:6{--T-skew-x:skewX(6deg);transform:${TF};}`);
  assertRule("skew-y:12", `.skew-y\\:12{--T-skew-y:skewY(12deg);transform:${TF};}`);
  assertRule("skew-x:-6", `.skew-x\\:-6{--T-skew-x:skewX(-6deg);transform:${TF};}`);
  assertRule("skew-x:[0.5turn]", `.skew-x\\:\\[0\\.5turn\\]{--T-skew-x:skewX(0.5turn);transform:${TF};}`);
  // rotate axis + skew compose (shared chain) instead of overwriting.
  assertRule(["rotate-z:90", "skew-x:6"], `.rotate-z\\:90{--T-rotate-z:rotateZ(90deg);transform:${TF};}.skew-x\\:6{--T-skew-x:skewX(6deg);transform:${TF};}`);

  for (const narrow of ["skew-x:12", "skew-y:12"]) {
    assertMerge(["skew:6", narrow], `skew:6 ${narrow}`);
    assertMerge([narrow, "skew:6"], "skew:6");
  }
  assertMerge(["skew-x:6", "skew-x:12"], "skew-x:12");
  assertMerge(["skew-y:6", "skew-y:12"], "skew-y:12");
  assertMerge(["skew-x:6", "skew-y:12"], "skew-x:6 skew-y:12");
  assertMerge(["skew:6!", "skew-x:12"], "skew:6!");
  assertMerge(["skew-x:12", "skew:6!"], "skew:6!");
  assertMerge(["skew:6@hover", "skew-x:12"], "skew:6@hover skew-x:12");
  assertMerge(["skew-x:12@hover", "skew:6@hover"], "skew:6@hover");
});

describe("transform-box", () => {
  // full-name `transform-box:` prefix with short value keywords → canonical `*-box`.
  assertRule("transform-box:border", ".transform-box\\:border{transform-box:border-box;}");
  assertRule("transform-box:content", ".transform-box\\:content{transform-box:content-box;}");
  assertRule("transform-box:fill", ".transform-box\\:fill{transform-box:fill-box;}");
  assertRule("transform-box:stroke", ".transform-box\\:stroke{transform-box:stroke-box;}");
  assertRule("transform-box:view", ".transform-box\\:view{transform-box:view-box;}");
  // only the short keywords map: the canonical `*-box` value and junk emit nothing.
  assertRule("transform-box:border-box", "");
  // the old `transform:` overload no longer matches transform-box.
  assertRule("transform:border", "");
});

describe("transform-style", () => {
  // full-name `transform-style:` prefix; only two keywords, `3d` → `preserve-3d`.
  assertRule("transform-style:flat", ".transform-style\\:flat{transform-style:flat;}");
  assertRule("transform-style:3d", ".transform-style\\:3d{transform-style:preserve-3d;}");
  // the canonical `preserve-3d` value and junk emit nothing.
  assertRule("transform-style:preserve-3d", "");
  // the old `transform:` overload no longer matches transform-style.
  assertRule("transform:flat", "");
});

describe("transform (shorthand)", () => {
  // the `transform:` namespace carries only the shorthand now — transform-box / transform-style
  // moved to their own prefixes, and rotate-x/skew compose via the transform chain, not `transform:`.
  assertRule("transform:none", ".transform\\:none{transform:none;}");
  // arbitrary `[…]`: single fn, multi-fn (underscores → spaces), and a var.
  assertRule("transform:[rotate(5deg)]", ".transform\\:\\[rotate\\(5deg\\)\\]{transform:rotate(5deg);}");
  assertRule("transform:[scale(2)]", ".transform\\:\\[scale\\(2\\)\\]{transform:scale(2);}");
  assertRule("transform:[translateX(10px)_rotate(5deg)]", ".transform\\:\\[translateX\\(10px\\)_rotate\\(5deg\\)\\]{transform:translateX(10px) rotate(5deg);}");
  assertRule("transform:[var(--x)]", ".transform\\:\\[var\\(--x\\)\\]{transform:var(--x);}");
  assertRule("transform:$x", ".transform\\:\\$x{transform:var(--x);}");
  // every CSS-wide global keyword.
  assertRule("transform:inherit", ".transform\\:inherit{transform:inherit;}");
  assertRule("transform:initial", ".transform\\:initial{transform:initial;}");
  assertRule("transform:revert", ".transform\\:revert{transform:revert;}");
  assertRule("transform:revert-layer", ".transform\\:revert-layer{transform:revert-layer;}");
  assertRule("transform:unset", ".transform\\:unset{transform:unset;}");
  // a bare function (must be bracketed) and junk emit nothing; the moved
  // transform-box / transform-style utilities no longer match the `transform:` namespace.
  assertRule("transform:rotate(5deg)", "");
});

describe("zoom", () => {
  // keyword values (static).
  assertRule("zoom:normal", ".zoom\\:normal{zoom:normal;}");
  assertRule("zoom:reset", ".zoom\\:reset{zoom:reset;}");
  // bare number → `<n>%` (incl. 0, decimals, negatives — emitted verbatim).
  assertRule("zoom:0", ".zoom\\:0{zoom:0%;}");
  assertRule("zoom:50", ".zoom\\:50{zoom:50%;}");
  assertRule("zoom:100", ".zoom\\:100{zoom:100%;}");
  assertRule("zoom:150", ".zoom\\:150{zoom:150%;}");
  assertRule("zoom:1.5", ".zoom\\:1\\.5{zoom:1.5%;}");
  assertRule("zoom:-50", ".zoom\\:-50{zoom:-50%;}");
  // arbitrary `[…]`: a bare ratio keeps no `%` (multiplier form); explicit `%` passes through. Plus `$var`.
  assertRule("zoom:[2]", ".zoom\\:\\[2\\]{zoom:2;}");
  assertRule("zoom:[1.5]", ".zoom\\:\\[1\\.5\\]{zoom:1.5;}");
  assertRule("zoom:[150%]", ".zoom\\:\\[150\\%\\]{zoom:150%;}");
  assertRule("zoom:$x", ".zoom\\:\\$x{zoom:var(--x);}");
  // every CSS-wide global keyword.
  assertRule("zoom:inherit", ".zoom\\:inherit{zoom:inherit;}");
  assertRule("zoom:initial", ".zoom\\:initial{zoom:initial;}");
  assertRule("zoom:revert", ".zoom\\:revert{zoom:revert;}");
  assertRule("zoom:revert-layer", ".zoom\\:revert-layer{zoom:revert-layer;}");
  assertRule("zoom:unset", ".zoom\\:unset{zoom:unset;}");
  // junk / near-miss / bare / dash forms emit nothing.
  assertRule("zoom:foo", "");
  assertRule("zoom-50", "");
});

describe("W3C: translate global keywords (no doubling)", () => {
  assertRule("translate:inherit", ".translate\\:inherit{translate:inherit;}");
  assertRule("translate:[inherit]", ".translate\\:\\[inherit\\]{translate:inherit;}");
});

describe("backface-visibility (backface-vis)", () => {
  // The canonical prefix is `backface-vis:`. W3C values: `visible | hidden`.
  assertRule("backface-vis:visible", ".backface-vis\\:visible{backface-visibility:visible;}");
  assertRule("backface-vis:hidden", ".backface-vis\\:hidden{backface-visibility:hidden;}");
  // global keywords + arbitrary `[…]` / `$var` escape hatch (via the fallback rule).
  assertRule("backface-vis:inherit", ".backface-vis\\:inherit{backface-visibility:inherit;}");
  assertRule("backface-vis:unset", ".backface-vis\\:unset{backface-visibility:unset;}");
  assertRule("backface-vis:$x", ".backface-vis\\:\\$x{backface-visibility:var(--x);}");
  assertRule("backface-vis:[visible]", ".backface-vis\\:\\[visible\\]{backface-visibility:visible;}");
  // unknown bare value → nothing.
  assertRule("backface-vis:foo", "");
  // the full CSS name `backface-visibility:` is NOT a prefix, and the old ad-hoc
  // `backface` prefix is gone — both removed forms emit nothing for any value.
  assertRule("backface-visibility:hidden", "");
  assertRule("backface:hidden", "");
});

describe("offset-path (CSS Motion Path)", () => {
  // W3C `none | <ray()> | <url> | <basic-shape> | <coord-box>`
  assertRule("offset-path:none", ".offset-path\\:none{offset-path:none;}");
  assertRule("offset-path:[ray(45deg)]", ".offset-path\\:\\[ray\\(45deg\\)\\]{offset-path:ray(45deg);}");
  assertRule("offset-path:[circle(50%)]", ".offset-path\\:\\[circle\\(50\\%\\)\\]{offset-path:circle(50%);}");
  // coord-box keyword via raw passthrough
  assertRule("offset-path:border-box", ".offset-path\\:border-box{offset-path:border-box;}");
  // path("...") needs a quoted string — only via $var
  assertRule("offset-path:$x", ".offset-path\\:\\$x{offset-path:var(--x);}");
  assertRule("offset-path:inherit", ".offset-path\\:inherit{offset-path:inherit;}");
  assertRule("offset-path:initial", ".offset-path\\:initial{offset-path:initial;}");
  assertRule("offset-path:revert", ".offset-path\\:revert{offset-path:revert;}");
  assertRule("offset-path:revert-layer", ".offset-path\\:revert-layer{offset-path:revert-layer;}");
  assertRule("offset-path:unset", ".offset-path\\:unset{offset-path:unset;}");
});

describe("offset-distance", () => {
  // W3C `<length-percentage>`; bare number → rem; `%` passes through
  assertRule("offset-distance:0", ".offset-distance\\:0{offset-distance:0;}");
  assertRule("offset-distance:10", ".offset-distance\\:10{offset-distance:2.5rem;}");
  assertRule("offset-distance:50%", ".offset-distance\\:50\\%{offset-distance:50%;}");
  assertRule("offset-distance:100%", ".offset-distance\\:100\\%{offset-distance:100%;}");
  assertRule("offset-distance:[10px]", ".offset-distance\\:\\[10px\\]{offset-distance:10px;}");
  assertRule("offset-distance:$x", ".offset-distance\\:\\$x{offset-distance:var(--x);}");
  assertRule("offset-distance:inherit", ".offset-distance\\:inherit{offset-distance:inherit;}");
  assertRule("offset-distance:unset", ".offset-distance\\:unset{offset-distance:unset;}");
});

describe("offset-rotate", () => {
  // W3C `[auto|reverse] || <angle>`
  assertRule("offset-rotate:auto", ".offset-rotate\\:auto{offset-rotate:auto;}");
  assertRule("offset-rotate:reverse", ".offset-rotate\\:reverse{offset-rotate:reverse;}");
  assertRule("offset-rotate:90deg", ".offset-rotate\\:90deg{offset-rotate:90deg;}");
  assertRule("offset-rotate:[auto_90deg]", ".offset-rotate\\:\\[auto_90deg\\]{offset-rotate:auto 90deg;}");
  assertRule("offset-rotate:$x", ".offset-rotate\\:\\$x{offset-rotate:var(--x);}");
  assertRule("offset-rotate:inherit", ".offset-rotate\\:inherit{offset-rotate:inherit;}");
  assertRule("offset-rotate:unset", ".offset-rotate\\:unset{offset-rotate:unset;}");
});

describe("offset-anchor", () => {
  // W3C `auto | <position>`
  assertRule("offset-anchor:auto", ".offset-anchor\\:auto{offset-anchor:auto;}");
  assertRule("offset-anchor:center", ".offset-anchor\\:center{offset-anchor:center;}");
  assertRule("offset-anchor:[top_left]", ".offset-anchor\\:\\[top_left\\]{offset-anchor:top left;}");
  assertRule("offset-anchor:$x", ".offset-anchor\\:\\$x{offset-anchor:var(--x);}");
  assertRule("offset-anchor:inherit", ".offset-anchor\\:inherit{offset-anchor:inherit;}");
  assertRule("offset-anchor:unset", ".offset-anchor\\:unset{offset-anchor:unset;}");
});

describe("offset-position", () => {
  // W3C `normal | auto | <position>`
  assertRule("offset-position:normal", ".offset-position\\:normal{offset-position:normal;}");
  assertRule("offset-position:auto", ".offset-position\\:auto{offset-position:auto;}");
  assertRule("offset-position:[top_left]", ".offset-position\\:\\[top_left\\]{offset-position:top left;}");
  assertRule("offset-position:$x", ".offset-position\\:\\$x{offset-position:var(--x);}");
  assertRule("offset-position:inherit", ".offset-position\\:inherit{offset-position:inherit;}");
  assertRule("offset-position:unset", ".offset-position\\:unset{offset-position:unset;}");
});
