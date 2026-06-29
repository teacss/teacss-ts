import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { conflicts } from "./conflicts";
import { presetStandard } from "./index";
import { cn } from "./merge";

// The conflict table is a contract the rules conform to. These tests lock the
// table shape, the pre-bound `cn`, representative merge behavior for every
// overlap family, and a probe for every declared keyword/overlap prefix.

const directions = "(?:x|y|t|r|b|l|s|e|bs|be)?";

function overlapProbe(prefix: string): string {
  if (/^(p|m)(?:x|y|t|r|b|l|s|e|bs|be)?$/.test(prefix)) return `${prefix}:1`;
  if (new RegExp(`^scroll-[mp]${directions}$`).test(prefix)) return `${prefix}:1`;
  if (/^(?:min-|max-)?(?:square|w|h|inline-size|block-size)$/.test(prefix)) return `${prefix}:1`;
  if (/^(?:inset|inset-x|inset-y|top|right|bottom|left|start|end)$/.test(prefix)) return `${prefix}:1`;
  if (/^(?:gap|gap-x|gap-y)$/.test(prefix)) return `${prefix}:1`;
  if (/^(?:place|align|justify)-(?:content|items|self)$/.test(prefix)) return `${prefix}:center`;

  const exact: Record<string, string> = {
    display: "display:block",
    "box-sizing": "box-sizing:border",
    position: "position:relative",
    vis: "vis:hidden",
    "flex-direction": "flex-direction:row",
    "flex-wrap": "flex-wrap:wrap",
    "border-collapse": "border-collapse:collapse",
    overflow: "overflow:hidden",
    "overflow-x": "overflow-x:hidden",
    "overflow-y": "overflow-y:hidden",
    "overscroll-behavior": "overscroll-behavior:contain",
    "overscroll-behavior-x": "overscroll-behavior-x:contain",
    "overscroll-behavior-y": "overscroll-behavior-y:contain",
    "line-clamp": "line-clamp:2",
    "text-overflow": "text-overflow:ellipsis",
    "text-wrap": "text-wrap:wrap",
    "text-wrap-mode": "text-wrap-mode:wrap",
    "text-wrap-style": "text-wrap-style:balance",
    "white-space": "white-space:nowrap",
    "white-space-collapse": "white-space-collapse:collapse",
    "font-variant": "font-variant:small-caps",
    "font-variant-caps": "font-variant-caps:small-caps",
    "font-variant-ligatures": "font-variant-ligatures:none",
    "font-variant-numeric": "font-variant-numeric:tabular-nums",
    "font-variant-east-asian": "font-variant-east-asian:jis78",
    "font-variant-alternates": "font-variant-alternates:normal",
    "font-variant-position": "font-variant-position:sub",
    "text-stroke": "text-stroke:1",
    "text-stroke-width": "text-stroke-width:1",
    "text-stroke-color": "text-stroke-color:red-800",
    emphasis: "emphasis:none",
    "emphasis-style": "emphasis-style:dot",
    "emphasis-color": "emphasis-color:red-800",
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
    "border-spacing": "border-spacing:1",
    "border-spacing-x": "border-spacing-x:1",
    "border-spacing-y": "border-spacing-y:1",
    "divide-x-width": "divide-x-width:1",
    "divide-y-width": "divide-y-width:1",
    filter: "filter:none",
    "backdrop-filter": "backdrop-filter:none",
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
    "scroll-timeline": "scroll-timeline:main",
    "scroll-timeline-name": "scroll-timeline-name:none",
    "scroll-timeline-axis": "scroll-timeline-axis:block",
    "view-timeline": "view-timeline:main",
    "view-timeline-name": "view-timeline-name:none",
    "view-timeline-axis": "view-timeline-axis:block",
    "contain-intrinsic-size": "contain-intrinsic-size:1",
    "contain-intrinsic-width": "contain-intrinsic-width:1",
    "contain-intrinsic-height": "contain-intrinsic-height:1",
    "contain-intrinsic-inline-size": "contain-intrinsic-inline-size:1",
    "contain-intrinsic-block-size": "contain-intrinsic-block-size:1",
  };
  if (exact[prefix]) return exact[prefix];

  if (/^rounded(?:-|$)/.test(prefix)) return `${prefix}:1x`;
  if (/^border(?:-(?:x|y|t|r|b|l|s|e|bs|be))?$/.test(prefix)) return `${prefix}:[1px_solid_red]`;
  if (/^border(?:-(?:x|y|t|r|b|l|s|e|bs|be))?-width$/.test(prefix)) return `${prefix}:1`;
  if (/^border(?:-(?:x|y|t|r|b|l|s|e|bs|be))?-style$/.test(prefix)) return `${prefix}:solid`;
  if (/^border(?:-(?:x|y|t|r|b|l|s|e|bs|be))?-color$/.test(prefix)) return `${prefix}:red-800`;
  if (/^(?:filter-)?blur$|^backdrop-blur$/.test(prefix)) return `${prefix}:1`;
  if (/^(?:filter-)?(?:brightness|contrast|saturate)$|^backdrop-(?:brightness|contrast|saturate)$/.test(prefix)) return `${prefix}:50`;
  if (/^(?:filter-)?hue-rotate$|^backdrop-hue-rotate$/.test(prefix)) return `${prefix}:90`;
  if (/^(?:filter-)?(?:grayscale|invert|sepia)$|^backdrop-(?:grayscale|invert|sepia|opacity)$/.test(prefix)) return `${prefix}:50`;
  if (/^(?:filter-)?drop-shadow$/.test(prefix)) return `${prefix}:2x`;

  throw new Error(`Missing overlap probe for ${prefix}`);
}

