import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { conflicts } from "./conflicts";
import { cornerMap, directionMap, radiusCornersForConflict } from "./helpers/mappings";
import { presetStandard } from "./index";
import { cn } from "./merge";

const spacingDirections = "(?:-(?:x|y|a|c|s|e|u|d|t|r|b|l))?";
const directions = "(?:x|y|a|c|s|e|u|d|t|r|b|l)?";

function overlapProbe(prefix: string): string {
  if (new RegExp(`^(p|m)${spacingDirections}$`).test(prefix)) return `${prefix}:1`;
  if (new RegExp(`^scroll-[mp]${directions}$`).test(prefix)) return `${prefix}:1`;
  if (/^(?:(?:min-|max-)?(?:w|h|a-size|c-size))$/.test(prefix)) return `${prefix}:1`;
  if (/^(?:i|i-[xyacseudtrbl])$/.test(prefix)) return `${prefix}:1`;
  if (/^(?:gap|gap-column|gap-row)$/.test(prefix)) return `${prefix}:1`;
  if (/^(?:place|align|justify)-(?:content|items|self)$/.test(prefix)) return `${prefix}:center`;

  const exact: Record<string, string> = {
    display: "display:block",
    "box-sizing": "box-sizing:border",
    position: "position:relative",
    vis: "vis:hidden",
    "flex-direction": "flex-direction:row",
    "flex-wrap": "flex-wrap:wrap",
    "border-collapse": "border-collapse:collapse",
    "grid-columns": "grid-columns:3",
    rule: "rule:[1px_solid_red]",
    "rule-column": "rule-column:[1px_solid_red]",
    "rule-row": "rule-row:[1px_solid_red]",
    "rule-break": "rule-break:normal",
    "rule-column-break": "rule-column-break:normal",
    "rule-row-break": "rule-row-break:normal",
    "rule-overlap": "rule-overlap:row-over-column",
    "rule-color": "rule-color:red-800",
    "rule-column-color": "rule-column-color:red-800",
    "rule-row-color": "rule-row-color:red-800",
    "rule-style": "rule-style:solid",
    "rule-column-style": "rule-column-style:solid",
    "rule-row-style": "rule-row-style:solid",
    "rule-width": "rule-width:1",
    "rule-column-width": "rule-column-width:1",
    "rule-row-width": "rule-row-width:1",
    "rule-inset": "rule-inset:1",
    "rule-column-inset": "rule-column-inset:1",
    "rule-row-inset": "rule-row-inset:1",
    "rule-vis": "rule-vis:between",
    "rule-column-vis": "rule-column-vis:between",
    "rule-row-vis": "rule-row-vis:between",
    "grid-template-columns": "grid-template-columns:3",
    "grid-rows": "grid-rows:2",
    "grid-template-rows": "grid-template-rows:2",
    "grid-column": "grid-column:2",
    "grid-column-span": "grid-column-span:2",
    "grid-column-start": "grid-column-start:2",
    "grid-column-end": "grid-column-end:3",
    "grid-row": "grid-row:2",
    "grid-row-span": "grid-row-span:2",
    "grid-row-start": "grid-row-start:2",
    "grid-row-end": "grid-row-end:3",
    "grid-area": "grid-area:auto",
    "item-direction": "item-direction:row",
    "item-track": "item-track:column",
    "item-wrap": "item-wrap:wrap",
    "item-cross": "item-cross:nowrap",
    "item-pack": "item-pack:dense",
    "flow-tolerance": "flow-tolerance:normal",
    columns: "columns:2",
    "column-count": "column-count:2",
    "column-width": "column-width:20",
    "column-fill": "column-fill:balance",
    page: "page:invoice",
    "m-trim": "m-trim:block",
    orphans: "orphans:2",
    widows: "widows:2",
    all: "all:initial",
    "shape-inside": "shape-inside:display",
    "border-boundary": "border-boundary:display",
    "wrap-flow": "wrap-flow:both",
    "wrap-through": "wrap-through:wrap",
    "bg-position": "bg-position:center",
    "bg-position-x": "bg-position-x:center",
    "bg-position-y": "bg-position-y:center",
    "bg-position-a": "bg-position-a:center",
    "bg-position-c": "bg-position-c:center",
    overflow: "overflow:hidden",
    "overflow-x": "overflow-x:hidden",
    "overflow-y": "overflow-y:hidden",
    "overflow-a": "overflow-a:hidden",
    "overflow-c": "overflow-c:hidden",
    "overflow-m": "overflow-m:1",
    "block-ellipsis": "block-ellipsis:auto",
    continue: "continue:auto",
    "max-lines": "max-lines:2",
    "overscroll-behavior": "overscroll-behavior:contain",
    "overscroll-behavior-x": "overscroll-behavior-x:contain",
    "overscroll-behavior-y": "overscroll-behavior-y:contain",
    "overscroll-behavior-a": "overscroll-behavior-a:contain",
    "overscroll-behavior-c": "overscroll-behavior-c:contain",
    "scroll-marker-group": "scroll-marker-group:before",
    "scroll-target-group": "scroll-target-group:auto",
    "scroll-start-target": "scroll-start-target:auto",
    "scroll-initial-target": "scroll-initial-target:nearest",
    "list-marker-side": "list-marker-side:match-self",
    "line-clamp": "line-clamp:2",
    sr: "sr:only",
    "text-overflow": "text-overflow:ellipsis",
    "text-wrap": "text-wrap:wrap",
    "text-wrap-mode": "text-wrap-mode:wrap",
    "text-wrap-style": "text-wrap-style:balance",
    "text-align": "text-align:center",
    "text-align-all": "text-align-all:center",
    "text-align-last": "text-align-last:center",
    "text-group-align": "text-group-align:center",
    "text-justify": "text-justify:auto",
    "text-autospace": "text-autospace:normal",
    "text-spacing-trim": "text-spacing-trim:trim-both",
    "text-spacing": "text-spacing:auto",
    "white-space": "white-space:nowrap",
    "white-space-collapse": "white-space-collapse:collapse",
    "white-space-trim": "white-space-trim:none",
    "word-space-transform": "word-space-transform:none",
    "line-padding": "line-padding:1",
    "vertical-align": "vertical-align:top",
    "dominant-baseline": "dominant-baseline:auto",
    "baseline-source": "baseline-source:first",
    "alignment-baseline": "alignment-baseline:baseline",
    "baseline-shift": "baseline-shift:super",
    "line-fit-edge": "line-fit-edge:leading",
    "line-grid": "line-grid:create",
    "line-snap": "line-snap:baseline",
    "box-snap": "box-snap:center",
    "block-step": "block-step:6",
    "block-step-size": "block-step-size:6",
    "block-step-insert": "block-step-insert:padding-box",
    "block-step-align": "block-step-align:center",
    "block-step-round": "block-step-round:nearest",
    "line-height-step": "line-height-step:6",
    "text-box-trim": "text-box-trim:none",
    "text-box-edge": "text-box-edge:auto",
    "inline-sizing": "inline-sizing:normal",
    "initial-letter": "initial-letter:2",
    "initial-letter-align": "initial-letter-align:alphabetic",
    "initial-letter-wrap": "initial-letter-wrap:none",
    "wrap-before": "wrap-before:auto",
    "wrap-after": "wrap-after:auto",
    "wrap-inside": "wrap-inside:auto",
    "hyphenate-limit-zone": "hyphenate-limit-zone:1",
    "hyphenate-limit-chars": "hyphenate-limit-chars:6",
    "hyphenate-limit-lines": "hyphenate-limit-lines:2",
    "hyphenate-limit-last": "hyphenate-limit-last:none",
    "unicode-bidi": "unicode-bidi:normal",
    "ruby-position": "ruby-position:alternate",
    "ruby-merge": "ruby-merge:auto",
    "ruby-align": "ruby-align:center",
    "ruby-overhang": "ruby-overhang:auto",
    "font-variant-caps": "font-variant-caps:small-caps",
    "font-variant-ligatures": "font-variant-ligatures:none",
    "font-variant-numeric": "font-variant-numeric:tabular-nums",
    "font-variant-east-asian": "font-variant-east-asian:jis78",
    "font-variant-alternates": "font-variant-alternates:normal",
    "font-variant-position": "font-variant-position:sub",
    "font-stretch": "font-stretch:condensed",
    "font-width": "font-width:condensed",
    "font-language-override": "font-language-override:normal",
    "font-palette": "font-palette:light",
    "font-synthesis-weight": "font-synthesis-weight:auto",
    "font-synthesis-style": "font-synthesis-style:auto",
    "font-synthesis-small-caps": "font-synthesis-small-caps:auto",
    "font-synthesis-position": "font-synthesis-position:auto",
    "font-variant-emoji": "font-variant-emoji:emoji",
    "text-stroke": "text-stroke:1",
    "text-stroke-width": "text-stroke-width:1",
    "text-stroke-color": "text-stroke-color:red-800",
    "text-underline-position": "text-underline-position:auto",
    "text-decoration-inset": "text-decoration-inset:auto",
    "text-decoration-skip": "text-decoration-skip:auto",
    "text-decoration-skip-box": "text-decoration-skip-box:all",
    "text-decoration-skip-inset": "text-decoration-skip-inset:auto",
    "text-decoration-skip-self": "text-decoration-skip-self:skip-all",
    "text-decoration-skip-spaces": "text-decoration-skip-spaces:all",
    "text-decoration-skip-ink": "text-decoration-skip-ink:auto",
    "text-emphasis": "text-emphasis:none",
    "emphasis-style": "emphasis-style:dot",
    "emphasis-color": "emphasis-color:red-800",
    "emphasis-position": "emphasis-position:over",
    "text-emphasis-skip": "text-emphasis-skip:spaces",
    outline: "outline:[1px_solid_red]",
    "outline-width": "outline-width:1",
    "outline-style": "outline-style:solid",
    "outline-color": "outline-color:red-800",
    "border-image": "border-image:[url(border.png)_30]",
    "border-image-source": "border-image-source:none",
    "border-image-slice": "border-image-slice:1",
    "border-image-width": "border-image-width:1",
    "border-image-outset": "border-image-outset:1",
    "border-repeat": "border-repeat:stretch",
    "border-shape": "border-shape:none",
    "border-spacing": "border-spacing:1",
    "border-spacing-x": "border-spacing-x:1",
    "border-spacing-y": "border-spacing-y:1",
    "divide-x-width": "divide-x-width:1",
    "divide-y-width": "divide-y-width:1",
    filter: "filter:none",
    "backdrop-filter": "backdrop-filter:none",
    "box-shadow-color": "box-shadow-color:red-800",
    "box-shadow-offset": "box-shadow-offset:1",
    "box-shadow-blur": "box-shadow-blur:1",
    "box-shadow-spread": "box-shadow-spread:1",
    "box-shadow-position": "box-shadow-position:outset",
    "ring-width": "ring-width:1",
    "inset-ring-width": "inset-ring-width:1",
    translate: "translate:1",
    "translate-x": "translate-x:1",
    "translate-y": "translate-y:1",
    "translate-z": "translate-z:1",
    scale: "scale:50",
    "scale-x": "scale-x:50",
    "scale-y": "scale-y:50",
    "scale-z": "scale-z:50",
    skew: "skew:6",
    "skew-x": "skew-x:6",
    "skew-y": "skew-y:6",
    transition: "transition:all",
    "transition-property": "transition-property:all",
    "transition-duration": "transition-duration:100",
    "transition-delay": "transition-delay:100",
    "transition-timing": "transition-timing:linear",
    animation: "animation:none",
    "animation-name": "animation-name:spin",
    "animation-duration": "animation-duration:100",
    "animation-delay": "animation-delay:100",
    "animation-timing": "animation-timing:linear",
    "animation-iteration": "animation-iteration:1",
    "animation-direction": "animation-direction:normal",
    "animation-fill": "animation-fill:both",
    "animation-play": "animation-play:running",
    "animation-range": "animation-range:normal",
    "animation-range-start": "animation-range-start:normal",
    "animation-range-end": "animation-range-end:normal",
    "anchor-scope": "anchor-scope:none",
    "position-try": "position-try:flip-block",
    "position-try-fallbacks": "position-try-fallbacks:none",
    "position-try-order": "position-try-order:normal",
    "position-vis": "position-vis:always",
    overlay: "overlay:auto",
    "reading-flow": "reading-flow:normal",
    "reading-order": "reading-order:0",
    "scroll-timeline": "scroll-timeline:main",
    "scroll-timeline-name": "scroll-timeline-name:none",
    "scroll-timeline-axis": "scroll-timeline-axis:block",
    "timeline-scope": "timeline-scope:--reveal",
    "view-timeline": "view-timeline:main",
    "view-timeline-name": "view-timeline-name:none",
    "view-timeline-axis": "view-timeline-axis:block",
    "caret-animation": "caret-animation:auto",
    interactivity: "interactivity:auto",
    "interest-delay": "interest-delay:100",
    "interest-delay-start": "interest-delay-start:100",
    "interest-delay-end": "interest-delay-end:100",
    "nav-up": "nav-up:auto",
    "nav-right": "nav-right:auto",
    "nav-down": "nav-down:auto",
    "nav-left": "nav-left:auto",
    "window-drag": "window-drag:none",
    "spatial-navigation-contain": "spatial-navigation-contain:auto",
    "spatial-navigation-action": "spatial-navigation-action:auto",
    "spatial-navigation-function": "spatial-navigation-function:normal",
    "dynamic-range-limit": "dynamic-range-limit:standard",
    "string-set": "string-set:none",
    "bookmark-level": "bookmark-level:1",
    "bookmark-label": "bookmark-label:[content(text)]",
    "bookmark-state": "bookmark-state:open",
    running: "running:chapter",
    "footnote-display": "footnote-display:block",
    "footnote-policy": "footnote-policy:auto",
    "image-resolution": "image-resolution:300dpi",
    "view-transition-class": "view-transition-class:none",
    "view-transition-group": "view-transition-group:normal",
    "view-transition-scope": "view-transition-scope:none",
    "svg-marker-start": "svg-marker-start:none",
    "svg-marker-mid": "svg-marker-mid:none",
    "svg-marker-end": "svg-marker-end:none",
    pause: "pause:none",
    "pause-before": "pause-before:none",
    "pause-after": "pause-after:none",
    rest: "rest:none",
    "rest-before": "rest-before:none",
    "rest-after": "rest-after:none",
    cue: "cue:none",
    "cue-before": "cue-before:none",
    "cue-after": "cue-after:none",
    speak: "speak:auto",
    "speak-as": "speak-as:normal",
    "voice-balance": "voice-balance:center",
    "voice-duration": "voice-duration:auto",
    "voice-family": "voice-family:male",
    "voice-pitch": "voice-pitch:medium",
    "voice-range": "voice-range:medium",
    "voice-rate": "voice-rate:normal",
    "voice-stress": "voice-stress:normal",
    "voice-volume": "voice-volume:medium",
    "min-intrinsic-sizing": "min-intrinsic-sizing:legacy",
    "interpolate-size": "interpolate-size:numeric-only",
    "contain-intrinsic-w": "contain-intrinsic-w:1",
    "contain-intrinsic-h": "contain-intrinsic-h:1",
    "contain-intrinsic-a-size": "contain-intrinsic-a-size:1",
    "contain-intrinsic-c-size": "contain-intrinsic-c-size:1",
  };
  if (exact[prefix]) return exact[prefix];

  if (/^radius(?:-(?:t|r|b|l|tl|tr|br|bl|s|e|u|d|ss|se|es|ee))?$/.test(prefix)) return `${prefix}:1x`;
  if (/^corner(?:-[a-z]+(?:-[a-z]+)*)?(?:-shape)?$/.test(prefix)) return `${prefix}:bevel`;
  if (/^border(?:-(?:x|y|a|c|s|e|u|d|t|r|b|l))?$/.test(prefix)) return `${prefix}:[1px_solid_red]`;
  if (/^border(?:-(?:x|y|a|c|s|e|u|d|t|r|b|l))?-width$/.test(prefix)) return `${prefix}:1`;
  if (/^border(?:-(?:x|y|a|c|s|e|u|d|t|r|b|l))?-style$/.test(prefix)) return `${prefix}:solid`;
  if (/^border(?:-(?:x|y|a|c|s|e|u|d|t|r|b|l))?-color$/.test(prefix)) return `${prefix}:red-800`;
  if (/^overflow-m-(?:x|y|a|c|s|e|u|d|t|r|b|l)$/.test(prefix)) return `${prefix}:1`;
  if (/^scroll-[mp](?:-(?:x|y|a|c|s|e|u|d|t|r|b|l))?$/.test(prefix)) return `${prefix}:1`;
  if (/^(?:filter-)?blur$|^backdrop-blur$/.test(prefix)) return `${prefix}:1`;
  if (/^(?:filter-)?(?:brightness|contrast|saturate)$|^backdrop-(?:brightness|contrast|saturate)$/.test(prefix)) return `${prefix}:50`;
  if (/^(?:filter-)?hue-rotate$|^backdrop-hue-rotate$/.test(prefix)) return `${prefix}:90`;
  if (/^(?:filter-)?(?:grayscale|invert|sepia)$|^backdrop-(?:grayscale|invert|sepia|opacity)$/.test(prefix)) return `${prefix}:50`;
  if (/^(?:filter-)?drop-shadow$/.test(prefix)) return `${prefix}:2x`;

  throw new Error(`Missing overlap probe for ${prefix}`);
}

