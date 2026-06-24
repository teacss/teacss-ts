import type { CSSEntries, CSSValueInput, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { applyColor, colorHandler, cornerMap, defineProperty, directionMap, h, makeStaticRules, notLastChildSelector, placementMap, resolveStopColor, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

// outline default-style mechanism: width-only utilities emit `outline-style: var(--T-outline-style, solid)`
// so they're visible; `outline-style:` overrides the var. @property (inherits:false) stops it inheriting;
// the default ("solid") lives in the var() fallback (universal `@property` syntax can't carry an initial-value).
const OUTLINE_STYLE_VAR = "var(--T-outline-style, solid)";
const OUTLINE_STYLE_PROP = defineProperty("--T-outline-style");

// border default-style mechanism (mirrors outline): width-side utilities emit
// `border-style: var(--T-border-style, solid)` so "width only" is visible; `border-style:` sets the
// shared --T-border-style var (and the concrete style). A single per-element var — so `border-style:`
// is the default for every width-only side (spec v00.01 §一).
const BORDER_STYLE_VAR = "var(--T-border-style, solid)";
const BORDER_STYLE_PROP = defineProperty("--T-border-style");

/**
 * Border utilities: border width/color/style, radius (rounded), outline-*, and
 * divide-*. TeaCSS colon syntax.
 *
 * Colors reuse the shared colorHandler; widths walk the spacing scale; radius
 * consumes theme.radius. No per-direction opacity CSS-var machinery (use the
 * color `/NN` form instead).
 */

// Border directions (longer logical pairs first so the regex alternation prefers them).
// Inline axis uses single-letter `s`/`e` only (de-dup — no three-letter `is`/`ie`);
// block axis keeps `bs`/`be` (no single-letter form).
const BORDER_DIRS = ["bs", "be", "x", "y", "r", "l", "t", "b", "s", "e"] as const;
const dirPattern = `(?:${BORDER_DIRS.join("|")})?`;
const reqDirPattern = `(?:${BORDER_DIRS.join("|")})`; // required direction (no all-sides empty match)
const cornerPattern = "(?:bs|be|is|ie|tl|tr|bl|br|lt|rt|lb|rb|ss|se|es|ee|x|y|r|l|t|b|s|e)?";

// Width side: width + the default-style var on each segment of `dir` (so width-only is visible).
function borderWidthStyleVar(dir: string, value: string | number): CSSEntries {
  return directionMap[dir].flatMap((i) => [
    [`border${i}-width`, value],
    [`border${i}-style`, BORDER_STYLE_VAR],
  ]);
}

// Style side: set the shared --T-border-style var + the concrete style on each segment of `dir`.
function borderStyleVarSet(dir: string, value: string): CSSEntries {
  return [["--T-border-style", value], ...directionMap[dir].map((i) => [`border${i}-style`, value] as [string, string])];
}

// ── border gradient engine ──────────────────────────────────────────────────────
// A composable gradient-border engine, mirroring the background gradient engine but
// targeting `border-image-source` (with `border-image-slice: 1` so it shows on the
// border). Independent `--T-border-gradient-*` component vars so utilities stack
// instead of overwriting — and separate from `--T-bg-gradient-*`, so a background
// gradient and a border gradient can coexist on the same element. A visible gradient
// border still needs a width: pair with `border` / `border-<n>`.
const borderGradientProps: CSSValueInput[] = [
  defineProperty("--T-border-gradient-position"),
  defineProperty("--T-border-gradient-shape"),
  defineProperty("--T-border-gradient-size"),
  defineProperty("--T-border-gradient-at"),
  defineProperty("--T-border-gradient-interp"),
  defineProperty("--T-border-gradient-from", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-border-gradient-via", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-border-gradient-to", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-border-gradient-stops"),
  defineProperty("--T-border-gradient-via-stops"),
  defineProperty("--T-border-gradient-from-position", { syntax: "<length-percentage>", initialValue: "0%" }),
  defineProperty("--T-border-gradient-via-position", { syntax: "<length-percentage>", initialValue: "50%" }),
  defineProperty("--T-border-gradient-to-position", { syntax: "<length-percentage>", initialValue: "100%" }),
];

const BG_FIRST = "var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab)";
const BG_STOPS = `var(--T-border-gradient-via-stops, ${BG_FIRST}, var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position))`;
const BG_VIA_STOPS = `${BG_FIRST}, var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position)`;

// The gradient image on the border. `slice: 1` makes the gradient fill the border box.
const borderGradientImage = (type: string): Record<string, string> => ({ "border-image-source": `${type}-gradient(var(--T-border-gradient-stops))`, "border-image-slice": "1" });

/** `/<interpolation>` → `<color-interpolation-method>`; `in` is always prepended. Default `in oklab`. */
function resolveModifier(modifier?: string): string {
  if (!modifier) return "in oklab";
  if (modifier.startsWith("[") && modifier.endsWith("]")) return modifier.slice(1, -1).replace(/_/g, " ");
  if (["longer", "shorter", "increasing", "decreasing"].includes(modifier)) return `in oklch ${modifier} hue`;
  const hue = modifier.match(/^(.+)-(longer|shorter|increasing|decreasing)$/);
  if (hue) return `in ${hue[1]} ${hue[2]} hue`;
  return `in ${modifier}`;
}

const RADIAL_SHAPE = new Set(["circle", "ellipse"]);
const RADIAL_SHAPE_SIZE = new Set(["circle", "ellipse", "closest-side", "closest-corner", "farthest-side", "farthest-corner"]);
const ANGLE_RE = /^([\d.]+)(deg|grad|rad|turn)?$/;
const isAnglePosition = (pos: string): boolean => pos[0] === "[" || ANGLE_RE.test(pos);
const isRadialPosition = (pos: string): boolean => pos[0] === "[" || RADIAL_SHAPE_SIZE.has(pos);

/** `border-linear-to:<side>` / `border-(radial|conic)-at:<pos>` → `<kw> <placement>`. */
const resolveDirective = (kw: string, val: string): string => `${kw} ${h.bracket.cssvar(val) ?? placementMap[val] ?? val.replace(/-/g, " ")}`;

/** angle geometry value: `45`→`45deg`, `30deg`/`0.5turn`→as-is, `[…]`→arbitrary. `from` prefixes the conic `from <angle>`. */
function resolveAngle(pos: string, from: boolean): string {
  if (pos[0] === "[") return h.bracket(pos) ?? "";
  const angle = pos.match(ANGLE_RE);
  if (!angle) return "";
  const deg = angle[2] ? pos : `${pos}deg`;
  return from ? `from ${deg}` : deg;
}

function borderGradientColor([, pos, raw]: string[], { theme }: RuleContext<Theme>): (CSSValueInput | string)[] | undefined {
  const asPos = h.bracket.cssvar.percent(raw);
  if (asPos != null && raw.endsWith("%")) return [{ [`--T-border-gradient-${pos}-position`]: asPos }, ...borderGradientProps];
  const color = resolveStopColor(raw, theme);
  if (!color) return;
  const css: Record<string, string> = { [`--T-border-gradient-${pos}`]: color };
  if (pos === "from" || pos === "to") css["--T-border-gradient-stops"] = BG_STOPS;
  else if (pos === "via") {
    css["--T-border-gradient-via-stops"] = BG_VIA_STOPS;
    css["--T-border-gradient-stops"] = "var(--T-border-gradient-via-stops)";
  }
  return [css, ...borderGradientProps];
}

export const borders: Rule<Theme>[] = [
  // ── border width / style / color (1:1 prefixes + `--T-border-style` default-style mechanism; no value overload, v00.01) ──
  // bare `border` → 1px all sides; `border-t`/`border-x` etc → directional 1px. Each emits width + the
  // default-style var so it's visible without a separate style utility. (No `b` abbrev.)
  ...["", ...BORDER_DIRS].map((d) => [`border${d ? `-${d}` : ""}`, [Object.fromEntries(borderWidthStyleVar(d, "1px")), BORDER_STYLE_PROP] as never] as Rule<Theme>),
  // `border-width:`/`border-t-width:` etc — spacing / px / arbitrary / $var / global; also emit the default-style var.
  [
    new RegExp(`^border(?:-(${dirPattern}))?-width:(.+)$`),
    (([, d = "", s]: string[], { theme }: RuleContext<Theme>) => {
      const width = resolveThemeVariable(theme, "spacing", s) ?? h.bracket.cssvar.global.px(s);
      return width == null ? undefined : [Object.fromEntries(borderWidthStyleVar(d, width)), BORDER_STYLE_PROP];
    }) as never,
    { autocomplete: ["border-width:<num>", "border-(x|y|t|r|b|l)-width:<num>"] },
  ],
  // `border-style:`/`border-t-style:` etc — enum keyword / arbitrary / $var / global → set the shared
  // --T-border-style var AND the concrete style. The var is the default for every width-only side.
  [
    new RegExp(`^border(?:-(${dirPattern}))?-style:(.+)$`),
    (([, d = "", s]: string[]) => {
      const val = (constants.borderStyleValues as readonly string[]).includes(s) ? s : h.bracket.cssvar.global(s);
      return val == null ? undefined : [Object.fromEntries(borderStyleVarSet(d, val)), BORDER_STYLE_PROP];
    }) as never,
    { autocomplete: ["border-style:(solid|dashed|dotted|double)", "border-(x|y|t|r|b|l)-style:(solid|dashed|dotted|double)"] },
  ],
  [new RegExp(`^border(?:-(${dirPattern}))?-color:(.+)$`), (([, d = "", v]: string[], ctx: RuleContext<Theme>) => colorHandlerForDirs(d, v, ctx)) as never, { autocomplete: ["border-color:$colors", "border-(x|y|t|r|b|l)-color:$colors"] }],
  // `border:` / `border-<dir>:` raw shorthand escape — only `[…]` / `$var` / globals resolve (single values
  // no longer dispatch; use `border-width:` / `border-style:` / `border-color:`).
  [
    /^border:(.+)$/,
    ([, v]) => {
      const out = h.bracket.cssvar.global(v);
      return out == null ? undefined : { border: out };
    },
    { autocomplete: "border:[]" },
  ],
  [
    new RegExp(`^border-(${reqDirPattern}):(.+)$`),
    (([, d, v]: string[]) => {
      const out = h.bracket.cssvar.global(v);
      return out == null ? undefined : Object.fromEntries(directionMap[d].map((i) => [`border${i}`, out]));
    }) as never,
    { autocomplete: "border-(x|y|t|r|b|l):[]" },
  ],

  // ── radius (rounded) — no `rd` abbrev ───────────────────────────────────────
  [
    new RegExp(`^rounded(?:-(${cornerPattern}))?$`),
    (([, c = ""]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const v = resolveThemeVariable(theme, "radius", "DEFAULT") ?? "0.25rem";
      return (cornerMap[c] ?? [""]).map((i) => [`border${i}-radius`, v]);
    }) as never,
    { autocomplete: ["rounded", "rounded-(t|r|b|l|tl|tr|bl|br)"] },
  ],
  [
    new RegExp(`^rounded(?:-(${cornerPattern}))?:(.+)$`),
    (([, c = "", s]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      let v: string | number | undefined;
      if (s === "full") v = "calc(infinity * 1px)";
      else if (s === "none") v = "0px";
      else v = resolveThemeVariable(theme, "radius", s) ?? h.bracket.cssvar.none.global.fraction.rem(s);
      if (v == null) return;
      return (cornerMap[c] ?? [""]).map((i) => [`border${i}-radius`, v]);
    }) as never,
    { autocomplete: ["rounded:$radius", "rounded:full", "rounded:none"] },
  ],

  // ── outline (1:1 prefixes + `--T-outline-style` default-style mechanism; no value overload, v00.01) ──
  // A width-only utility (or bare `outline`) emits `outline-style: var(--T-outline-style, solid)` so it's
  // visible; `outline-style:` sets the var (so a sibling width util picks it up). @property keeps the var
  // from inheriting; the default lives in the var() fallback.
  // bare `outline` → 1px + default style var.
  ["outline", [{ "outline-width": "1px", "outline-style": OUTLINE_STYLE_VAR }, OUTLINE_STYLE_PROP] as never],
  // outline-width: keyword (thin|medium|thick) / px / arbitrary / $var / global → width + style var.
  [
    /^outline-width:(.+)$/,
    (([, d]: string[]) => {
      const w = (constants.outlineWidthKeywords as readonly string[]).includes(d) ? d : h.bracket.cssvar.global.px(d);
      return w == null ? undefined : [{ "outline-width": w, "outline-style": OUTLINE_STYLE_VAR }, OUTLINE_STYLE_PROP];
    }) as never,
    { autocomplete: ["outline-width:<num>", "outline-width:(thin|medium|thick)"] },
  ],
  // outline-style: enum (incl. globals) / arbitrary / $var → set the --T var AND the property.
  [
    /^outline-style:(.+)$/,
    (([, s]: string[]) => {
      const v = (constants.outlineStyleValues as readonly string[]).includes(s) ? s : h.bracket.cssvar(s);
      return v == null ? undefined : [{ "--T-outline-style": v, "outline-style": v }, OUTLINE_STYLE_PROP];
    }) as never,
    { autocomplete: "outline-style:[]" },
  ],
  [/^outline-offset:(.+)$/, ([, d]) => ({ "outline-offset": h.bracket.cssvar.global.px(d) }), { autocomplete: "outline-offset:<num>" }],
  [/^outline-color:(.+)$/, colorHandler("outline-color"), { autocomplete: "outline-color:$colors" }],
  // `outline:` is the raw `outline` shorthand escape — only `[…]` / `$var` / globals resolve (others → use the longhands).
  [
    /^outline:(.+)$/,
    ([, v]) => {
      const out = h.bracket.cssvar.global(v);
      return out == null ? undefined : { outline: out };
    },
    { autocomplete: "outline:[]" },
  ],

  // ── divide (child borders, x/y) — `divide-x:`/`divide-y:` overloaded like border-<dir>: ───────
  // all-edges escapes: divide-color: / divide-style: (apply to every edge of the non-last children).
  [/^divide-color:(.+)$/, (([, v]: string[], ctx: RuleContext<Theme>) => divideColor(v, ctx)) as never, { autocomplete: "divide-color:$colors" }],
  [
    /^divide-style:(.+)$/,
    (([, s]: string[], { symbols }: RuleContext<Theme>): Record<string, string> | undefined => {
      if (!(constants.borderStyleValues as readonly string[]).includes(s)) return;
      return { [symbols.selector]: notLastChildSelector, "border-style": s };
    }) as never,
    { autocomplete: "divide-style:(solid|dashed|dotted|double)" },
  ],
  // axis width escape — `divide-x-width:`/`divide-y-width:` (px / arbitrary / $var / global).
  [
    /^divide-([xy])-width:(.+)$/,
    (([, axis, s]: string[], { symbols }: RuleContext<Theme>) => {
      let v = h.bracket.cssvar.global.px(s);
      if (v === "0") v = "0px";
      if (v == null) return;
      return divideWidth(axis, v, symbols.selector);
    }) as never,
    { autocomplete: ["divide-(x|y)-width:<num>"] },
  ],
  // bare `divide-x` / `divide-y` → 1px between children. No value overload (v00.01) — use
  // divide-(x|y)-width: / divide-color: / divide-style: for width / color / style.
  [/^divide-([xy])$/, (([, axis]: string[], { symbols }: RuleContext<Theme>) => divideWidth(axis, "1px", symbols.selector)) as never, { autocomplete: ["divide-(x|y)"] }],

  // ── border-image (source / slice / width / outset / repeat + shorthand) ──────
  // Mostly arbitrary-value territory: `[…]` (underscores → spaces) carries the multi-value forms.
  [/^border-image-source:(.+)$/, ([, s]) => ({ "border-image-source": h.bracket.cssvar.none.global(s) }), { autocomplete: ["border-image-source:none", "border-image-source:[]"] }],
  [/^border-image-slice:(.+)$/, ([, s]) => ({ "border-image-slice": h.bracket.cssvar.global.number(s) }), { autocomplete: "border-image-slice:<num>" }],
  [/^border-image-width:(.+)$/, ([, s]) => ({ "border-image-width": h.bracket.cssvar.global.number(s) }), { autocomplete: "border-image-width:<num>" }],
  [/^border-image-outset:(.+)$/, ([, s]) => ({ "border-image-outset": h.bracket.cssvar.global.number(s) }), { autocomplete: "border-image-outset:<num>" }],
  // `border-repeat:` (v00.03) — short prefix aligning with bg-repeat/mask-repeat; property stays border-image-repeat.
  ...makeStaticRules("border-repeat", constants.borderImageRepeatValues, { property: "border-image-repeat" }),
  [/^border-repeat:(.+)$/, ([, s]) => ({ "border-image-repeat": h.bracket.cssvar.global(s) }), { autocomplete: "border-repeat:[]" }],
  [/^border-image:(.+)$/, ([, s]) => ({ "border-image": h.bracket.cssvar.global(s) }), { autocomplete: "border-image:[]" }],

  // ── gradient borders (composable engine; → border-image-source + slice:1) ─────
  // Pair with a width: `border` / `border-<n>`. Geometry classes emit the image;
  // `border-from:` / `-via:` / `-to:` set the color stops (each its own component var).
  //   linear: border-linear · border-linear:45 · border-linear-to:right
  //   radial: border-radial:circle · border-radial:closest-side · border-radial-at:center
  //   conic:  border-conic:90 · border-conic-at:center      interpolation: border-linear:oklch
  [
    /^border-linear-to:([^/]+)(?:\/(.+))?$/,
    (([, side, mod]: string[]) => {
      const css: Record<string, string> = { "--T-border-gradient-position": resolveDirective("to", side), ...borderGradientImage("linear") };
      if (mod != null) css["--T-border-gradient-interp"] = resolveModifier(mod);
      return css;
    }) as never,
    { autocomplete: ["border-linear-to:(top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)"] },
  ],
  [
    /^border-(radial|conic)-at:([^/]+)(?:\/(.+))?$/,
    (([, type, pos, mod]: string[]) => {
      const css: Record<string, string> = { "--T-border-gradient-at": resolveDirective("at", pos), ...borderGradientImage(type) };
      if (mod != null) css["--T-border-gradient-interp"] = resolveModifier(mod);
      return css;
    }) as never,
    { autocomplete: ["border-(radial|conic)-at:(center|top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)"] },
  ],
  [
    /^border-(linear|radial|conic)(?::([\d.]+(?:deg|grad|rad|turn)?|\[.+?\]|[a-z][a-z0-9-]*)(?:\/(.+))?)?$/,
    (([, type, pos, mod]: string[]) => {
      const css: Record<string, string> = {};
      if (pos != null) {
        const isPos = type === "radial" ? isRadialPosition : isAnglePosition;
        if (!isPos(pos)) {
          css["--T-border-gradient-interp"] = resolveModifier(pos);
        } else if (type === "radial") {
          if (pos[0] === "[") css["--T-border-gradient-size"] = h.bracket(pos) ?? "";
          else if (RADIAL_SHAPE.has(pos)) css["--T-border-gradient-shape"] = pos;
          else css["--T-border-gradient-size"] = pos;
        } else {
          css["--T-border-gradient-position"] = resolveAngle(pos, type === "conic");
        }
      }
      if (mod != null) css["--T-border-gradient-interp"] = resolveModifier(mod);
      Object.assign(css, borderGradientImage(type));
      return css;
    }) as never,
    { autocomplete: ["border-(linear|radial|conic)", "border-(linear|radial|conic):<num>", "border-radial:(circle|ellipse|closest-side|farthest-corner)"] },
  ],
  [/^border-(from|via|to):(.+)$/, borderGradientColor as never, { autocomplete: ["border-(from|via|to):$colors"] }],
  [/^border-(from|via|to)-position:(.+)$/, (([, pos, v]: string[]) => ({ [`--T-border-gradient-${pos}-position`]: h.bracket.cssvar.percent(v) })) as never, { autocomplete: ["border-(from|via|to)-position:<percent>"] }],
];

/** Axis edges for a divide axis: x → left/right, y → top/bottom. */
const divideSides = (axis: string): string[] => (axis === "x" ? ["-left", "-right"] : ["-top", "-bottom"]);

/** divide width: set the inner axis edges' border-width on all but the last child. */
function divideWidth(axis: string, v: string | number, selector: PropertyKey) {
  return { [selector]: notLastChildSelector, ...Object.fromEntries(divideSides(axis).map((side) => [`border${side}-width`, v])) };
}

// Apply a color to one-or-more border-direction color properties.
function colorHandlerForDirs(dir: string, value: string, ctx: RuleContext<Theme>) {
  const dirs = directionMap[dir];
  if (!dirs) return;
  const out: Record<string, string> = {};
  for (const i of dirs) {
    const r = applyColor(`border${i}-color`, value, ctx.theme);
    if (r) Object.assign(out, r);
  }
  return Object.keys(out).length ? out : undefined;
}

function divideColor(value: string, ctx: RuleContext<Theme>) {
  const r = applyColor("border-color", value, ctx.theme);
  if (!r) return;
  return { [ctx.symbols.selector]: notLastChildSelector, ...r };
}