const mergeCases: [name: string, broad: string, narrow: string][] = [
  ["padding", "p:4", "px:8"],
  ["margin", "m:4", "mt:8"],
  ["scroll margin", "scroll-m:4", "scroll-mx:8"],
  ["scroll padding", "scroll-p:4", "scroll-pt:8"],
  ["size", "square:4", "w:8"],
  ["min size", "min-square:4", "min-h:8"],
  ["max size", "max-square:4", "max-w:8"],
  ["position edges", "inset:4", "start:8"],
  ["gap", "gap:4", "gap-x:8"],
  ["alignment", "place-content:center", "align-content:start"],
  ["overflow", "overflow:hidden", "overflow-x:scroll"],
  ["overscroll", "overscroll-behavior:contain", "overscroll-behavior-x:none"],
  ["line clamp", "line-clamp:2", "overflow:visible"],
  ["text truncate", "text-truncate", "text-overflow:clip"],
  ["text wrap", "text-wrap:balance", "text-wrap-mode:nowrap"],
  ["white space", "white-space:nowrap", "white-space-collapse:preserve"],
  ["font variant", "font-variant:small-caps", "font-variant-caps:normal"],
  ["text stroke", "text-stroke:1", "text-stroke-color:red-800"],
  ["emphasis", "emphasis:none", "emphasis-color:red-800"],
  ["border width keyword", "border", "border-t-width:2"],
  ["border shorthand", "border:[1px_solid_red]", "border-t-color:blue-800"],
  ["border radius", "rounded:2x", "rounded-t:4x"],
  ["outline shorthand", "outline:[1px_solid_red]", "outline-color:red-800"],
  ["border image", "border-image:[url(border.png)_30]", "border-image-source:none"],
  ["border spacing", "border-spacing:4", "border-spacing-x:8"],
  ["translate", "translate:4", "translate-x:8"],
  ["scale", "scale:50", "scale-y:75"],
  ["skew", "skew:6", "skew-x:12"],
  ["transition", "transition", "transition-duration:300"],
  ["animation", "animation:none", "animation-duration:300"],
  ["animation range", "animation-range:normal", "animation-range-start:[entry_10%]"],
  ["scroll timeline", "scroll-timeline:main", "scroll-timeline-axis:inline"],
  ["view timeline", "view-timeline:main", "view-timeline-axis:inline"],
  ["contain intrinsic", "contain-intrinsic-size:4", "contain-intrinsic-width:8"],
];

const exactCases: [name: string, first: string, second: string][] = [
  ["outline default width", "outline", "outline-width:2"],
  ["divide default width", "divide-x", "divide-x-width:2"],
  ["filter alias", "grayscale", "filter-grayscale:50"],
  ["ring default width", "ring", "ring-width:2"],
  ["inset ring default width", "inset-ring", "inset-ring-width:2"],
];

describe("standard conflict table", () => {
  it("declares keyword + overlap footprints from the standard vocabulary", () => {
    expect(conflicts.keywords.flex).toBe("display");
    expect(conflicts.keywords.ruby).toBe("display");
    expect(conflicts.keywords.none).toBeUndefined();
    expect(conflicts.keywords["text-truncate"]).toContain("text-overflow");
    expect(conflicts.overlaps.p).toContain("padding-left");
    expect(conflicts.overlaps.px).toEqual(["padding-left", "padding-right"]);
    expect(conflicts.overlaps.transition).toEqual(["transition-property", "transition-timing-function", "transition-duration"]);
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
    expect(cn("p:4", "px:8")).toBe("p:4 px:8");
    expect(cn("flex", "hidden")).toBe("hidden");
    expect(cn("display:block", "hidden")).toBe("hidden");
    expect(cn("border-box", "box-sizing:content")).toBe("box-sizing:content");
    expect(cn("{p:4;m:2}@hover", "p:8@hover")).toBe("m:2@hover p:8@hover");
  });

  for (const [name, broad, narrow] of mergeCases) {
    it(`${name}: precise broad/narrow overlap`, () => {
      expect(cn(broad, narrow)).toBe(`${broad} ${narrow}`);
      expect(cn(narrow, broad)).toBe(broad);
    });
  }

  for (const [name, first, second] of exactCases) {
    it(`${name}: exact footprint aliases use later-wins`, () => {
      expect(cn(first, second)).toBe(second);
      expect(cn(second, first)).toBe(first);
    });
  }

  it("does not delete declarations that width-only helpers intentionally inherit", () => {
    expect(cn("border-style:dashed", "border")).toBe("border-style:dashed border");
    expect(cn("border-t-color:red-800", "border")).toBe("border-t-color:red-800 border");
    expect(cn("outline-color:red-800", "outline")).toBe("outline-color:red-800 outline");
  });

  it("does not merge screen-reader helpers against ordinary utilities", () => {
    expect(cn("sr:only", "w:4")).toBe("sr:only w:4");
    expect(cn("w:4", "sr:only")).toBe("w:4 sr:only");
  });
});

describe("generator.merge (bound to resolved conflicts)", () => {
  it("merges using the preset's conflicts", async () => {
    const tea = await createGenerator({ presets: [presetStandard()] });
    expect(tea.merge("p:4", "px:8")).toBe("p:4 px:8");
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
