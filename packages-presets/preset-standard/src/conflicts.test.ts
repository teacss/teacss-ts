import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { conflicts } from "./conflicts";
import { directionMap, isDirectionKey, radiusCornersForConflict } from "./helpers/mappings";
import { presetStandard } from "./index";
import { cn, createStandardMerger } from "./merge";

const spacingDirections = "(?:-(?:x|y|a|c|s|e|u|n|t|r|b|l))?";
const directions = "(?:x|y|a|c|s|e|u|n|t|r|b|l)?";

function overlapProbe(prefix: string): string {
  if (new RegExp(`^(p|m)${spacingDirections}$`).test(prefix)) return `${prefix}:1`;
  if (new RegExp(`^scroll-[mp]${directions}$`).test(prefix)) return `${prefix}:1`;
  if (/^(?:(?:min-|max-)?(?:w|h|a-size|c-size))$/.test(prefix)) return `${prefix}:1`;
  if (/^(?:i|i-[xyacseuntrbl])$/.test(prefix)) return `${prefix}:1`;
  if (/^(?:gap|gap-column|gap-row)$/.test(prefix)) return `${prefix}:1`;
  if (/^(?:place|align|justify)-(?:content|items|self)$/.test(prefix)) return `${prefix}:center`;

  const exact: Record<string, string> = {
    d: "d:block",
    "box-sizing": "box-sizing:border-box",
    position: "position:relative",
    "position-anchor": "position-anchor:--anchor",
    vis: "vis:hidden",
    flex: "flex:1",
    "flex-grow": "flex-grow:1",
    "flex-shrink": "flex-shrink:1",
    "flex-basis": "flex-basis:auto",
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
    "grid-rows": "grid-rows:2",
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
    overflow: "overflow:hidden",
    "overflow-x": "overflow-x:hidden",
    "overflow-y": "overflow-y:hidden",
    "overflow-a": "overflow-a:hidden",
    "overflow-c": "overflow-c:hidden",
    "overflow-m": "overflow-m:1",
    overscroll: "overscroll:contain",
    "overscroll-x": "overscroll-x:contain",
    "overscroll-y": "overscroll-y:contain",
    "overscroll-a": "overscroll-a:contain",
    "overscroll-c": "overscroll-c:contain",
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
    "block-step": "block-step:[24px_padding-box_start_nearest]",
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
    "font-language-override": "font-language-override:normal",
    "font-palette": "font-palette:light",
    "font-synthesis-weight": "font-synthesis-weight:auto",
    "font-synthesis-style": "font-synthesis-style:auto",
    "font-synthesis-small-caps": "font-synthesis-small-caps:auto",
    "font-variant-emoji": "font-variant-emoji:emoji",
    "text-stroke": "text-stroke:[2px_red]",
    "text-stroke-width": "text-stroke-width:1",
    "text-stroke-color": "text-stroke-color:red-800",
    "underline-position": "underline-position:auto",
    "decoration-skip-box": "decoration-skip-box:all",
    "decoration-skip-self": "decoration-skip-self:skip-all",
    "decoration-skip-spaces": "decoration-skip-spaces:all",
    "decoration-skip-ink": "decoration-skip-ink:auto",
    "text-emphasis": "text-emphasis:[filled_red]",
    "text-emphasis-style": "text-emphasis-style:dot",
    "text-emphasis-color": "text-emphasis-color:red-800",
    "text-emphasis-position": "text-emphasis-position:over",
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
    shadow: "shadow:1x",
    "inset-shadow": "inset-shadow:1x",
    "shadow-outline-width": "shadow-outline-width:1",
    "inset-shadow-outline-width": "inset-shadow-outline-width:1",
    transform: "transform:[scale(1.1)]",
    translate: "translate:1",
    "translate-x": "translate-x:1",
    "translate-y": "translate-y:1",
    "translate-z": "translate-z:1",
    scale: "scale:50",
    "scale-x": "scale-x:50",
    "scale-y": "scale-y:50",
    "scale-z": "scale-z:50",
    "rotate-x": "rotate-x:45",
    "rotate-y": "rotate-y:45",
    "rotate-z": "rotate-z:45",
    skew: "skew:6",
    "skew-x": "skew-x:6",
    "skew-y": "skew-y:6",
    transition: "transition:all",
    "transition-behavior": "transition-behavior:normal",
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
    "animation-timeline": "animation-timeline:auto",
    "animation-range-start": "animation-range-start:normal",
    "animation-range-end": "animation-range-end:normal",
    "anchor-scope": "anchor-scope:none",
    "position-try": "position-try:flip-block",
    "position-vis": "position-vis:always",
    overlay: "overlay:auto",
    "reading-flow": "reading-flow:normal",
    "reading-order": "reading-order:0",
    "scroll-timeline-name": "scroll-timeline-name:none",
    "scroll-timeline-axis": "scroll-timeline-axis:block",
    "timeline-scope": "timeline-scope:--reveal",
    "view-timeline-name": "view-timeline-name:none",
    "view-timeline-axis": "view-timeline-axis:block",
    "caret-animation": "caret-animation:auto",
    interactivity: "interactivity:auto",
    "interest-delay-start": "interest-delay-start:100",
    "interest-delay-end": "interest-delay-end:100",
    "nav-up": "nav-up:auto",
    "nav-right": "nav-right:auto",
    "nav-down": "nav-down:auto",
    "nav-left": "nav-left:auto",
    "window-drag": "window-drag:none",
    "spatial-nav-contain": "spatial-nav-contain:auto",
    "spatial-nav-action": "spatial-nav-action:auto",
    "spatial-nav-function": "spatial-nav-function:normal",
    "dynamic-range-limit": "dynamic-range-limit:standard",
    "string-set": "string-set:none",
    "bookmark-level": "bookmark-level:1",
    "bookmark-label": "bookmark-label:[content(text)]",
    "bookmark-state": "bookmark-state:open",
    running: "running:chapter",
    "footnote-display": "footnote-display:block",
    "footnote-policy": "footnote-policy:auto",
    "image-resolution": "image-resolution:300dpi",
    "animation-composition": "animation-composition:add",
    "view-transition-class": "view-transition-class:none",
    "view-transition-group": "view-transition-group:normal",
    "view-transition-scope": "view-transition-scope:none",
    "marker-start": "marker-start:none",
    "marker-mid": "marker-mid:none",
    "marker-end": "marker-end:none",
    "pause-before": "pause-before:none",
    "pause-after": "pause-after:none",
    "rest-before": "rest-before:none",
    "rest-after": "rest-after:none",
    "cue-before": "cue-before:none",
    "cue-after": "cue-after:none",
    speak: "speak:auto",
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

  if (/^radius(?:-(?:t|r|b|l|tl|tr|br|bl|s|e|u|n|ss|se|es|ee))?$/.test(prefix)) return `${prefix}:1x`;
  if (/^corner(?:-[a-z]+(?:-[a-z]+)*)?(?:-shape)?$/.test(prefix)) return `${prefix}:bevel`;
  if (/^border(?:-(?:x|y|a|c|s|e|u|n|t|r|b|l))?$/.test(prefix)) return `${prefix}:[1px_solid_red]`;
  if (/^border(?:-(?:x|y|a|c|s|e|u|n|t|r|b|l))?-width$/.test(prefix)) return `${prefix}:1`;
  if (/^border(?:-(?:x|y|a|c|s|e|u|n|t|r|b|l))?-style$/.test(prefix)) return `${prefix}:solid`;
  if (/^border(?:-(?:x|y|a|c|s|e|u|n|t|r|b|l))?-color$/.test(prefix)) return `${prefix}:red-800`;
  if (/^overflow-m-(?:x|y|a|c|s|e|u|n|t|r|b|l)$/.test(prefix)) return `${prefix}:1`;
  if (/^scroll-[mp](?:-(?:x|y|a|c|s|e|u|n|t|r|b|l))?$/.test(prefix)) return `${prefix}:1`;
  if (/^(?:filter-)?blur$|^backdrop-blur$/.test(prefix)) return `${prefix}:1`;
  if (/^(?:filter-)?(?:brightness|contrast|saturate)$|^backdrop-(?:brightness|contrast|saturate)$/.test(prefix)) return `${prefix}:50`;
  if (/^(?:filter-)?hue-rotate$|^backdrop-hue-rotate$/.test(prefix)) return `${prefix}:90`;
  if (/^(?:filter-)?(?:grayscale|invert|opacity|sepia)$|^backdrop-(?:grayscale|invert|sepia|opacity)$/.test(prefix)) return `${prefix}:50`;
  if (/^(?:filter-)?drop-shadow$/.test(prefix)) return `${prefix}:2x`;

  throw new Error(`Missing overlap probe for ${prefix}`);
}

describe("standard conflict table", () => {
  it("declares representative keyword and overlap footprints", () => {
    expect(Object.keys(directionMap)).toEqual(["", "x", "y", "a", "c", "s", "e", "u", "n", "t", "r", "b", "l"]);
    expect(directionMap.x).toEqual(["-left", "-right"]);
    expect(directionMap.y).toEqual(["-top", "-bottom"]);
    expect(directionMap.a).toEqual(["-inline"]);
    expect(directionMap.c).toEqual(["-block"]);
    expect(directionMap.u).toEqual(["-block-start"]);
    expect(directionMap.n).toEqual(["-block-end"]);
    expect(isDirectionKey("toString")).toEqual(false);
    const looseDirectionMap = directionMap as Record<string, unknown>;
    expect(looseDirectionMap.inline).toBeUndefined();
    expect(looseDirectionMap["x-start"]).toBeUndefined();
    expect(looseDirectionMap.d).toBeUndefined();
    expect(radiusCornersForConflict("u")).toEqual(["start-start", "start-end"]);
    expect(radiusCornersForConflict("n")).toEqual(["end-start", "end-end"]);
    expect(radiusCornersForConflict("s")).toEqual(["start-start", "end-start"]);
    expect(conflicts.keywords.flex).toBeUndefined();
    expect(conflicts.keywords.ruby).toBeUndefined();
    expect(conflicts.keywords.none).toBeUndefined();
    expect(conflicts.keywords["flex-wrap"]).toBeUndefined();
    expect(conflicts.keywords["flex-nowrap"]).toBeUndefined();
    expect(conflicts.keywords["flex-wrap-reverse"]).toBeUndefined();
    expect(conflicts.overlaps.d).toEqual(["display"]);
    expect(conflicts.overlaps.display).toBeUndefined();
    expect(conflicts.overlaps.position).toEqual(["position", "position-anchor"]);
    expect(conflicts.overlaps["position-anchor"]).toEqual(["position-anchor"]);
    expect(conflicts.overlaps["flex-wrap"]).toEqual(["flex-wrap"]);
    expect(conflicts.overlaps.flex).toEqual(["flex-grow", "flex-shrink", "flex-basis"]);
    expect(conflicts.overlaps["flex-grow"]).toEqual(["flex-grow"]);
    expect(conflicts.overlaps["flex-shrink"]).toEqual(["flex-shrink"]);
    expect(conflicts.overlaps["flex-basis"]).toEqual(["flex-basis"]);
    expect(conflicts.overlaps.sr).toContain("padding-inline-start");
    expect(conflicts.overlaps.sr).toContain("overflow-inline");
    expect(conflicts.overlaps.sr).toContain("border-width-block-end");
    expect(conflicts.keywords["text-truncate"]).toBeUndefined();
    expect(conflicts.keywords["text-overflow:truncate"]).toBeUndefined();
    expect(conflicts.overlaps.p).toContain("padding-left");
    expect(conflicts.overlaps.p).toContain("padding-inline-start");
    expect(conflicts.overlaps["p-x"]).toEqual(["padding-left", "padding-right"]);
    expect(conflicts.overlaps["p-a"]).toEqual(["padding-inline-start", "padding-inline-end"]);
    expect(conflicts.overlaps["p-n"]).toEqual(["padding-block-end"]);
    expect(conflicts.overlaps["p-d"]).toBeUndefined();
    expect(conflicts.overlaps["m-y"]).toEqual(["margin-top", "margin-bottom"]);
    expect(conflicts.overlaps["m-n"]).toEqual(["margin-block-end"]);
    expect(conflicts.overlaps.px).toBeUndefined();
    expect(conflicts.overlaps["padding-inline"]).toBeUndefined();
    expect(conflicts.overlaps.i).toEqual(["inset-inline-start", "inset-inline-end", "inset-block-start", "inset-block-end", "top", "right", "bottom", "left"]);
    expect(conflicts.overlaps["i-x"]).toEqual(["left", "right"]);
    expect(conflicts.overlaps["i-a"]).toEqual(["inset-inline-start", "inset-inline-end"]);
    expect(conflicts.overlaps["i-n"]).toEqual(["inset-block-end"]);
    expect(conflicts.overlaps["i-d"]).toBeUndefined();
    expect(conflicts.overlaps["i-t"]).toEqual(["top"]);
    expect(conflicts.overlaps.inset).toBeUndefined();
    expect(conflicts.overlaps["inset-x"]).toBeUndefined();
    expect(conflicts.overlaps["a-size"]).toEqual(["inline-size"]);
    expect(conflicts.overlaps["c-size"]).toEqual(["block-size"]);
    expect(conflicts.overlaps["min-a-size"]).toEqual(["min-inline-size"]);
    expect(conflicts.overlaps["max-c-size"]).toEqual(["max-block-size"]);
    expect(conflicts.overlaps["x-size"]).toBeUndefined();
    expect(conflicts.overlaps.gap).toEqual(["column-gap", "row-gap"]);
    expect(conflicts.overlaps["gap-column"]).toEqual(["column-gap"]);
    expect(conflicts.overlaps["gap-row"]).toEqual(["row-gap"]);
    expect(conflicts.overlaps["gap-x"]).toBeUndefined();
    expect(conflicts.overlaps.rule).toEqual(["column-rule-width", "column-rule-style", "column-rule-color", "row-rule-width", "row-rule-style", "row-rule-color"]);
    expect(conflicts.overlaps["rule-column"]).toEqual(["column-rule-width", "column-rule-style", "column-rule-color"]);
    expect(conflicts.overlaps["rule-row"]).toEqual(["row-rule-width", "row-rule-style", "row-rule-color"]);
    expect(conflicts.overlaps["rule-break"]).toEqual(["column-rule-break", "row-rule-break"]);
    expect(conflicts.overlaps["rule-column-break"]).toEqual(["column-rule-break"]);
    expect(conflicts.overlaps["rule-x-width"]).toBeUndefined();
    expect(conflicts.overlaps["rule-row-inset"]).toEqual(["row-rule-inset"]);
    expect(conflicts.overlaps["rule-vis"]).toEqual(["column-rule-visibility-items", "row-rule-visibility-items"]);
    expect(conflicts.overlaps["column-rule-visibility-items"]).toBeUndefined();
    expect(conflicts.overlaps["scroll-m-s"]).toEqual(["scroll-margin-inline-start"]);
    expect(conflicts.overlaps["scroll-m-n"]).toEqual(["scroll-margin-block-end"]);
    expect(conflicts.overlaps["scroll-p-n"]).toEqual(["scroll-padding-block-end"]);
    expect(conflicts.overlaps["scroll-p-d"]).toBeUndefined();
    expect(conflicts.overlaps["scroll-ms"]).toBeUndefined();
    expect(conflicts.overlaps["overflow-a"]).toEqual(["overflow-inline"]);
    expect(conflicts.overlaps["overflow-c"]).toEqual(["overflow-block"]);
    expect(conflicts.overlaps["overflow-m-n"]).toEqual(["overflow-clip-margin-block-end"]);
    expect(conflicts.overlaps["overflow-inline"]).toBeUndefined();
    expect(conflicts.overlaps["overscroll-a"]).toEqual(["overscroll-behavior-inline"]);
    expect(conflicts.overlaps["overscroll-c"]).toEqual(["overscroll-behavior-block"]);
    expect(conflicts.overlaps["overscroll-behavior-a"]).toBeUndefined();
    expect(conflicts.overlaps["overscroll-behavior-inline"]).toBeUndefined();
    expect(conflicts.overlaps["bg-position"]).toEqual(["background-position"]);
    expect(conflicts.overlaps["bg-position-x"]).toBeUndefined();
    expect(conflicts.overlaps["bg-position-y"]).toBeUndefined();
    expect(conflicts.overlaps["bg-position-a"]).toBeUndefined();
    expect(conflicts.overlaps["bg-position-c"]).toBeUndefined();
    expect(conflicts.overlaps["bg-position-inline"]).toBeUndefined();
    expect(conflicts.overlaps["border-x-width"]).toEqual(["border-width-left", "border-width-right"]);
    expect(conflicts.overlaps["border-u"]).toContain("border-width-block-start");
    expect(conflicts.overlaps["border-n"]).toEqual(["border-width-block-end", "border-style-block-end", "border-color-block-end"]);
    expect(conflicts.overlaps["border-n-width"]).toEqual(["border-width-block-end"]);
    expect(conflicts.overlaps.ps).toBeUndefined();
    expect(conflicts.overlaps["border-is"]).toBeUndefined();
    expect(conflicts.overlaps.transition).toEqual(["transition-property", "transition-timing-function", "transition-duration"]);
    expect("filter" in conflicts.keywords).toEqual(false);
    expect("backdrop-filter" in conflicts.keywords).toEqual(false);
    expect(conflicts.overlaps.animation).toEqual([
      "animation-name",
      "animation-duration",
      "animation-timing-function",
      "animation-delay",
      "animation-iteration-count",
      "animation-direction",
      "animation-fill-mode",
      "animation-play-state",
      "animation-composition",
      "animation-timeline",
      "animation-range-start",
      "animation-range-end",
    ]);
    expect(conflicts.overlaps["animation-composition"]).toEqual(["animation-composition"]);
    expect(conflicts.overlaps["animation-timeline"]).toEqual(["animation-timeline"]);
    expect(conflicts.overlaps["animation-range"]).toBeUndefined();
    expect(conflicts.overlaps.transform).toEqual(["transform", "transform-rotate-x", "transform-rotate-y", "transform-rotate-z", "transform-skew", "transform-skew-x", "transform-skew-y"]);
    expect(conflicts.overlaps["rotate-x"]).toEqual(["transform-rotate-x"]);
    expect(conflicts.overlaps["rotate-y"]).toEqual(["transform-rotate-y"]);
    expect(conflicts.overlaps["rotate-z"]).toEqual(["transform-rotate-z"]);
    expect(conflicts.overlaps.columns).toEqual(["column-width", "column-count"]);
    expect(conflicts.overlaps["font-stretch"]).toEqual(["font-stretch"]);
    expect(conflicts.overlaps["item-track"]).toEqual(["item-direction"]);
    expect(conflicts.overlaps["item-cross"]).toEqual(["item-wrap"]);
    expect(conflicts.overlaps["vertical-align"]).toEqual(["baseline-source", "alignment-baseline", "baseline-shift"]);
    expect(conflicts.overlaps["position-try"]).toEqual(["position-try-order", "position-try-fallbacks"]);
    expect(conflicts.overlaps["position-try-order"]).toBeUndefined();
    expect(conflicts.overlaps["position-try-fallbacks"]).toBeUndefined();
    expect("pause" in conflicts.overlaps).toEqual(false);
    expect("rest" in conflicts.overlaps).toEqual(false);
    expect("cue" in conflicts.overlaps).toEqual(false);
    expect(conflicts.overlaps["pause-before"]).toEqual(["pause-before"]);
    expect(conflicts.overlaps["pause-after"]).toEqual(["pause-after"]);
    expect(conflicts.overlaps["rest-before"]).toEqual(["rest-before"]);
    expect(conflicts.overlaps["rest-after"]).toEqual(["rest-after"]);
    expect(conflicts.overlaps["cue-before"]).toEqual(["cue-before"]);
    expect(conflicts.overlaps["cue-after"]).toEqual(["cue-after"]);
    expect("spatial-navigation-contain" in conflicts.overlaps).toEqual(false);
    expect("spatial-navigation-action" in conflicts.overlaps).toEqual(false);
    expect("spatial-navigation-function" in conflicts.overlaps).toEqual(false);
    expect(conflicts.overlaps["spatial-nav-contain"]).toEqual(["spatial-navigation-contain"]);
    expect(conflicts.overlaps["spatial-nav-action"]).toEqual(["spatial-navigation-action"]);
    expect(conflicts.overlaps["spatial-nav-function"]).toEqual(["spatial-navigation-function"]);
    expect(conflicts.overlaps.shadow).toEqual(["box-shadow-value"]);
    expect(conflicts.overlaps["box-shadow"]).toBeUndefined();
    expect(conflicts.overlaps["inset-shadow"]).toEqual(["box-shadow-value"]);
    expect(conflicts.overlaps["shadow-outline"]).toBeUndefined();
    expect(conflicts.overlaps["shadow-outline-width"]).toEqual(["shadow-outline-width", "box-shadow-value"]);
    expect(conflicts.overlaps["inset-shadow-outline"]).toBeUndefined();
    expect(conflicts.overlaps["inset-shadow-outline-width"]).toEqual(["inset-shadow-outline-width", "box-shadow-value"]);
    expect(conflicts.overlaps.boxrim).toBeUndefined();
    expect(conflicts.overlaps["boxrim-width"]).toBeUndefined();
    expect(conflicts.overlaps["i-boxrim"]).toBeUndefined();
    expect(conflicts.overlaps["i-boxrim-width"]).toBeUndefined();
    expect(conflicts.overlaps.ring).toBeUndefined();
    expect(conflicts.overlaps["ring-width"]).toBeUndefined();
    expect(conflicts.overlaps["i-ring"]).toBeUndefined();
    expect(conflicts.overlaps["i-ring-width"]).toBeUndefined();
    expect(conflicts.overlaps["box-shadow-color"]).toBeUndefined();
    expect(conflicts.overlaps["box-shadow-offset"]).toBeUndefined();
    expect(conflicts.overlaps["box-shadow-blur"]).toBeUndefined();
    expect(conflicts.overlaps["box-shadow-spread"]).toBeUndefined();
    expect(conflicts.overlaps["box-shadow-position"]).toBeUndefined();
    expect(conflicts.keywords["text-stroke"]).toBeUndefined();
    expect(conflicts.overlaps["text-stroke"]).toEqual(["-webkit-text-stroke-width", "-webkit-text-stroke-color"]);
    expect(conflicts.overlaps["text-stroke-width"]).toEqual(["-webkit-text-stroke-width"]);
    expect(conflicts.overlaps["text-stroke-color"]).toEqual(["-webkit-text-stroke-color"]);
    expect(conflicts.keywords.outline).toBeUndefined();
    expect(conflicts.overlaps.outline).toEqual(["outline-width", "outline-style", "outline-color"]);
    expect(conflicts.keywords["text-emphasis"]).toBeUndefined();
    expect(conflicts.overlaps["text-emphasis"]).toEqual(["text-emphasis-style", "text-emphasis-color"]);
    expect(conflicts.overlaps["text-emphasis-style"]).toEqual(["text-emphasis-style"]);
    expect(conflicts.overlaps["text-emphasis-color"]).toEqual(["text-emphasis-color"]);
    expect(conflicts.overlaps["text-emphasis-position"]).toEqual(["text-emphasis-position"]);
    expect(conflicts.overlaps["text-emphasis-skip"]).toEqual(["text-emphasis-skip"]);
    expect(conflicts.keywords["block-step"]).toBeUndefined();
    expect(conflicts.overlaps["block-step"]).toEqual(["block-step-size", "block-step-insert", "block-step-align", "block-step-round"]);
    expect(conflicts.overlaps["block-step-size"]).toEqual(["block-step-size"]);
    expect(conflicts.overlaps["block-step-insert"]).toEqual(["block-step-insert"]);
    expect(conflicts.overlaps["block-step-align"]).toEqual(["block-step-align"]);
    expect(conflicts.overlaps["block-step-round"]).toEqual(["block-step-round"]);
    expect(conflicts.keywords.transition).toBeUndefined();
    expect(conflicts.overlaps.radius).toEqual(["border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius", "border-start-start-radius", "border-start-end-radius", "border-end-start-radius", "border-end-end-radius"]);
    expect(conflicts.overlaps["radius-u"]).toEqual(["border-start-start-radius", "border-start-end-radius"]);
    expect(conflicts.overlaps["radius-n"]).toEqual(["border-end-start-radius", "border-end-end-radius"]);
    expect(conflicts.overlaps["radius-tl"]).toEqual(["border-top-left-radius"]);
    expect(conflicts.overlaps["radius-ss"]).toEqual(["border-start-start-radius"]);
    expect(conflicts.overlaps["radius-xs"]).toBeUndefined();
    expect(conflicts.overlaps.rounded).toBeUndefined();
    expect(conflicts.overlaps["corner-tl-shape"]).toEqual(["corner-top-left-shape"]);
    expect(conflicts.overlaps["corner-n-shape"]).toEqual(["corner-end-start-shape", "corner-end-end-shape"]);
    expect(conflicts.overlaps["corner-n"]).toEqual(["border-end-start-radius", "border-end-end-radius", "corner-end-start-shape", "corner-end-end-shape"]);
    expect(conflicts.overlaps["corner-ss-shape"]).toEqual(["corner-start-start-shape"]);
    expect(conflicts.overlaps["corner-t-shape"]).toEqual(["corner-top-left-shape", "corner-top-right-shape"]);
    expect(conflicts.overlaps["corner-block-start-shape"]).toBeUndefined();
    expect(conflicts.overlaps["corner-u-shape"]).toEqual(["corner-start-start-shape", "corner-start-end-shape"]);
    expect(conflicts.overlaps["corner-shape"]).toEqual(["corner-top-left-shape", "corner-top-right-shape", "corner-bottom-right-shape", "corner-bottom-left-shape"]);
    expect(conflicts.overlaps["corner-tl"]).toEqual(["border-top-left-radius", "corner-top-left-shape"]);
    expect(conflicts.overlaps["corner-ss"]).toEqual(["border-start-start-radius", "corner-start-start-shape"]);
    expect(conflicts.overlaps["corner-t"]).toEqual(["border-top-left-radius", "border-top-right-radius", "corner-top-left-shape", "corner-top-right-shape"]);
    expect(conflicts.overlaps["corner-block-start"]).toBeUndefined();
    expect(conflicts.overlaps["corner-u"]).toEqual(["border-start-start-radius", "border-start-end-radius", "corner-start-start-shape", "corner-start-end-shape"]);
    expect(conflicts.overlaps.corner).toEqual(["border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius", "corner-top-left-shape", "corner-top-right-shape", "corner-bottom-right-shape", "corner-bottom-left-shape"]);
  });

  it("keeps footprints unique and non-empty", () => {
    for (const [prefix, atoms] of Object.entries(conflicts.overlaps)) {
      expect(atoms.length).toBeGreaterThan(0);
      expect(new Set(atoms).size).toBe(atoms.length);
      expect(prefix.length).toBeGreaterThan(0);
    }
  });

  it("does not publish removed bare position keywords", () => {
    const actual = Object.entries(conflicts.keywords)
      .filter(([, atoms]) => atoms === "position")
      .map(([value]) => value);

    expect(actual).toEqual([]);
  });
});

describe("pre-bound cn (preset-standard/merge)", () => {
  it("merges with the standard table, zero-config", () => {
    expect(cn("p:4 d:flex", "p:8")).toBe("d:flex p:8");
    expect(cn("p:4", "p-x:8")).toBe("p:4 p-x:8");
    expect(cn("d:flex", "d:none")).toBe("d:none");
    expect(cn("box-sizing:border-box", "box-sizing:content-box")).toBe("box-sizing:content-box");
    expect(cn("{p:4;m:2}@hover", "p:8@hover")).toBe("m:2@hover p:8@hover");
  });

  it("composes preset-specific merger plugins without exposing the conflict table", () => {
    const merge = createStandardMerger({
      plugins: [{ name: "keep-custom", group: (token) => (token.prefix === "keep" ? `keep:${token.raw}` : null) }],
    });

    expect(merge("p:4", "p:8", "keep:first", "keep:second")).toEqual("p:8 keep:first keep:second");
  });

  it("applies all-reset cleanup after composed token hooks reach their final form", () => {
    const rewriteAll = createStandardMerger({
      plugins: [
        {
          name: "rewrite-all",
          tokens: (tokens) => tokens.map((token) => (token === "all:unset" ? "all:$reset" : token)),
        },
      ],
    });
    const removeAll = createStandardMerger({
      plugins: [
        {
          name: "remove-all",
          tokens: (tokens) => tokens.filter((token) => token !== "all:unset"),
        },
      ],
    });
    const createAll = createStandardMerger({
      plugins: [
        {
          name: "create-all",
          tokens: (tokens) => tokens.map((token) => (token === "all:$reset" ? "all:unset" : token)),
        },
      ],
    });

    expect(rewriteAll("d:block", "all:unset")).toEqual("d:block all:$reset");
    expect(removeAll("d:block", "all:unset")).toEqual("d:block");
    expect(createAll("d:block", "all:$reset")).toEqual("all:unset");
  });

  it("models animation shorthand resets for timeline and range longhands", () => {
    expect(cn("animation-timeline:[view()]", "animation:fade-in")).toBe("animation:fade-in");
    expect(cn("animation-range-start:[entry]", "animation:fade-in")).toBe("animation:fade-in");
    expect(cn("animation:fade-in", "animation-timeline:[view()]")).toBe("animation:fade-in animation-timeline:[view()]");
    expect(cn("animation:fade-in", "animation-range-start:[entry]")).toBe("animation:fade-in animation-range-start:[entry]");
  });

  it("distinguishes transition presets from the complete CSS shorthand", () => {
    expect(cn("transition-behavior:normal", "transition-behavior:allow-discrete")).toEqual("transition-behavior:allow-discrete");
    expect(cn("transition-delay:100", "transition:[opacity_200ms_50ms]")).toEqual("transition:[opacity_200ms_50ms]");
    expect(cn("transition-behavior:allow-discrete", "transition:$value")).toEqual("transition:$value");
    expect(cn("transition-delay:100", "transition-behavior:allow-discrete", "transition:inherit")).toEqual("transition:inherit");
    expect(cn("transition:[opacity_200ms]", "transition-delay:100")).toEqual("transition:[opacity_200ms] transition-delay:100");
    expect(cn("transition:full", "transition-delay:100")).toEqual("transition:full transition-delay:100");
    expect(cn("transition-behavior:allow-discrete", "transition:full")).toEqual("transition-behavior:allow-discrete transition:full");
    expect(cn("transition-delay:100", "transition:foo")).toEqual("transition-delay:100 transition:foo");
  });

  it("models flex shorthand resets for its three longhands", () => {
    expect(cn("flex-grow:2", "flex:1")).toEqual("flex:1");
    expect(cn("flex-shrink:0", "flex:1")).toEqual("flex:1");
    expect(cn("flex-basis:10px", "flex:1")).toEqual("flex:1");
    expect(cn("flex-grow:2", "flex:[2_2_0%]")).toEqual("flex:[2_2_0%]");
    expect(cn("flex-shrink:0", "flex:$x")).toEqual("flex:$x");
    expect(cn("flex:1", "flex-grow:2")).toEqual("flex:1 flex-grow:2");
    expect(cn("flex:$x", "flex-basis:10px")).toEqual("flex:$x flex-basis:10px");
    expect(cn("flex:1", "flex-shrink:0")).toEqual("flex:1 flex-shrink:0");
    expect(cn("flex:1", "flex-basis:10px")).toEqual("flex:1 flex-basis:10px");
  });

  it("models the border shorthand reset-only border-image longhands", () => {
    expect(cn("border-image-source:none", "border:[1px_solid_red]")).toEqual("border:[1px_solid_red]");
    expect(cn("border-image-source:none", "border:$value")).toEqual("border:$value");
    expect(cn("border:[1px_solid_red]", "border-image-source:none")).toEqual("border:[1px_solid_red] border-image-source:none");
    expect(cn("border-image:[url(border.png)_30]", "border:inherit")).toEqual("border:inherit");
    expect(cn("border:inherit", "border-image:[url(border.png)_30]")).toEqual("border:inherit border-image:[url(border.png)_30]");
    expect(cn("border-image-source:none", "border-t:[1px_solid_red]")).toEqual("border-image-source:none border-t:[1px_solid_red]");
    expect(cn("border-image-source:none", "border:foo")).toEqual("border-image-source:none border:foo");
    expect(cn("border-t-width:1", "border-t:foo")).toEqual("border-t-width:1 border-t:foo");
  });

  it("does not let invalid layout or flex shorthands erase valid component values", () => {
    expect(cn("position-anchor:--menu", "position:foo")).toEqual("position-anchor:--menu position:foo");
    expect(cn("flex-grow:2", "flex:-1")).toEqual("flex-grow:2 flex:-1");
    expect(cn("flex-shrink:0", "flex:foo")).toEqual("flex-shrink:0 flex:foo");
    expect(cn("flex-basis:auto", "flex:[-1_1_auto]")).toEqual("flex-basis:auto flex:[-1_1_auto]");
  });

  it("does not let empty value tokens erase valid declarations", () => {
    expect(cn("d:block", "d:")).toEqual("d:block d:");
    expect(cn("p:4", "p:")).toEqual("p:4 p:");
    expect(cn("transition-delay:100", "transition:")).toEqual("transition-delay:100 transition:");
    expect(cn("border-image-source:none", "border:")).toEqual("border-image-source:none border:");
  });

  it("does not let unsupported static enum values erase valid declarations", () => {
    expect(cn("all:initial", "all:none")).toEqual("all:initial all:none");
    expect(cn("all:initial", "all:foo")).toEqual("all:initial all:foo");
    expect(cn("d:block", "d:foo")).toEqual("d:block d:foo");
    expect(cn("box-sizing:border-box", "box-sizing:foo")).toEqual("box-sizing:border-box box-sizing:foo");
    expect(cn("vis:visible", "vis:$value")).toEqual("vis:visible vis:$value");
    expect(cn("flex-direction:row", "flex-direction:auto")).toEqual("flex-direction:row flex-direction:auto");
    expect(cn("flex-wrap:wrap", "flex-wrap:none")).toEqual("flex-wrap:wrap flex-wrap:none");
    expect(cn("border-collapse:collapse", "border-collapse:foo")).toEqual("border-collapse:collapse border-collapse:foo");
  });

  it("still merges supported enum escape values", () => {
    expect(cn("all:initial", "all:$reset")).toEqual("all:$reset");
    expect(cn("d:block", "d:[inline_flow-root]")).toEqual("d:[inline_flow-root]");
    expect(cn("d:block", "d:$display")).toEqual("d:$display");
    expect(cn("border-collapse:collapse", "border-collapse:[separate]")).toEqual("border-collapse:[separate]");
    expect(cn("border-collapse:collapse", "border-collapse:$value")).toEqual("border-collapse:$value");
  });

  it("does not let invalid numeric layout or flex values erase valid values", () => {
    expect(cn("z-index:1", "z-index:1.5")).toEqual("z-index:1 z-index:1.5");
    expect(cn("z-index:1", "z-index:[auto]")).toEqual("z-index:1 z-index:[auto]");
    expect(cn("order:1", "order:[1.5]")).toEqual("order:1 order:[1.5]");
    expect(cn("flex-grow:1", "flex-grow:-1")).toEqual("flex-grow:1 flex-grow:-1");
    expect(cn("flex-shrink:1", "flex-shrink:[-1]")).toEqual("flex-shrink:1 flex-shrink:[-1]");
    expect(cn("flex-basis:auto", "flex-basis:[-2px]")).toEqual("flex-basis:auto flex-basis:[-2px]");
  });

  it("does not let unsupported direct alignment values erase valid values", () => {
    expect(cn("justify-content:center", "justify-content:between")).toEqual("justify-content:center justify-content:between");
    expect(cn("justify-items:center", "justify-items:foo")).toEqual("justify-items:center justify-items:foo");
    expect(cn("justify-self:center", "justify-self:self-start")).toEqual("justify-self:center justify-self:self-start");
    expect(cn("align-content:center", "align-content:around")).toEqual("align-content:center align-content:around");
    expect(cn("align-items:center", "align-items:foo")).toEqual("align-items:center align-items:foo");
    expect(cn("align-self:center", "align-self:last-baseline")).toEqual("align-self:center align-self:last-baseline");
    expect(cn("align-content:center", "justify-content:center", "place-content:baseline")).toEqual("align-content:center justify-content:center place-content:baseline");
    expect(cn("align-items:center", "justify-items:center", "place-items:normal")).toEqual("align-items:center justify-items:center place-items:normal");
    expect(cn("align-self:center", "justify-self:center", "place-self:baseline")).toEqual("align-self:center justify-self:center place-self:baseline");
  });

  it("still merges valid alignment static and escape values with their CSS footprints", () => {
    expect(cn("align-items:center", "align-items:last")).toEqual("align-items:last");
    expect(cn("align-items:center", "align-items:[unsafe_end]")).toEqual("align-items:[unsafe_end]");
    expect(cn("justify-items:center", "justify-items:$alignment")).toEqual("justify-items:$alignment");
    expect(cn("justify-self:center", "justify-self:inherit")).toEqual("justify-self:inherit");
    expect(cn("align-content:start", "justify-content:end", "place-content:[center_space-between]")).toEqual("place-content:[center_space-between]");
    expect(cn("place-content:[center_space-between]", "align-content:start")).toEqual("place-content:[center_space-between] align-content:start");
    expect(cn("align-items:start", "justify-items:end", "place-items:$alignment")).toEqual("place-items:$alignment");
    expect(cn("align-self:start", "justify-self:end", "place-self:unset")).toEqual("place-self:unset");
  });

  it("still merges valid layout and flex numeric escape values", () => {
    expect(cn("z-index:1", "z-index:[2]")).toEqual("z-index:[2]");
    expect(cn("z-index:1", "z-index:$layer")).toEqual("z-index:$layer");
    expect(cn("z-index:1", "z-index:inherit")).toEqual("z-index:inherit");
    expect(cn("z-index:1", "z-index:[calc(1_+_1)]")).toEqual("z-index:[calc(1_+_1)]");
    expect(cn("order:1", "order:[2]")).toEqual("order:[2]");
    expect(cn("order:1", "order:$value")).toEqual("order:$value");
    expect(cn("order:1", "order:unset")).toEqual("order:unset");
    expect(cn("order:1", "order:[calc(1_+_1)]")).toEqual("order:[calc(1_+_1)]");
    expect(cn("flex-grow:1", "flex-grow:[2]")).toEqual("flex-grow:[2]");
    expect(cn("flex-grow:1", "flex-grow:$value")).toEqual("flex-grow:$value");
    expect(cn("flex-grow:1", "flex-grow:initial")).toEqual("flex-grow:initial");
    expect(cn("flex-grow:1", "flex-grow:[calc(1_+_1)]")).toEqual("flex-grow:[calc(1_+_1)]");
    expect(cn("flex-shrink:1", "flex-shrink:[2]")).toEqual("flex-shrink:[2]");
    expect(cn("flex-shrink:1", "flex-shrink:$value")).toEqual("flex-shrink:$value");
    expect(cn("flex-shrink:1", "flex-shrink:revert")).toEqual("flex-shrink:revert");
    expect(cn("flex-shrink:1", "flex-shrink:[calc(1_+_1)]")).toEqual("flex-shrink:[calc(1_+_1)]");
    expect(cn("flex-basis:auto", "flex-basis:[10px]")).toEqual("flex-basis:[10px]");
    expect(cn("flex-basis:auto", "flex-basis:$value")).toEqual("flex-basis:$value");
    expect(cn("flex-basis:auto", "flex-basis:unset")).toEqual("flex-basis:unset");
    expect(cn("flex-basis:auto", "flex-basis:[calc(10px_+_1rem)]")).toEqual("flex-basis:[calc(10px_+_1rem)]");
  });

  it("does not let invalid grid numbers erase valid placement or track values", () => {
    expect(cn("grid-columns:3", "grid-columns:0")).toEqual("grid-columns:3 grid-columns:0");
    expect(cn("grid-column-start:2", "grid-column:0")).toEqual("grid-column-start:2 grid-column:0");
    expect(cn("grid-row-end:-1", "grid-row:1.5")).toEqual("grid-row-end:-1 grid-row:1.5");
    expect(cn("grid-column-start:2", "grid-column-span:0")).toEqual("grid-column-start:2 grid-column-span:0");
    expect(cn("grid-auto-columns:auto", "grid-auto-columns:-4")).toEqual("grid-auto-columns:auto grid-auto-columns:-4");
  });

  it("still merges valid grid arbitrary and variable values", () => {
    expect(cn("grid-columns:3", "grid-columns:$tracks")).toEqual("grid-columns:$tracks");
    expect(cn("grid-column-start:2", "grid-column:[1/3]")).toEqual("grid-column:[1/3]");
    expect(cn("grid-auto-columns:auto", "grid-auto-columns:[calc(1rem_-_2rem)]")).toEqual("grid-auto-columns:[calc(1rem_-_2rem)]");
  });

  it("keeps transform-function components composable while raw transform remains last-token-wins", () => {
    expect(cn("rotate-x:45", "rotate-y:45", "skew-x:6")).toBe("rotate-x:45 rotate-y:45 skew-x:6");
    expect(cn("skew:6", "skew-x:6", "skew-y:6")).toBe("skew:6 skew-x:6 skew-y:6");
    expect(cn("rotate-x:45", "transform:[scale(1.1)]")).toBe("transform:[scale(1.1)]");
    expect(cn("transform:[scale(1.1)]", "rotate-x:45")).toBe("rotate-x:45");
    expect(cn("skew:6", "transform:[scale(1.1)]")).toBe("transform:[scale(1.1)]");
  });

  it("merges complete shadow families without draft longhand footprints", () => {
    expect(cn("shadow:1x", "shadow:card")).toEqual("shadow:card");
    expect(cn("shadow:card", "shadow:1x")).toEqual("shadow:1x");
    expect(cn("inset-shadow:1x", "inset-shadow:field")).toEqual("inset-shadow:field");
    expect(cn("inset-shadow:field", "inset-shadow:1x")).toEqual("inset-shadow:1x");
  });

  it("keeps independent shadow composition layers while merging each layer family", () => {
    expect(cn("shadow:1x", "inset-shadow:1x")).toEqual("shadow:1x inset-shadow:1x");
    expect(cn("inset-shadow:1x", "shadow:1x")).toEqual("inset-shadow:1x shadow:1x");
    expect(cn("shadow:1x", "shadow-outline-width:2")).toEqual("shadow:1x shadow-outline-width:2");
    expect(cn("shadow-outline-width:2", "shadow:1x")).toEqual("shadow-outline-width:2 shadow:1x");
    expect(cn("inset-shadow:1x", "shadow-outline-width:2")).toEqual("inset-shadow:1x shadow-outline-width:2");
    expect(cn("shadow-outline-width:2", "inset-shadow:1x")).toEqual("shadow-outline-width:2 inset-shadow:1x");
    expect(cn("shadow:1x", "inset-shadow:1x", "shadow-outline-width:2", "inset-shadow-outline-width:1")).toEqual("shadow:1x inset-shadow:1x shadow-outline-width:2 inset-shadow-outline-width:1");
    expect(cn("shadow-outline-width:1", "shadow-outline-width:2")).toEqual("shadow-outline-width:2");
    expect(cn("inset-shadow-outline-width:2", "inset-shadow-outline-width:1")).toEqual("inset-shadow-outline-width:1");
  });

  it("treats CSS-wide shadow shorthands as whole-property resets", () => {
    expect(cn("shadow-outline-width:1", "shadow:inherit")).toEqual("shadow:inherit");
    expect(cn("shadow:inherit", "shadow-outline-width:1")).toEqual("shadow-outline-width:1");
    expect(cn("inset-shadow-outline-width:1", "shadow:initial")).toEqual("shadow:initial");
    expect(cn("shadow:revert", "inset-shadow-outline-width:1")).toEqual("inset-shadow-outline-width:1");
    expect(cn("shadow:1x", "inset-shadow:revert-layer")).toEqual("inset-shadow:revert-layer");
    expect(cn("inset-shadow:unset", "shadow:1x")).toEqual("shadow:1x");
    expect(cn("shadow-outline-width:1!", "shadow:inherit")).toEqual("shadow-outline-width:1!");
    expect(cn("shadow-outline-width:1", "shadow:inherit!")).toEqual("shadow:inherit!");
    expect(cn("shadow:inherit!", "inset-shadow:1x!")).toEqual("inset-shadow:1x!");
  });

  it("does not let clearly invalid component values erase valid reset or longhand tokens", () => {
    expect(cn("filter", "blur:2x")).toEqual("filter blur:2x");
    expect(cn("blur:2x", "filter")).toEqual("blur:2x filter");
    expect(cn("backdrop-filter", "backdrop-blur:2x")).toEqual("backdrop-filter backdrop-blur:2x");
    expect(cn("backdrop-blur:2x", "backdrop-filter")).toEqual("backdrop-blur:2x backdrop-filter");
    expect(cn("filter:none", "blur:-1")).toEqual("filter:none blur:-1");
    expect(cn("filter:none", "brightness:none")).toEqual("filter:none brightness:none");
    expect(cn("backdrop-filter:none", "backdrop-opacity:none")).toEqual("backdrop-filter:none backdrop-opacity:none");
    expect(cn("filter:none", "brightness:bogus")).toEqual("filter:none brightness:bogus");
    expect(cn("filter:none", "contrast:1px")).toEqual("filter:none contrast:1px");
    expect(cn("filter:none", "grayscale:auto")).toEqual("filter:none grayscale:auto");
    expect(cn("filter:none", "invert:inherit")).toEqual("filter:none invert:inherit");
    expect(cn("filter:none", "filter-opacity:initial")).toEqual("filter:none filter-opacity:initial");
    expect(cn("filter:none", "saturate:1deg")).toEqual("filter:none saturate:1deg");
    expect(cn("filter:none", "sepia:unset")).toEqual("filter:none sepia:unset");
    expect(cn("filter:none", "hue-rotate:auto")).toEqual("filter:none hue-rotate:auto");
    expect(cn("backdrop-filter:none", "backdrop-brightness:bogus")).toEqual("backdrop-filter:none backdrop-brightness:bogus");
    expect(cn("backdrop-filter:none", "backdrop-contrast:1px")).toEqual("backdrop-filter:none backdrop-contrast:1px");
    expect(cn("backdrop-filter:none", "backdrop-grayscale:auto")).toEqual("backdrop-filter:none backdrop-grayscale:auto");
    expect(cn("backdrop-filter:none", "backdrop-invert:revert")).toEqual("backdrop-filter:none backdrop-invert:revert");
    expect(cn("backdrop-filter:none", "backdrop-opacity:inherit")).toEqual("backdrop-filter:none backdrop-opacity:inherit");
    expect(cn("backdrop-filter:none", "backdrop-saturate:1deg")).toEqual("backdrop-filter:none backdrop-saturate:1deg");
    expect(cn("backdrop-filter:none", "backdrop-sepia:unset")).toEqual("backdrop-filter:none backdrop-sepia:unset");
    expect(cn("backdrop-filter:none", "backdrop-hue-rotate:50%")).toEqual("backdrop-filter:none backdrop-hue-rotate:50%");
    expect(cn("blur:1", "filter:[]")).toEqual("blur:1 filter:[]");
    expect(cn("filter:[]", "blur:1")).toEqual("filter:[] blur:1");
    expect(cn("blur:1", "blur:[]")).toEqual("blur:1 blur:[]");
    expect(cn("blur:[]", "blur:1")).toEqual("blur:[] blur:1");
    expect(cn("blur:1", "filter:[ ]")).toEqual("blur:1 filter:[ ]");
    expect(cn("filter:$", "blur:1")).toEqual("filter:$ blur:1");
    expect(cn("shadow:1x", "shadow:[]")).toEqual("shadow:1x shadow:[]");
    expect(cn("shadow:[]", "shadow:1x")).toEqual("shadow:[] shadow:1x");
    expect(cn("shadow-outline-width:2", "shadow-outline-width:[]")).toEqual("shadow-outline-width:2 shadow-outline-width:[]");
    expect(cn("shadow-outline-width:$", "shadow-outline-width:2")).toEqual("shadow-outline-width:$ shadow-outline-width:2");
    expect(cn("shadow-outline-width:2", "shadow-outline-width:bogus")).toEqual("shadow-outline-width:2 shadow-outline-width:bogus");
    expect(cn("inset-shadow-outline-width:2", "inset-shadow-outline-width:50%")).toEqual("inset-shadow-outline-width:2 inset-shadow-outline-width:50%");
    expect(cn("shadow-outline-offset:2", "shadow-outline-offset:-2")).toEqual("shadow-outline-offset:2 shadow-outline-offset:-2");
    expect(cn("shadow-color:red-800", "shadow-color:none")).toEqual("shadow-color:red-800 shadow-color:none");
    expect(cn("inset-shadow-color:red-800", "inset-shadow-color:none")).toEqual("inset-shadow-color:red-800 inset-shadow-color:none");
    expect(cn("text-shadow-color:red-800", "text-shadow-color:none")).toEqual("text-shadow-color:red-800 text-shadow-color:none");
    expect(cn("shadow-outline-color:red-800", "shadow-outline-color:none")).toEqual("shadow-outline-color:red-800 shadow-outline-color:none");
    expect(cn("inset-shadow-outline-color:red-800", "inset-shadow-outline-color:none")).toEqual("inset-shadow-outline-color:red-800 inset-shadow-outline-color:none");
    expect(cn("shadow-outline-offset-color:red-800", "shadow-outline-offset-color:none")).toEqual("shadow-outline-offset-color:red-800 shadow-outline-offset-color:none");
    expect(cn("text-shadow:1x", "text-shadow:[0_1px_-2px_red]")).toEqual("text-shadow:1x text-shadow:[0_1px_-2px_red]");
    expect(cn("blur:2x", "blur:custom-theme-key")).toEqual("blur:custom-theme-key");
    expect(cn("shadow:1x", "shadow:custom-theme-key")).toEqual("shadow:custom-theme-key");
  });

  it("preserves clearly invalid motion and compositing values beside valid values", () => {
    expect(cn("offset-path:none", "offset-path:garbage")).toEqual("offset-path:none offset-path:garbage");
    expect(cn("offset-distance:4", "offset-distance:1rpx")).toEqual("offset-distance:4 offset-distance:1rpx");
    expect(cn("offset-rotate:auto", "offset-rotate:garbage")).toEqual("offset-rotate:auto offset-rotate:garbage");
    expect(cn("offset-anchor:auto", "offset-anchor:garbage")).toEqual("offset-anchor:auto offset-anchor:garbage");
    expect(cn("offset-position:normal", "offset-position:garbage")).toEqual("offset-position:normal offset-position:garbage");
    expect(cn("opacity:50", "opacity:bogus")).toEqual("opacity:50 opacity:bogus");
    expect(cn("mix-blend-mode:multiply", "mix-blend-mode:plus-darker")).toEqual("mix-blend-mode:multiply mix-blend-mode:plus-darker");
    expect(cn("bg-blend-mode:multiply", "bg-blend-mode:plus-darker")).toEqual("bg-blend-mode:multiply bg-blend-mode:plus-darker");
    expect(cn("isolation:auto", "isolation:none")).toEqual("isolation:auto isolation:none");
    expect(cn("isolation:auto", "isolation:[var(--mode)]")).toEqual("isolation:auto isolation:[var(--mode)]");
    expect(cn("isolation:auto", "isolation:$mode")).toEqual("isolation:auto isolation:$mode");
  });

  it("preserves clearly invalid filter presentation values beside valid values", () => {
    expect(cn("color-interpolation-filters:sRGB", "color-interpolation-filters:garbage")).toEqual("color-interpolation-filters:sRGB color-interpolation-filters:garbage");
    expect(cn("flood-color:red-800", "flood-color:none")).toEqual("flood-color:red-800 flood-color:none");
    expect(cn("flood-color:red-800", "flood-color:red/nope")).toEqual("flood-color:red-800 flood-color:red/nope");
    expect(cn("flood-opacity:50", "flood-opacity:bogus")).toEqual("flood-opacity:50 flood-opacity:bogus");
    expect(cn("lighting-color:red-800", "lighting-color:none")).toEqual("lighting-color:red-800 lighting-color:none");
    expect(cn("lighting-color:red-800", "lighting-color:red/1000")).toEqual("lighting-color:red-800 lighting-color:red/1000");
  });

  it("preserves clearly invalid SVG values beside valid values", () => {
    expect(cn("fill-color:red-800", "fill-color:none")).toEqual("fill-color:red-800 fill-color:none");
    expect(cn("fill-color:red-800", "fill-color:[red,_blue]")).toEqual("fill-color:red-800 fill-color:[red,_blue]");
    expect(cn("fill-color:red-800", "fill-color:[rgb(nope)]")).toEqual("fill-color:red-800 fill-color:[rgb(nope)]");
    expect(cn("stroke-color:red-800", "stroke-color:none")).toEqual("stroke-color:red-800 stroke-color:none");
    expect(cn("stroke-width:2", "stroke-width:-1")).toEqual("stroke-width:2 stroke-width:-1");
    expect(cn("stroke-width:2", "stroke-width:hairline")).toEqual("stroke-width:2 stroke-width:hairline");
    expect(cn("stroke-width:2", "stroke-width:[calc(2)]")).toEqual("stroke-width:2 stroke-width:[calc(2)]");
    expect(cn("stroke-dasharray:4", "stroke-dasharray:-4")).toEqual("stroke-dasharray:4 stroke-dasharray:-4");
    expect(cn("stroke-dasharray:4", "stroke-dasharray:[calc(2)]")).toEqual("stroke-dasharray:4 stroke-dasharray:[calc(2)]");
    expect(cn("stroke-dashoffset:4", "stroke-dashoffset:bogus")).toEqual("stroke-dashoffset:4 stroke-dashoffset:bogus");
    expect(cn("stroke-miterlimit:4", "stroke-miterlimit:.5")).toEqual("stroke-miterlimit:4 stroke-miterlimit:.5");
    expect(cn("fill-opacity:50", "fill-opacity:bogus")).toEqual("fill-opacity:50 fill-opacity:bogus");
    expect(cn("stroke-opacity:50", "stroke-opacity:bogus")).toEqual("stroke-opacity:50 stroke-opacity:bogus");
    expect(cn("stroke-linecap:round", "stroke-linecap:auto")).toEqual("stroke-linecap:round stroke-linecap:auto");
    expect(cn("stroke-linejoin:round", "stroke-linejoin:auto")).toEqual("stroke-linejoin:round stroke-linejoin:auto");
    expect(cn("fill-rule:nonzero", "fill-rule:auto")).toEqual("fill-rule:nonzero fill-rule:auto");
    expect(cn("clip-rule:evenodd", "clip-rule:auto")).toEqual("clip-rule:evenodd clip-rule:auto");
    expect(cn("paint-order:normal", "paint-order:auto")).toEqual("paint-order:normal paint-order:auto");
    expect(cn("marker-start:none", "marker-start:arrow")).toEqual("marker-start:none marker-start:arrow");
    expect(cn("marker-mid:none", "marker-mid:dot")).toEqual("marker-mid:none marker-mid:dot");
    expect(cn("marker-end:none", "marker-end:arrow")).toEqual("marker-end:none marker-end:arrow");
  });

  it("preserves clearly invalid graphics values beside valid values", () => {
    expect(cn("aspect-ratio:square", "aspect-ratio:-1")).toEqual("aspect-ratio:square aspect-ratio:-1");
    expect(cn("object-fit:cover", "object-fit:auto")).toEqual("object-fit:cover object-fit:auto");
    expect(cn("object-position:center", "object-position:foo")).toEqual("object-position:center object-position:foo");
    expect(cn("will-change:transform", "will-change:all")).toEqual("will-change:transform will-change:all");
    expect(cn("text-rendering:auto", "text-rendering:none")).toEqual("text-rendering:auto text-rendering:none");
    expect(cn("image-rendering:auto", "image-rendering:none")).toEqual("image-rendering:auto image-rendering:none");
    expect(cn("image-orientation:none", "image-orientation:[90]")).toEqual("image-orientation:none image-orientation:[90]");
    expect(cn("image-orientation:none", "image-orientation:[calc(1px)]")).toEqual("image-orientation:none image-orientation:[calc(1px)]");
    expect(cn("image-resolution:300dpi", "image-resolution:foo")).toEqual("image-resolution:300dpi image-resolution:foo");
    expect(cn("dynamic-range-limit:standard", "dynamic-range-limit:auto")).toEqual("dynamic-range-limit:standard dynamic-range-limit:auto");
  });

  it("preserves invalid shadow colors beside valid values", () => {
    expect(cn("shadow-color:red-800", "shadow-color:none/50")).toEqual("shadow-color:red-800 shadow-color:none/50");
    expect(cn("inset-shadow-color:red-800", "inset-shadow-color:none/50")).toEqual("inset-shadow-color:red-800 inset-shadow-color:none/50");
    expect(cn("text-shadow-color:red-800", "text-shadow-color:none/50")).toEqual("text-shadow-color:red-800 text-shadow-color:none/50");
    expect(cn("shadow-outline-color:red-800", "shadow-outline-color:none/50")).toEqual("shadow-outline-color:red-800 shadow-outline-color:none/50");
    expect(cn("inset-shadow-outline-color:red-800", "inset-shadow-outline-color:none/50")).toEqual("inset-shadow-outline-color:red-800 inset-shadow-outline-color:none/50");
    expect(cn("shadow-outline-offset-color:red-800", "shadow-outline-offset-color:none/50")).toEqual("shadow-outline-offset-color:red-800 shadow-outline-offset-color:none/50");
    expect(cn("shadow-color:red-800", "shadow-color:red/nope")).toEqual("shadow-color:red-800 shadow-color:red/nope");
    expect(cn("inset-shadow-color:red-800", "inset-shadow-color:red/nope")).toEqual("inset-shadow-color:red-800 inset-shadow-color:red/nope");
    expect(cn("text-shadow-color:red-800", "text-shadow-color:red/nope")).toEqual("text-shadow-color:red-800 text-shadow-color:red/nope");
    expect(cn("shadow-outline-color:red-800", "shadow-outline-color:red/nope")).toEqual("shadow-outline-color:red-800 shadow-outline-color:red/nope");
    expect(cn("inset-shadow-outline-color:red-800", "inset-shadow-outline-color:red/nope")).toEqual("inset-shadow-outline-color:red-800 inset-shadow-outline-color:red/nope");
    expect(cn("shadow-outline-offset-color:red-800", "shadow-outline-offset-color:red/nope")).toEqual("shadow-outline-offset-color:red-800 shadow-outline-offset-color:red/nope");
  });

  it("still merges valid current-draft arbitrary values on the reviewed surfaces", () => {
    expect(cn("offset-path:none", "offset-path:[ray(45deg)]")).toEqual("offset-path:[ray(45deg)]");
    expect(cn("opacity:50", "opacity:0.5")).toEqual("opacity:0.5");
    expect(cn("stroke-width:2", "stroke-width:[calc(2px_+_10%)]")).toEqual("stroke-width:[calc(2px_+_10%)]");
    expect(cn("stroke-dasharray:4", "stroke-dasharray:[calc(2px)]")).toEqual("stroke-dasharray:[calc(2px)]");
    expect(cn("fill-color:red-800", "fill-color:[#abc]")).toEqual("fill-color:[#abc]");
    expect(cn("fill-color:red-800", "fill-color:[color-layers(red,_blue)]")).toEqual("fill-color:[color-layers(red,_blue)]");
    expect(cn("stroke-color:red-800", "stroke-color:[red,_blue]")).toEqual("stroke-color:[red,_blue]");
    expect(cn("marker-start:none", "marker-start:url(#arrow)")).toEqual("marker-start:url(#arrow)");
    expect(cn("aspect-ratio:square", "aspect-ratio:[auto_4/3]")).toEqual("aspect-ratio:[auto_4/3]");
    expect(cn("image-orientation:none", "image-orientation:[hypot(3deg,_4deg)]")).toEqual("image-orientation:[hypot(3deg,_4deg)]");
    expect(cn("stroke-dasharray:4", "stroke-dasharray:[calc(1px_-_2px)_2px]")).toEqual("stroke-dasharray:[calc(1px_-_2px)_2px]");
    expect(cn("image-resolution:from-image", "image-resolution:[from-image_300dpi]")).toEqual("image-resolution:[from-image_300dpi]");
  });

  it("keeps post-reset components when an important composer supersedes the reset", () => {
    expect(cn("filter:none!", "brightness:50", "blur:2!")).toEqual("brightness:50 blur:2!");
    expect(cn("filter:none!", "blur:2!", "brightness:50")).toEqual("blur:2! brightness:50");
    expect(cn("brightness:50", "filter:none!", "blur:2!")).toEqual("blur:2!");
    expect(cn("filter:none!", "brightness:50", "blur:2!", "filter:none!")).toEqual("filter:none!");
    expect(cn("shadow:inherit!", "inset-shadow:1x", "shadow-outline-width:1!")).toEqual("inset-shadow:1x shadow-outline-width:1!");
    expect(cn("shadow:inherit!", "shadow-outline-width:1!", "inset-shadow:1x")).toEqual("shadow-outline-width:1! inset-shadow:1x");
    expect(cn("inset-shadow:1x", "shadow:inherit!", "shadow-outline-width:1!")).toEqual("shadow-outline-width:1!");
    expect(cn("shadow:inherit!", "inset-shadow:1x", "shadow-outline-width:1!", "shadow:initial!")).toEqual("shadow:initial!");
  });

  it("keeps important reset barriers under differently ordered conditions", () => {
    expect(cn("filter:none!@>li@+p", "blur:2!@+p@>li")).toEqual("filter:none!@>li@+p blur:2!@+p@>li");
  });

  it("keeps valid negative hue rotation and drop-shadow offsets in the filter conflict group", () => {
    expect(cn("filter:none", "hue-rotate:-45")).toEqual("hue-rotate:-45");
    expect(cn("hue-rotate:-45", "hue-rotate:90")).toEqual("hue-rotate:90");
    expect(cn("filter:none", "drop-shadow:[-2px_0_red]")).toEqual("drop-shadow:[-2px_0_red]");
    expect(cn("drop-shadow:[-2px_0_red]", "drop-shadow:2x")).toEqual("drop-shadow:2x");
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