describe("standard conflict table", () => {
  it("declares keyword + overlap footprints from the standard vocabulary", () => {
    expect(Object.keys(directionMap)).toEqual(["", "x", "y", "a", "c", "s", "e", "u", "d", "t", "r", "b", "l"]);
    expect(directionMap.x).toEqual(["-left", "-right"]);
    expect(directionMap.y).toEqual(["-top", "-bottom"]);
    expect(directionMap.a).toEqual(["-inline"]);
    expect(directionMap.c).toEqual(["-block"]);
    expect(directionMap.s).toEqual(["-inline-start"]);
    expect(directionMap.e).toEqual(["-inline-end"]);
    expect(directionMap.u).toEqual(["-block-start"]);
    expect(directionMap.d).toEqual(["-block-end"]);
    const looseDirectionMap = directionMap as Record<string, unknown>;
    expect(looseDirectionMap.is).toBeUndefined();
    expect(looseDirectionMap.ie).toBeUndefined();
    expect(looseDirectionMap.bs).toBeUndefined();
    expect(looseDirectionMap.be).toBeUndefined();
    expect(looseDirectionMap["x-start"]).toBeUndefined();
    expect(looseDirectionMap["x-end"]).toBeUndefined();
    expect(looseDirectionMap["y-start"]).toBeUndefined();
    expect(looseDirectionMap["y-end"]).toBeUndefined();
    const looseCornerMap = cornerMap as Record<string, unknown>;
    expect(looseCornerMap.bs).toBeUndefined();
    expect(looseCornerMap.be).toBeUndefined();
    expect(looseCornerMap.is).toBeUndefined();
    expect(looseCornerMap.ie).toBeUndefined();
    expect(looseCornerMap.lt).toBeUndefined();
    expect(looseCornerMap.rt).toBeUndefined();
    expect(looseCornerMap.lb).toBeUndefined();
    expect(looseCornerMap.rb).toBeUndefined();
    expect(radiusCornersForConflict("u")).toEqual(["start-start", "start-end"]);
    expect(radiusCornersForConflict("d")).toEqual(["end-start", "end-end"]);
    expect(radiusCornersForConflict("s")).toEqual(["start-start", "end-start"]);
    expect(radiusCornersForConflict("e")).toEqual(["start-end", "end-end"]);
    expect(radiusCornersForConflict("bs")).toEqual(["top-left", "top-right", "bottom-right", "bottom-left", "start-start", "start-end", "end-start", "end-end"]);
    expect(radiusCornersForConflict("be")).toEqual(["top-left", "top-right", "bottom-right", "bottom-left", "start-start", "start-end", "end-start", "end-end"]);
    expect(radiusCornersForConflict("is")).toEqual(["top-left", "top-right", "bottom-right", "bottom-left", "start-start", "start-end", "end-start", "end-end"]);
    expect(radiusCornersForConflict("ie")).toEqual(["top-left", "top-right", "bottom-right", "bottom-left", "start-start", "start-end", "end-start", "end-end"]);
    expect(looseDirectionMap.inline).toBeUndefined();
    expect(looseDirectionMap.block).toBeUndefined();
    expect(conflicts.keywords.flex).toBe("display");
    expect(conflicts.keywords.ruby).toBe("display");
    expect(conflicts.keywords.none).toBeUndefined();
    expect(conflicts.overlaps.sr).toEqual([
      "position",
      "width",
      "height",
      "padding-top",
      "padding-right",
      "padding-bottom",
      "padding-left",
      "padding-inline-start",
      "padding-inline-end",
      "padding-block-start",
      "padding-block-end",
      "margin-top",
      "margin-right",
      "margin-bottom",
      "margin-left",
      "margin-inline-start",
      "margin-inline-end",
      "margin-block-start",
      "margin-block-end",
      "overflow-x",
      "overflow-y",
      "overflow-block",
      "overflow-inline",
      "clip",
      "white-space-collapse",
      "text-wrap-mode",
      "white-space-trim",
      "border-width-top",
      "border-width-right",
      "border-width-bottom",
      "border-width-left",
      "border-width-inline-start",
      "border-width-inline-end",
      "border-width-block-start",
      "border-width-block-end",
    ]);
    expect(conflicts.keywords["text-truncate"]).toContain("text-overflow");
    expect(conflicts.overlaps.p).toContain("padding-left");
    expect(conflicts.overlaps.p).toContain("padding-inline-start");
    expect(conflicts.overlaps["p-x"]).toEqual(["padding-left", "padding-right"]);
    expect(conflicts.overlaps["p-y"]).toEqual(["padding-top", "padding-bottom"]);
    expect(conflicts.overlaps["p-a"]).toEqual(["padding-inline-start", "padding-inline-end"]);
    expect(conflicts.overlaps["p-c"]).toEqual(["padding-block-start", "padding-block-end"]);
    expect(conflicts.overlaps["p-s"]).toEqual(["padding-inline-start"]);
    expect(conflicts.overlaps["p-e"]).toEqual(["padding-inline-end"]);
    expect(conflicts.overlaps["p-u"]).toEqual(["padding-block-start"]);
    expect(conflicts.overlaps["p-d"]).toEqual(["padding-block-end"]);
    expect(conflicts.overlaps["m-x"]).toEqual(["margin-left", "margin-right"]);
    expect(conflicts.overlaps["m-y"]).toEqual(["margin-top", "margin-bottom"]);
    expect(conflicts.overlaps["m-a"]).toEqual(["margin-inline-start", "margin-inline-end"]);
    expect(conflicts.overlaps["m-c"]).toEqual(["margin-block-start", "margin-block-end"]);
    expect(conflicts.overlaps["m-s"]).toEqual(["margin-inline-start"]);
    expect(conflicts.overlaps["m-e"]).toEqual(["margin-inline-end"]);
    expect(conflicts.overlaps["m-u"]).toEqual(["margin-block-start"]);
    expect(conflicts.overlaps["m-d"]).toEqual(["margin-block-end"]);
    expect(conflicts.overlaps.px).toBeUndefined();
    expect(conflicts.overlaps.py).toBeUndefined();
    expect(conflicts.overlaps.pxs).toBeUndefined();
    expect(conflicts.overlaps.pxe).toBeUndefined();
    expect(conflicts.overlaps.pys).toBeUndefined();
    expect(conflicts.overlaps.pye).toBeUndefined();
    expect(conflicts.overlaps["p-xs"]).toBeUndefined();
    expect(conflicts.overlaps["p-xe"]).toBeUndefined();
    expect(conflicts.overlaps["p-ys"]).toBeUndefined();
    expect(conflicts.overlaps["p-ye"]).toBeUndefined();
    expect(conflicts.overlaps.mx).toBeUndefined();
    expect(conflicts.overlaps.my).toBeUndefined();
    expect(conflicts.overlaps.mxs).toBeUndefined();
    expect(conflicts.overlaps.mxe).toBeUndefined();
    expect(conflicts.overlaps.mys).toBeUndefined();
    expect(conflicts.overlaps.mye).toBeUndefined();
    expect(conflicts.overlaps["m-xs"]).toBeUndefined();
    expect(conflicts.overlaps["m-xe"]).toBeUndefined();
    expect(conflicts.overlaps["m-ys"]).toBeUndefined();
    expect(conflicts.overlaps["m-ye"]).toBeUndefined();
    expect(conflicts.overlaps["padding-inline"]).toBeUndefined();
    expect(conflicts.overlaps["padding-inline-start"]).toBeUndefined();
    expect(conflicts.overlaps["padding-inline-end"]).toBeUndefined();
    expect(conflicts.overlaps["padding-block"]).toBeUndefined();
    expect(conflicts.overlaps["padding-block-start"]).toBeUndefined();
    expect(conflicts.overlaps["padding-block-end"]).toBeUndefined();
    expect(conflicts.overlaps["margin-inline"]).toBeUndefined();
    expect(conflicts.overlaps["margin-inline-start"]).toBeUndefined();
    expect(conflicts.overlaps["margin-inline-end"]).toBeUndefined();
    expect(conflicts.overlaps["margin-block"]).toBeUndefined();
    expect(conflicts.overlaps["margin-block-start"]).toBeUndefined();
    expect(conflicts.overlaps["margin-block-end"]).toBeUndefined();
    expect(conflicts.overlaps["px-start"]).toBeUndefined();
    expect(conflicts.overlaps["px-end"]).toBeUndefined();
    expect(conflicts.overlaps["py-start"]).toBeUndefined();
    expect(conflicts.overlaps["py-end"]).toBeUndefined();
    expect(conflicts.overlaps["mx-start"]).toBeUndefined();
    expect(conflicts.overlaps["mx-end"]).toBeUndefined();
    expect(conflicts.overlaps["my-start"]).toBeUndefined();
    expect(conflicts.overlaps["my-end"]).toBeUndefined();
    expect(conflicts.overlaps.i).toEqual(["inset-inline-start", "inset-inline-end", "inset-block-start", "inset-block-end", "top", "right", "bottom", "left"]);
    expect(conflicts.overlaps["i-x"]).toEqual(["left", "right"]);
    expect(conflicts.overlaps["i-y"]).toEqual(["top", "bottom"]);
    expect(conflicts.overlaps["i-a"]).toEqual(["inset-inline-start", "inset-inline-end"]);
    expect(conflicts.overlaps["i-c"]).toEqual(["inset-block-start", "inset-block-end"]);
    expect(conflicts.overlaps["i-s"]).toEqual(["inset-inline-start"]);
    expect(conflicts.overlaps["i-e"]).toEqual(["inset-inline-end"]);
    expect(conflicts.overlaps["i-u"]).toEqual(["inset-block-start"]);
    expect(conflicts.overlaps["i-d"]).toEqual(["inset-block-end"]);
    expect(conflicts.overlaps["i-t"]).toEqual(["top"]);
    expect(conflicts.overlaps["i-r"]).toEqual(["right"]);
    expect(conflicts.overlaps["i-b"]).toEqual(["bottom"]);
    expect(conflicts.overlaps["i-l"]).toEqual(["left"]);
    expect(conflicts.overlaps.top).toBeUndefined();
    expect(conflicts.overlaps.right).toBeUndefined();
    expect(conflicts.overlaps.bottom).toBeUndefined();
    expect(conflicts.overlaps.left).toBeUndefined();
    expect(conflicts.overlaps.inset).toBeUndefined();
    expect(conflicts.overlaps["inset-x"]).toBeUndefined();
    expect(conflicts.overlaps["inset-y"]).toBeUndefined();
    expect(conflicts.overlaps["inset-s"]).toBeUndefined();
    expect(conflicts.overlaps["inset-e"]).toBeUndefined();
    expect(conflicts.overlaps["inset-u"]).toBeUndefined();
    expect(conflicts.overlaps["inset-d"]).toBeUndefined();
    expect(conflicts.overlaps["inset-t"]).toBeUndefined();
    expect(conflicts.overlaps["inset-r"]).toBeUndefined();
    expect(conflicts.overlaps["inset-b"]).toBeUndefined();
    expect(conflicts.overlaps["inset-l"]).toBeUndefined();
    expect(conflicts.overlaps["inset-xs"]).toBeUndefined();
    expect(conflicts.overlaps["inset-xe"]).toBeUndefined();
    expect(conflicts.overlaps["inset-ys"]).toBeUndefined();
    expect(conflicts.overlaps["inset-ye"]).toBeUndefined();
    expect(conflicts.overlaps["inset-inline"]).toBeUndefined();
    expect(conflicts.overlaps["inset-block"]).toBeUndefined();
    expect(conflicts.overlaps["inset-inline-start"]).toBeUndefined();
    expect(conflicts.overlaps["inset-inline-end"]).toBeUndefined();
    expect(conflicts.overlaps["inset-block-start"]).toBeUndefined();
    expect(conflicts.overlaps["inset-block-end"]).toBeUndefined();
    expect(conflicts.overlaps["inset-x-start"]).toBeUndefined();
    expect(conflicts.overlaps["inset-x-end"]).toBeUndefined();
    expect(conflicts.overlaps["inset-y-start"]).toBeUndefined();
    expect(conflicts.overlaps["inset-y-end"]).toBeUndefined();
    expect(conflicts.overlaps["a-size"]).toEqual(["inline-size"]);
    expect(conflicts.overlaps["c-size"]).toEqual(["block-size"]);
    expect(conflicts.overlaps["min-a-size"]).toEqual(["min-inline-size"]);
    expect(conflicts.overlaps["min-c-size"]).toEqual(["min-block-size"]);
    expect(conflicts.overlaps["max-a-size"]).toEqual(["max-inline-size"]);
    expect(conflicts.overlaps["max-c-size"]).toEqual(["max-block-size"]);
    expect(conflicts.overlaps["x-size"]).toBeUndefined();
    expect(conflicts.overlaps["y-size"]).toBeUndefined();
    expect(conflicts.overlaps["min-x-size"]).toBeUndefined();
    expect(conflicts.overlaps["min-y-size"]).toBeUndefined();
    expect(conflicts.overlaps["max-x-size"]).toBeUndefined();
    expect(conflicts.overlaps["max-y-size"]).toBeUndefined();
    expect(conflicts.overlaps["inline-size"]).toBeUndefined();
    expect(conflicts.overlaps["block-size"]).toBeUndefined();
    expect(conflicts.overlaps["min-inline-size"]).toBeUndefined();
    expect(conflicts.overlaps["min-block-size"]).toBeUndefined();
    expect(conflicts.overlaps["max-inline-size"]).toBeUndefined();
    expect(conflicts.overlaps["max-block-size"]).toBeUndefined();
    expect(conflicts.overlaps.gap).toEqual(["column-gap", "row-gap"]);
    expect(conflicts.overlaps["gap-column"]).toEqual(["column-gap"]);
    expect(conflicts.overlaps["gap-row"]).toEqual(["row-gap"]);
    expect(conflicts.overlaps["gap-x"]).toBeUndefined();
    expect(conflicts.overlaps["gap-y"]).toBeUndefined();
    expect(conflicts.overlaps["gap-a"]).toBeUndefined();
    expect(conflicts.overlaps["gap-c"]).toBeUndefined();
    expect(conflicts.overlaps["column-gap"]).toBeUndefined();
    expect(conflicts.overlaps["row-gap"]).toBeUndefined();
    expect(conflicts.overlaps.rule).toEqual(["column-rule-width", "column-rule-style", "column-rule-color", "row-rule-width", "row-rule-style", "row-rule-color"]);
    expect(conflicts.overlaps["rule-column"]).toEqual(["column-rule-width", "column-rule-style", "column-rule-color"]);
    expect(conflicts.overlaps["rule-row"]).toEqual(["row-rule-width", "row-rule-style", "row-rule-color"]);
    expect(conflicts.overlaps["rule-x"]).toBeUndefined();
    expect(conflicts.overlaps["rule-y"]).toBeUndefined();
    expect(conflicts.overlaps["rule-a"]).toBeUndefined();
    expect(conflicts.overlaps["rule-c"]).toBeUndefined();
    expect(conflicts.overlaps["column-rule"]).toBeUndefined();
    expect(conflicts.overlaps["row-rule"]).toBeUndefined();
    expect(conflicts.overlaps["rule-break"]).toEqual(["column-rule-break", "row-rule-break"]);
    expect(conflicts.overlaps["rule-column-break"]).toEqual(["column-rule-break"]);
    expect(conflicts.overlaps["rule-row-break"]).toEqual(["row-rule-break"]);
    expect(conflicts.overlaps["rule-x-break"]).toBeUndefined();
    expect(conflicts.overlaps["rule-y-break"]).toBeUndefined();
    expect(conflicts.overlaps["rule-color"]).toEqual(["column-rule-color", "row-rule-color"]);
    expect(conflicts.overlaps["rule-column-color"]).toEqual(["column-rule-color"]);
    expect(conflicts.overlaps["rule-row-color"]).toEqual(["row-rule-color"]);
    expect(conflicts.overlaps["rule-x-color"]).toBeUndefined();
    expect(conflicts.overlaps["rule-y-color"]).toBeUndefined();
    expect(conflicts.overlaps["rule-style"]).toEqual(["column-rule-style", "row-rule-style"]);
    expect(conflicts.overlaps["rule-column-style"]).toEqual(["column-rule-style"]);
    expect(conflicts.overlaps["rule-row-style"]).toEqual(["row-rule-style"]);
    expect(conflicts.overlaps["rule-x-style"]).toBeUndefined();
    expect(conflicts.overlaps["rule-y-style"]).toBeUndefined();
    expect(conflicts.overlaps["rule-width"]).toEqual(["column-rule-width", "row-rule-width"]);
    expect(conflicts.overlaps["rule-column-width"]).toEqual(["column-rule-width"]);
    expect(conflicts.overlaps["rule-row-width"]).toEqual(["row-rule-width"]);
    expect(conflicts.overlaps["rule-x-width"]).toBeUndefined();
    expect(conflicts.overlaps["rule-y-width"]).toBeUndefined();
    expect(conflicts.overlaps["rule-inset"]).toEqual(["column-rule-inset", "row-rule-inset"]);
    expect(conflicts.overlaps["rule-column-inset"]).toEqual(["column-rule-inset"]);
    expect(conflicts.overlaps["rule-row-inset"]).toEqual(["row-rule-inset"]);
    expect(conflicts.overlaps["rule-x-inset"]).toBeUndefined();
    expect(conflicts.overlaps["rule-y-inset"]).toBeUndefined();
    expect(conflicts.overlaps["column-rule-inset"]).toBeUndefined();
    expect(conflicts.overlaps["row-rule-inset"]).toBeUndefined();
    expect(conflicts.overlaps["rule-vis"]).toEqual(["column-rule-visibility-items", "row-rule-visibility-items"]);
    expect(conflicts.overlaps["rule-column-vis"]).toEqual(["column-rule-visibility-items"]);
    expect(conflicts.overlaps["rule-row-vis"]).toEqual(["row-rule-visibility-items"]);
    expect(conflicts.overlaps["rule-x-vis"]).toBeUndefined();
    expect(conflicts.overlaps["rule-y-vis"]).toBeUndefined();
    expect(conflicts.overlaps["rule-visibility-items"]).toBeUndefined();
    expect(conflicts.overlaps["rule-column-visibility-items"]).toBeUndefined();
    expect(conflicts.overlaps["rule-row-visibility-items"]).toBeUndefined();
    expect(conflicts.overlaps["column-rule-visibility-items"]).toBeUndefined();
    expect(conflicts.overlaps["row-rule-visibility-items"]).toBeUndefined();
    expect(conflicts.overlaps.start).toBeUndefined();
    expect(conflicts.overlaps.end).toBeUndefined();
    expect(conflicts.overlaps["scroll-m-s"]).toEqual(["scroll-margin-inline-start"]);
    expect(conflicts.overlaps["scroll-m-e"]).toEqual(["scroll-margin-inline-end"]);
    expect(conflicts.overlaps["scroll-m-u"]).toEqual(["scroll-margin-block-start"]);
    expect(conflicts.overlaps["scroll-m-d"]).toEqual(["scroll-margin-block-end"]);
    expect(conflicts.overlaps["scroll-p-s"]).toEqual(["scroll-padding-inline-start"]);
    expect(conflicts.overlaps["scroll-p-e"]).toEqual(["scroll-padding-inline-end"]);
    expect(conflicts.overlaps["scroll-p-u"]).toEqual(["scroll-padding-block-start"]);
    expect(conflicts.overlaps["scroll-p-d"]).toEqual(["scroll-padding-block-end"]);
    expect(conflicts.overlaps["overflow-a"]).toEqual(["overflow-inline"]);
    expect(conflicts.overlaps["overflow-c"]).toEqual(["overflow-block"]);
    expect(conflicts.overlaps["overflow-inline"]).toBeUndefined();
    expect(conflicts.overlaps["overflow-block"]).toBeUndefined();
    expect(conflicts.overlaps["overscroll-behavior-a"]).toEqual(["overscroll-behavior-inline"]);
    expect(conflicts.overlaps["overscroll-behavior-c"]).toEqual(["overscroll-behavior-block"]);
    expect(conflicts.overlaps["overscroll-behavior-inline"]).toBeUndefined();
    expect(conflicts.overlaps["overscroll-behavior-block"]).toBeUndefined();
    expect(conflicts.overlaps["bg-position"]).toEqual(["background-position-x", "background-position-y", "background-position-inline", "background-position-block"]);
    expect(conflicts.overlaps["bg-position-x"]).toEqual(["background-position-x"]);
    expect(conflicts.overlaps["bg-position-y"]).toEqual(["background-position-y"]);
    expect(conflicts.overlaps["bg-position-a"]).toEqual(["background-position-inline"]);
    expect(conflicts.overlaps["bg-position-c"]).toEqual(["background-position-block"]);
    expect(conflicts.overlaps["bg-position-inline"]).toBeUndefined();
    expect(conflicts.overlaps["bg-position-block"]).toBeUndefined();
    expect(conflicts.overlaps["scroll-ms"]).toBeUndefined();
    expect(conflicts.overlaps["scroll-ps"]).toBeUndefined();
    expect(conflicts.overlaps["border-s"]).toContain("border-width-inline-start");
    expect(conflicts.overlaps["border-e"]).toContain("border-width-inline-end");
    expect(conflicts.overlaps["border-u"]).toContain("border-width-block-start");
    expect(conflicts.overlaps["border-d"]).toContain("border-width-block-end");
    expect(conflicts.overlaps.ps).toBeUndefined();
    expect(conflicts.overlaps.pe).toBeUndefined();
    expect(conflicts.overlaps.pis).toBeUndefined();
    expect(conflicts.overlaps.pie).toBeUndefined();
    expect(conflicts.overlaps.pbs).toBeUndefined();
    expect(conflicts.overlaps.pbe).toBeUndefined();
    expect(conflicts.overlaps.ms).toBeUndefined();
    expect(conflicts.overlaps.me).toBeUndefined();
    expect(conflicts.overlaps.mis).toBeUndefined();
    expect(conflicts.overlaps.mie).toBeUndefined();
    expect(conflicts.overlaps.mbs).toBeUndefined();
    expect(conflicts.overlaps.mbe).toBeUndefined();
    expect(conflicts.overlaps["scroll-mis"]).toBeUndefined();
    expect(conflicts.overlaps["scroll-mie"]).toBeUndefined();
    expect(conflicts.overlaps["scroll-mbs"]).toBeUndefined();
    expect(conflicts.overlaps["scroll-mbe"]).toBeUndefined();
    expect(conflicts.overlaps["scroll-pis"]).toBeUndefined();
    expect(conflicts.overlaps["scroll-pie"]).toBeUndefined();
    expect(conflicts.overlaps["scroll-pbs"]).toBeUndefined();
    expect(conflicts.overlaps["scroll-pbe"]).toBeUndefined();
    expect(conflicts.overlaps["border-is"]).toBeUndefined();
    expect(conflicts.overlaps["border-ie"]).toBeUndefined();
    expect(conflicts.overlaps["border-bs"]).toBeUndefined();
    expect(conflicts.overlaps["border-be"]).toBeUndefined();
    expect(conflicts.overlaps.transition).toEqual(["transition-property", "transition-timing-function", "transition-duration"]);
    expect(conflicts.overlaps.columns).toEqual(["column-width", "column-count"]);
    expect(conflicts.overlaps["column-count"]).toEqual(["column-count"]);
    expect(conflicts.overlaps["column-width"]).toEqual(["column-width"]);
    expect(conflicts.overlaps["reading-flow"]).toEqual(["reading-flow"]);
    expect(conflicts.overlaps["reading-order"]).toEqual(["reading-order"]);
    expect(conflicts.overlaps["font-width"]).toEqual(["font-width"]);
    expect(conflicts.overlaps["font-stretch"]).toEqual(["font-width"]);
    expect(conflicts.overlaps["font-synthesis-style"]).toEqual(["font-synthesis-style"]);
    expect(conflicts.overlaps["item-direction"]).toEqual(["item-direction"]);
    expect(conflicts.overlaps["item-track"]).toEqual(["item-direction"]);
    expect(conflicts.overlaps["item-wrap"]).toEqual(["item-wrap"]);
    expect(conflicts.overlaps["item-cross"]).toEqual(["item-wrap"]);
    expect(conflicts.overlaps["item-pack"]).toEqual(["item-pack"]);
    expect(conflicts.overlaps["flow-tolerance"]).toEqual(["flow-tolerance"]);
    expect(conflicts.overlaps["vertical-align"]).toEqual(["baseline-source", "alignment-baseline", "baseline-shift"]);
    expect(conflicts.overlaps["baseline-shift"]).toEqual(["baseline-shift"]);
    expect(conflicts.overlaps["text-box-trim"]).toEqual(["text-box-trim"]);
    expect(conflicts.overlaps.pause).toEqual(["pause-before", "pause-after"]);
    expect(conflicts.overlaps.cue).toEqual(["cue-before", "cue-after"]);
    expect(conflicts.overlaps["box-shadow-color"]).toEqual(["box-shadow-color"]);
    expect(conflicts.overlaps["box-shadow-offset"]).toEqual(["box-shadow-offset"]);
    expect(conflicts.overlaps["box-shadow-blur"]).toEqual(["box-shadow-blur"]);
    expect(conflicts.overlaps["box-shadow-spread"]).toEqual(["box-shadow-spread"]);
    expect(conflicts.overlaps["box-shadow-position"]).toEqual(["box-shadow-position"]);
    expect(conflicts.keywords.outline).toBeUndefined();
    expect(conflicts.overlaps.outline).toEqual(["outline-width", "outline-style", "outline-color"]);
    expect(conflicts.overlaps.radius).toEqual(["border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius", "border-start-start-radius", "border-start-end-radius", "border-end-start-radius", "border-end-end-radius"]);
    expect(conflicts.overlaps["radius-t"]).toEqual(["border-top-left-radius", "border-top-right-radius"]);
    expect(conflicts.overlaps["radius-r"]).toEqual(["border-top-right-radius", "border-bottom-right-radius"]);
    expect(conflicts.overlaps["radius-b"]).toEqual(["border-bottom-right-radius", "border-bottom-left-radius"]);
    expect(conflicts.overlaps["radius-l"]).toEqual(["border-top-left-radius", "border-bottom-left-radius"]);
    expect(conflicts.overlaps["radius-s"]).toEqual(["border-start-start-radius", "border-end-start-radius"]);
    expect(conflicts.overlaps["radius-e"]).toEqual(["border-start-end-radius", "border-end-end-radius"]);
    expect(conflicts.overlaps["radius-u"]).toEqual(["border-start-start-radius", "border-start-end-radius"]);
    expect(conflicts.overlaps["radius-d"]).toEqual(["border-end-start-radius", "border-end-end-radius"]);
    expect(conflicts.overlaps["radius-tl"]).toEqual(["border-top-left-radius"]);
    expect(conflicts.overlaps["radius-ss"]).toEqual(["border-start-start-radius"]);
    expect(conflicts.overlaps["radius-xs"]).toBeUndefined();
    expect(conflicts.overlaps["radius-xe"]).toBeUndefined();
    expect(conflicts.overlaps["radius-ys"]).toBeUndefined();
    expect(conflicts.overlaps["radius-ye"]).toBeUndefined();
    expect(conflicts.overlaps["radius-us"]).toBeUndefined();
    expect(conflicts.overlaps["radius-ue"]).toBeUndefined();
    expect(conflicts.overlaps["radius-ds"]).toBeUndefined();
    expect(conflicts.overlaps["radius-de"]).toBeUndefined();
    expect(conflicts.overlaps.rounded).toBeUndefined();
    expect(conflicts.overlaps["rounded-t"]).toBeUndefined();
    expect(conflicts.overlaps["border-top-radius"]).toBeUndefined();
    expect(conflicts.overlaps["corner-top-left-shape"]).toBeUndefined();
    expect(conflicts.overlaps["corner-tl-shape"]).toEqual(["corner-top-left-shape"]);
    expect(conflicts.overlaps["corner-ss-shape"]).toEqual(["corner-start-start-shape"]);
    expect(conflicts.overlaps["corner-start-start-shape"]).toBeUndefined();
    expect(conflicts.overlaps["corner-top-shape"]).toBeUndefined();
    expect(conflicts.overlaps["corner-t-shape"]).toEqual(["corner-top-left-shape", "corner-top-right-shape"]);
    expect(conflicts.overlaps["corner-right-shape"]).toBeUndefined();
    expect(conflicts.overlaps["corner-bottom-shape"]).toBeUndefined();
    expect(conflicts.overlaps["corner-left-shape"]).toBeUndefined();
    expect(conflicts.overlaps["corner-block-start-shape"]).toBeUndefined();
    expect(conflicts.overlaps["corner-u-shape"]).toEqual(["corner-start-start-shape", "corner-start-end-shape"]);
    expect(conflicts.overlaps["corner-inline-end-shape"]).toBeUndefined();
    expect(conflicts.overlaps["corner-e-shape"]).toEqual(["corner-start-end-shape", "corner-end-end-shape"]);
    expect(conflicts.overlaps["corner-shape"]).toEqual(["corner-top-left-shape", "corner-top-right-shape", "corner-bottom-right-shape", "corner-bottom-left-shape"]);
    expect(conflicts.overlaps["corner-top-left"]).toBeUndefined();
    expect(conflicts.overlaps["corner-tl"]).toEqual(["border-top-left-radius", "corner-top-left-shape"]);
    expect(conflicts.overlaps["corner-ss"]).toEqual(["border-start-start-radius", "corner-start-start-shape"]);
    expect(conflicts.overlaps["corner-start-start"]).toBeUndefined();
    expect(conflicts.overlaps["corner-top"]).toBeUndefined();
    expect(conflicts.overlaps["corner-t"]).toEqual(["border-top-left-radius", "border-top-right-radius", "corner-top-left-shape", "corner-top-right-shape"]);
    expect(conflicts.overlaps["corner-block-start"]).toBeUndefined();
    expect(conflicts.overlaps["corner-u"]).toEqual(["border-start-start-radius", "border-start-end-radius", "corner-start-start-shape", "corner-start-end-shape"]);
    expect(conflicts.overlaps.corner).toEqual(["border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius", "corner-top-left-shape", "corner-top-right-shape", "corner-bottom-right-shape", "corner-bottom-left-shape"]);
    expect(conflicts.overlaps["border-shape"]).toEqual(["border-shape"]);
  });

  it("keeps footprints unique and non-empty", () => {
    for (const [prefix, atoms] of Object.entries(conflicts.overlaps)) {
      expect(atoms.length).toBeGreaterThan(0);
      expect(new Set(atoms).size).toBe(atoms.length);
      expect(prefix.length).toBeGreaterThan(0);
    }
  });
});

