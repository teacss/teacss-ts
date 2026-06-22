import type { CSSEntries, Rule, RuleContext } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { applyColor, colorHandler, cornerMap, defineProperty, directionMap, h, isDefiniteColor, makeStaticRules, notLastChildSelector, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

// outline default-style mechanism: width-only utilities emit `outline-style: var(--T-outline-style, solid)`
// so they're visible; `outline-style:` overrides the var. @property (inherits:false) stops it inheriting;
// the default ("solid") lives in the var() fallback (universal `@property` syntax can't carry an initial-value).
const OUTLINE_STYLE_VAR = "var(--T-outline-style, solid)";
const OUTLINE_STYLE_PROP = defineProperty("--T-outline-style");

/**
 * Border utilities: border width/color/style, radius (rounded), outline-*, and
 * divide-*. TeaCSS colon syntax.
 *
 * Colors reuse the shared colorHandler; widths walk the spacing scale; radius
 * consumes theme.radius. No per-direction opacity CSS-var machinery (use the
 * color `/NN` form instead).
 */

// Border directions (longer logical pairs first so the regex alternation prefers them).
const BORDER_DIRS = ["bs", "be", "is", "ie", "x", "y", "r", "l", "t", "b", "s", "e"] as const;
const dirPattern = `(?:${BORDER_DIRS.join("|")})?`;
const reqDirPattern = `(?:${BORDER_DIRS.join("|")})`; // required direction (no all-sides empty match)
const cornerPattern = "(?:bs|be|is|ie|tl|tr|bl|br|lt|rt|lb|rb|ss|se|es|ee|x|y|r|l|t|b|s|e)?";

// `border:` is the overloaded shorthand — only definite values dispatch; `$x`/`[…]`/globals are
// ambiguous (width vs color vs style) → nothing; use the explicit `border-width:` / `border-color:` / `border-style:`.
const isAmbiguous = (v: string) => v[0] === "$" || v[0] === "[" || (globalKeywords as readonly string[]).includes(v);

function borderWidth(dir: string, value: string | number): CSSEntries {
  return directionMap[dir].map((i) => [`border${i}-width`, value]);
}

function borderStyle(dir: string, value: string | number): CSSEntries {
  return directionMap[dir].map((i) => [`border${i}-style`, value]);
}

// `border:` / `border-<dir>:` overloaded shorthand — only definite values dispatch:
// number/spacing → border-width, style keyword → border-style, definite color → border-color.
// Ambiguous (`$x`/`[…]`/globals) → nothing; use the explicit `border-<dir>-width|color|style:`.
function borderShorthand(dir: string, v: string, ctx: RuleContext<Theme>): CSSEntries | Record<string, string> | undefined {
  if (isAmbiguous(v)) return undefined;
  const width = resolveThemeVariable(ctx.theme, "spacing", v) ?? h.px(v);
  if (width != null) return borderWidth(dir, width); // number / spacing → width
  if ((constants.borderStyleValues as readonly string[]).includes(v)) return borderStyle(dir, v); // style keyword
  if (isDefiniteColor(v, ctx.theme)) return colorHandlerForDirs(dir, v, ctx); // definite color
  return undefined;
}

export const borders: Rule<Theme>[] = [
  // ── border width / style / color (full + directional) ────────────────────────
  // bare `border` → 1px all sides; `border-t`/`border-x` etc → directional 1px. Emitted as static
  // rules (one per direction) — faster than a regex and enumerable for autocomplete. (No `b` abbrev.)
  ...["", ...BORDER_DIRS].flatMap((d) => makeStaticRules(`border${d ? `-${d}` : ""}`, [""], { valueMap: { "": Object.fromEntries(borderWidth(d, "1px")) } })),
  // explicit escapes (full + directional) — `border-width:`/`border-t-width:` etc. Accept spacing /
  // px / arbitrary / $var / global; these are the disambiguation for the overloaded `border:` below.
  [
    new RegExp(`^border(?:-(${dirPattern}))?-width:(.+)$`),
    (([, d = "", s]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const width = resolveThemeVariable(theme, "spacing", s) ?? h.bracket.cssvar.global.px(s);
      if (width != null) return borderWidth(d, width);
    }) as never,
    { autocomplete: ["border-width:<num>", "border-(x|y|t|r|b|l)-width:<num>"] },
  ],
  // border-style: every enum keyword (incl. globals) × every direction → static rules (O(1) fast path).
  // The regex only handles arbitrary `[…]` / `$var` (the values that can't be enumerated).
  ...["", ...BORDER_DIRS].flatMap((d) => makeStaticRules(`border${d ? `-${d}` : ""}-style`, constants.borderStyleValues, { property: `border${directionMap[d][0]}-style` })),
  [
    new RegExp(`^border(?:-(${dirPattern}))?-style:(.+)$`),
    (([, d = "", s]: string[]): CSSEntries | undefined => {
      const val = h.bracket.cssvar(s);
      if (val != null) return borderStyle(d, val);
    }) as never,
    { autocomplete: ["border-style:(solid|dashed|dotted|double)", "border-(x|y|t|r|b|l)-style:(solid|dashed|dotted|double)"] },
  ],
  [new RegExp(`^border(?:-(${dirPattern}))?-color:(.+)$`), (([, d = "", v]: string[], ctx: RuleContext<Theme>) => colorHandlerForDirs(d, v, ctx)) as never, { autocomplete: ["border-color:$colors", "border-(x|y|t|r|b|l)-color:$colors"] }],
  // overloaded shorthand (full + directional): definite width/style/color; ambiguous → escapes above.
  [/^border:(.+)$/, ((m: RegExpMatchArray, ctx: RuleContext<Theme>) => borderShorthand("", m[1], ctx)) as never, { autocomplete: ["border:<num>", "border:(solid|dashed|dotted|double)", "border:$colors"] }],
  [new RegExp(`^border-(${reqDirPattern}):(.+)$`), (([, d, v]: string[], ctx: RuleContext<Theme>) => borderShorthand(d, v, ctx)) as never, { autocomplete: ["border-(x|y|t|r|b|l):<num>", "border-(x|y|t|r|b|l):(solid|dashed)", "border-(x|y|t|r|b|l):$colors"] }],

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
  [/^outline:(.+)$/, ([, v]) => { const out = h.bracket.cssvar.global(v); return out == null ? undefined : { outline: out }; }, { autocomplete: "outline:[]" }],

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
  // bare `divide-x` / `divide-y` → 1px between children.
  [/^divide-([xy])$/, (([, axis]: string[], { symbols }: RuleContext<Theme>) => divideWidth(axis, "1px", symbols.selector)) as never, { autocomplete: ["divide-(x|y)"] }],
  // overloaded `divide-x:`/`divide-y:` — definite width / style / color on the axis edges (mirrors border-<dir>:).
  // Ambiguous ($x/[…]/globals) → nothing; use divide-(x|y)-width: / divide-color: / divide-style:.
  [/^divide-([xy]):(.+)$/, (([, axis, v]: string[], ctx: RuleContext<Theme>) => divideShorthand(axis, v, ctx)) as never, { autocomplete: ["divide-(x|y):<num>", "divide-(x|y):(solid|dashed)", "divide-(x|y):$colors"] }],

  // ── border-image (source / slice / width / outset / repeat + shorthand) ──────
  // Mostly arbitrary-value territory: `[…]` (underscores → spaces) carries the multi-value forms.
  [/^border-image-source:(.+)$/, ([, s]) => ({ "border-image-source": h.bracket.cssvar.none.global(s) }), { autocomplete: ["border-image-source:none", "border-image-source:[]"] }],
  [/^border-image-slice:(.+)$/, ([, s]) => ({ "border-image-slice": h.bracket.cssvar.global.number(s) }), { autocomplete: "border-image-slice:<num>" }],
  [/^border-image-width:(.+)$/, ([, s]) => ({ "border-image-width": h.bracket.cssvar.global.number(s) }), { autocomplete: "border-image-width:<num>" }],
  [/^border-image-outset:(.+)$/, ([, s]) => ({ "border-image-outset": h.bracket.cssvar.global.number(s) }), { autocomplete: "border-image-outset:<num>" }],
  ...makeStaticRules("border-image-repeat", constants.borderImageRepeatValues),
  [/^border-image-repeat:(.+)$/, ([, s]) => ({ "border-image-repeat": h.bracket.cssvar.global(s) }), { autocomplete: "border-image-repeat:[]" }],
  [/^border-image:(.+)$/, ([, s]) => ({ "border-image": h.bracket.cssvar.global(s) }), { autocomplete: "border-image:[]" }],
];

/** Axis edges for a divide axis: x → left/right, y → top/bottom. */
const divideSides = (axis: string): string[] => (axis === "x" ? ["-left", "-right"] : ["-top", "-bottom"]);

/** divide width: set the inner axis edges' border-width on all but the last child. */
function divideWidth(axis: string, v: string | number, selector: PropertyKey) {
  return { [selector]: notLastChildSelector, ...Object.fromEntries(divideSides(axis).map((side) => [`border${side}-width`, v])) };
}

/** `divide-x:`/`divide-y:` overloaded dispatch — definite width / style / color on the axis edges. */
function divideShorthand(axis: string, v: string, ctx: RuleContext<Theme>) {
  if (isAmbiguous(v)) return undefined;
  let w = h.px(v);
  if (w != null) {
    if (w === "0") w = "0px";
    return divideWidth(axis, w, ctx.symbols.selector);
  }
  if ((constants.borderStyleValues as readonly string[]).includes(v)) {
    return { [ctx.symbols.selector]: notLastChildSelector, ...Object.fromEntries(divideSides(axis).map((side) => [`border${side}-style`, v])) };
  }
  if (isDefiniteColor(v, ctx.theme)) {
    const out: Record<string, string> = {};
    for (const side of divideSides(axis)) {
      const r = applyColor(`border${side}-color`, v, ctx.theme);
      if (r) Object.assign(out, r);
    }
    return Object.keys(out).length ? { [ctx.symbols.selector]: notLastChildSelector, ...out } : undefined;
  }
  return undefined;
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