describe("pre-bound cn (preset-standard/merge)", () => {
  it("merges with the standard table, zero-config", () => {
    expect(cn("p:4 flex", "p:8")).toBe("flex p:8");
    expect(cn("p:4", "p-x:8")).toBe("p:4 p-x:8");
    expect(cn("flex", "hidden")).toBe("hidden");
    expect(cn("display:block", "hidden")).toBe("hidden");
    expect(cn("border-box", "box-sizing:content")).toBe("box-sizing:content");
    expect(cn("{p:4;m:2}@hover", "p:8@hover")).toBe("m:2@hover p:8@hover");
  });
});

describe("generator.merge (bound to resolved conflicts)", () => {
  it("merges using the preset's conflicts", async () => {
    const tea = await createGenerator({ presets: [presetStandard()] });
    expect(tea.merge("p:4", "p-x:8")).toBe("p:4 p-x:8");
    expect(tea.merge("p-s:4", "p-x:8")).toBe("p-s:4 p-x:8");
    expect(tea.merge("flex", "hidden")).toBe("hidden");
    expect(tea.merge("transition-duration:300", "transition")).toBe("transition");
  });
});

describe("conformance — the table points at real standard rules", () => {
  it("every declared keyword resolves to CSS", async () => {
    const tea = await createGenerator({ presets: [presetStandard()] });
    for (const keyword of Object.keys(conflicts.keywords)) {
      const css = (await tea.generate(keyword, { preflights: false })).css;
      if (!css.includes("{")) throw new Error(`Conflict keyword has no generated CSS: ${keyword}`);
    }
  });

  it("every overlap prefix has a generating probe", async () => {
    const tea = await createGenerator({ presets: [presetStandard()] });
    for (const prefix of Object.keys(conflicts.overlaps)) {
      const token = overlapProbe(prefix);
      const css = (await tea.generate(token, { preflights: false })).css;
      if (!css.includes("{")) throw new Error(`Conflict prefix has no generated CSS: ${prefix} via ${token}`);
    }
  });
});
