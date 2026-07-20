import { describe, expect, it } from "bun:test";
import { w3cCssPropertyLinks } from "../_shared/w3cCssPropertyLinks.generated";
import { type W3cPropertyCoverageGroup, w3cPropertyCoverageGroups, w3cPropertyCoverageSummary } from "./w3cPropertyCoverage";

describe("W3C display coverage", () => {
  it("uses the public d: prefix", () => {
    const display = w3cPropertyCoverageGroups.find((group) => group.module === "css-display-3")?.rows.find((row) => row.property === "display");

    expect(display?.syntax).toEqual(["d:"]);
    expect(display?.note.includes("`d:`")).toEqual(true);
    expect(display?.note.includes("`display:`")).toEqual(false);
  });
});

describe("W3C cascade coverage", () => {
  it("does not present list-element reset profiles as the CSS all property", () => {
    const all = w3cPropertyCoverageGroups.find((group) => group.module === "css-cascade-5")?.rows.find((row) => row.property === "all");

    expect(all?.teacss).toEqual("unsupported");
    expect(all?.syntax).toEqual([]);
    expect(all?.relation).toEqual("not-provided");
    expect(all?.note.includes("`reset:` list-element profiles")).toEqual(true);
  });
});

describe("W3C logical-axis coverage", () => {
  const row = (property: string) => w3cPropertyCoverageGroups.flatMap((group) => group.rows).find((candidate) => candidate.property === property);

  it("uses a/c for logical inline/block shorthands instead of physical x/y pairs", () => {
    expect(row("overflow-clip-margin-inline")?.syntax).toEqual(["overflow-m-a:"]);
    expect(row("overflow-clip-margin-block")?.syntax).toEqual(["overflow-m-c:"]);
    expect(row("scroll-margin-inline")?.syntax).toEqual(["scroll-m-a:"]);
    expect(row("scroll-margin-block")?.syntax).toEqual(["scroll-m-c:"]);
    expect(row("scroll-padding-inline")?.syntax).toEqual(["scroll-p-a:"]);
    expect(row("scroll-padding-block")?.syntax).toEqual(["scroll-p-c:"]);

    expect(row("overflow-clip-margin-inline")?.note.includes("`overflow-m-a:`")).toEqual(true);
    expect(row("overflow-clip-margin-block")?.note.includes("`overflow-m-c:`")).toEqual(true);
    expect(row("scroll-margin-inline")?.note.includes("`scroll-m-a:`")).toEqual(true);
    expect(row("scroll-margin-block")?.note.includes("`scroll-m-c:`")).toEqual(true);
    expect(row("scroll-padding-inline")?.note.includes("`scroll-p-a:`")).toEqual(true);
    expect(row("scroll-padding-block")?.note.includes("`scroll-p-c:`")).toEqual(true);
  });
});

describe("W3C coverage counter invariants", () => {
  it("covers exactly the properties in the local W3C index snapshot", () => {
    const coverageProperties = w3cPropertyCoverageGroups.flatMap((group) => group.rows.map((row) => row.property)).sort();

    expect(coverageProperties).toEqual(Object.keys(w3cCssPropertyLinks).sort());
  });

  it("derives every group and top-level summary from row statuses", () => {
    const totals = { supported: 0, planned: 0, unsupported: 0, pending: 0, direct: 0, alias: 0, recipe: 0, compatibility: 0, total: 0 };

    for (const group of w3cPropertyCoverageGroups) {
      const supported = group.rows.filter((row) => row.teacss === "supported").length;
      const planned = group.rows.filter((row) => row.teacss === "planned").length;
      const unsupported = group.rows.filter((row) => row.teacss === "unsupported").length;
      const pending = group.rows.filter((row) => row.teacss === "pending").length;
      const direct = group.rows.filter((row) => row.relation === "direct").length;
      const alias = group.rows.filter((row) => row.relation === "alias").length;
      const recipe = group.rows.filter((row) => row.relation === "recipe").length;
      const compatibility = group.rows.filter((row) => row.relation === "compatibility").length;

      expect({ supported: group.supported, planned: group.planned, unsupported: group.unsupported, pending: group.pending, direct: group.direct, alias: group.alias, recipe: group.recipe, compatibility: group.compatibility, total: group.total }).toEqual({
        supported,
        planned,
        unsupported,
        pending,
        direct,
        alias,
        recipe,
        compatibility,
        total: group.rows.length,
      });

      totals.supported += supported;
      totals.planned += planned;
      totals.unsupported += unsupported;
      totals.pending += pending;
      totals.direct += direct;
      totals.alias += alias;
      totals.recipe += recipe;
      totals.compatibility += compatibility;
      totals.total += group.rows.length;
    }

    expect(w3cPropertyCoverageSummary).toEqual({ ...totals, groups: w3cPropertyCoverageGroups.length });
  });
});

describe("current visual-effects specification links", () => {
  const groups: readonly W3cPropertyCoverageGroup[] = w3cPropertyCoverageGroups;
  const row = (property: string) => groups.flatMap((group) => group.rows).find((candidate) => candidate.property === property);

  it("points the reviewed compositing, shadow, and stroke rows at their current drafts", () => {
    expect(w3cPropertyCoverageGroups.find((group) => group.module === "compositing-2")?.rows.map((candidate) => candidate.property)).toEqual(["background-blend-mode", "isolation", "mix-blend-mode"]);
    expect(row("background-blend-mode")?.url).toEqual("https://drafts.csswg.org/compositing-2/#propdef-background-blend-mode");
    expect(row("isolation")?.url).toEqual("https://drafts.csswg.org/compositing-2/#propdef-isolation");
    expect(row("mix-blend-mode")?.url).toEqual("https://drafts.csswg.org/compositing-2/#propdef-mix-blend-mode");
    expect(row("text-shadow")?.url).toEqual("https://drafts.csswg.org/css-text-decor-4/#propdef-text-shadow");
    expect(row("stroke-linejoin")?.url).toEqual("https://drafts.csswg.org/fill-stroke/#propdef-stroke-linejoin");
    expect(row("stroke-miterlimit")?.url).toEqual("https://drafts.csswg.org/fill-stroke/#propdef-stroke-miterlimit");
    expect(row("stroke-width")?.url).toEqual("https://drafts.csswg.org/fill-stroke/#propdef-stroke-width");
  });

  it("uses current editor drafts for motion paths and the Level 2 view-transition name", () => {
    expect(row("offset-anchor")?.url).toEqual("https://drafts.csswg.org/motion-1/#propdef-offset-anchor");
    expect(row("offset-anchor")?.w3cStatus).toEqual("ED");
    expect(row("offset-distance")?.url).toEqual("https://drafts.csswg.org/motion-1/#propdef-offset-distance");
    expect(row("offset-distance")?.w3cStatus).toEqual("ED");
    expect(row("offset-path")?.url).toEqual("https://drafts.csswg.org/motion-1/#propdef-offset-path");
    expect(row("offset-path")?.w3cStatus).toEqual("ED");
    expect(row("offset-position")?.url).toEqual("https://drafts.csswg.org/motion-1/#propdef-offset-position");
    expect(row("offset-position")?.w3cStatus).toEqual("ED");
    expect(row("offset-rotate")?.url).toEqual("https://drafts.csswg.org/motion-1/#propdef-offset-rotate");
    expect(row("offset-rotate")?.w3cStatus).toEqual("ED");
    expect(row("offset-rotate")?.note.includes("current Editor's Draft")).toEqual(true);

    expect(row("view-transition-name")?.url).toEqual("https://drafts.csswg.org/css-view-transitions-2/#propdef-view-transition-name");
    expect(row("view-transition-name")?.w3cStatus).toEqual("ED");
    expect(row("view-transition-name")?.note.includes("Level 2 Editor's Draft")).toEqual(true);
    expect(row("view-transition-name")?.note.includes("`auto`")).toEqual(true);
    expect(row("view-transition-name")?.note.includes("browser-gated")).toEqual(true);
  });

  it("records the current optional image-orientation contract", () => {
    expect(row("image-orientation")?.url).toEqual("https://drafts.csswg.org/css-images-3/#propdef-image-orientation");
    expect(row("image-orientation")?.w3cStatus).toEqual("ED");
    expect(row("image-orientation")?.note.includes("optional and at-risk")).toEqual(true);
    expect(row("image-orientation")?.note.includes("angle and `flip`")).toEqual(true);
    expect(row("image-orientation")?.note.includes("deprecated and optional")).toEqual(true);
    expect(row("image-orientation")?.note.includes("content images")).toEqual(true);
    expect(row("image-orientation")?.note.includes("decorative images continue to behave as `from-image`")).toEqual(true);
    expect(row("image-orientation")?.note.includes("browser-gates")).toEqual(true);
  });

  it("limits unsupported Fill and Stroke rows to the remaining image-layer and geometry surface", () => {
    expect(row("fill-break")?.note.includes("`fill-color:` and `stroke-color:` color-component longhands")).toEqual(true);
    expect(row("fill-image")?.note.includes("remaining image-layer and geometry longhands")).toEqual(true);
    expect(row("fill-origin")?.note.includes("remaining image-layer and geometry longhands")).toEqual(true);
    expect(row("fill-position")?.note.includes("remaining image-layer and geometry longhands")).toEqual(true);
    expect(row("fill-repeat")?.note.includes("remaining image-layer and geometry longhands")).toEqual(true);
    expect(row("fill-size")?.note.includes("remaining image-layer and geometry longhands")).toEqual(true);
    expect(row("stroke-align")?.note.includes("`fill-color:` and `stroke-color:` color-component longhands")).toEqual(true);
    expect(row("stroke-break")?.note.includes("remaining image-layer and geometry longhands")).toEqual(true);
    expect(row("stroke-dash-corner")?.note.includes("remaining image-layer and geometry longhands")).toEqual(true);
    expect(row("stroke-dash-justify")?.note.includes("remaining image-layer and geometry longhands")).toEqual(true);
    expect(row("stroke-image")?.note.includes("remaining image-layer and geometry longhands")).toEqual(true);
    expect(row("stroke-origin")?.note.includes("remaining image-layer and geometry longhands")).toEqual(true);
    expect(row("stroke-position")?.note.includes("remaining image-layer and geometry longhands")).toEqual(true);
    expect(row("stroke-repeat")?.note.includes("remaining image-layer and geometry longhands")).toEqual(true);
    expect(row("stroke-size")?.note.includes("remaining image-layer and geometry longhands")).toEqual(true);
  });
});

describe("W3C timeline shorthand coverage", () => {
  it("keeps timeline longhands while marking the shorthands Not provided", () => {
    const scrollAnimations = w3cPropertyCoverageGroups.find((group) => group.module === "scroll-animations-1");
    const row = (property: string) => scrollAnimations?.rows.find((candidate) => candidate.property === property);

    expect(row("scroll-timeline")?.teacss).toEqual("unsupported");
    expect(row("scroll-timeline")?.syntax).toEqual([]);
    expect(row("view-timeline")?.teacss).toEqual("unsupported");
    expect(row("view-timeline")?.syntax).toEqual([]);
    expect(row("scroll-timeline-name")?.syntax).toEqual(["scroll-timeline-name:"]);
    expect(row("scroll-timeline-axis")?.syntax).toEqual(["scroll-timeline-axis:"]);
    expect(row("view-timeline-name")?.syntax).toEqual(["view-timeline-name:"]);
    expect(row("view-timeline-axis")?.syntax).toEqual(["view-timeline-axis:"]);
    expect(row("view-timeline-inset")?.syntax).toEqual(["view-timeline-inset:"]);
    expect(row("animation-range")?.teacss).toEqual("unsupported");
    expect(row("animation-range")?.syntax).toEqual([]);
    expect(row("animation-range-start")?.syntax).toEqual(["animation-range-start:"]);
    expect(row("animation-range-end")?.syntax).toEqual(["animation-range-end:"]);
    expect(scrollAnimations?.supported).toEqual(8);
    expect(scrollAnimations?.unsupported).toEqual(3);
  });
});

describe("W3C transition shorthand coverage", () => {
  it("counts the complete bracket, variable, and global escape as direct shorthand support", () => {
    const transitions = w3cPropertyCoverageGroups.find((group) => group.module === "css-transitions-1");
    const transition = transitions?.rows.find((row) => row.property === "transition");

    expect(transition?.teacss).toEqual("supported");
    expect(transition?.relation).toEqual("direct");
    expect(transition?.syntax).toEqual(["transition:"]);
    expect(transition?.note.includes("complete CSS shorthand")).toEqual(true);
    expect(transitions?.supported).toEqual(5);
    expect(transitions?.unsupported).toEqual(0);
  });
});

describe("W3C TeaCSS support relation and maturity", () => {
  const row = (module: string, property: string) => w3cPropertyCoverageGroups.find((group) => group.module === module)?.rows.find((candidate) => candidate.property === property);

  it("distinguishes direct properties from recipes and compatibility output", () => {
    expect(row("css-masking-1", "clip")?.relation).toEqual("recipe");
    expect(row("css-overflow-4", "line-clamp")?.relation).toEqual("recipe");
    expect(row("css-overflow-4", "line-clamp")?.maturity).toEqual("browser-gated");
    expect(row("css-overflow-4", "-webkit-line-clamp")?.relation).toEqual("compatibility");
    expect(row("css-display-3", "display")?.relation).toEqual("direct");
  });

  it("marks reviewed draft-only surfaces as experimental or browser-gated", () => {
    expect(row("css-line-grid-1", "line-grid")?.maturity).toEqual("experimental");
    expect(row("css-text-4", "text-group-align")?.maturity).toEqual("experimental");
    expect(row("css-images-3", "image-orientation")?.maturity).toEqual("browser-gated");
  });
});

describe("W3C mask-border coverage", () => {
  it("marks the removed mask-border family as Not provided", () => {
    const masking = w3cPropertyCoverageGroups.find((group) => group.module === "css-masking-1");

    expect(masking?.rows.find((row) => row.property === "mask-border")?.teacss).toEqual("unsupported");
    expect(masking?.rows.find((row) => row.property === "mask-border-mode")?.teacss).toEqual("unsupported");
    expect(masking?.rows.find((row) => row.property === "mask-border-outset")?.teacss).toEqual("unsupported");
    expect(masking?.rows.find((row) => row.property === "mask-border-repeat")?.teacss).toEqual("unsupported");
    expect(masking?.rows.find((row) => row.property === "mask-border-slice")?.teacss).toEqual("unsupported");
    expect(masking?.rows.find((row) => row.property === "mask-border-source")?.teacss).toEqual("unsupported");
    expect(masking?.rows.find((row) => row.property === "mask-border-width")?.teacss).toEqual("unsupported");
    expect(masking?.supported).toEqual(12);
    expect(masking?.planned).toEqual(0);
    expect(masking?.unsupported).toEqual(8);
    expect(w3cPropertyCoverageSummary.supported).toEqual(580);
    expect(w3cPropertyCoverageSummary.planned).toEqual(6);
    expect(w3cPropertyCoverageSummary.unsupported).toEqual(138);
  });
});

describe("W3C completed planned property coverage", () => {
  const row = (module: string, property: string) => w3cPropertyCoverageGroups.find((group) => group.module === module)?.rows.find((candidate) => candidate.property === property);

  it("supports the Chromium multicol and gap-decoration additions", () => {
    expect(row("css-multicol-2", "column-height")?.teacss).toEqual("supported");
    expect(row("css-multicol-2", "column-wrap")?.teacss).toEqual("supported");

    expect(row("css-gaps-1", "column-rule-inset-cap")?.teacss).toEqual("supported");
    expect(row("css-gaps-1", "column-rule-inset-cap-end")?.teacss).toEqual("unsupported");
    expect(row("css-gaps-1", "column-rule-inset-cap-start")?.teacss).toEqual("unsupported");
    expect(row("css-gaps-1", "column-rule-inset-end")?.teacss).toEqual("supported");
    expect(row("css-gaps-1", "column-rule-inset-junction")?.teacss).toEqual("supported");
    expect(row("css-gaps-1", "column-rule-inset-junction-end")?.teacss).toEqual("unsupported");
    expect(row("css-gaps-1", "column-rule-inset-junction-start")?.teacss).toEqual("unsupported");
    expect(row("css-gaps-1", "column-rule-inset-start")?.teacss).toEqual("supported");
    expect(row("css-gaps-1", "row-rule-inset-cap")?.teacss).toEqual("supported");
    expect(row("css-gaps-1", "row-rule-inset-cap-end")?.teacss).toEqual("unsupported");
    expect(row("css-gaps-1", "row-rule-inset-cap-start")?.teacss).toEqual("unsupported");
    expect(row("css-gaps-1", "row-rule-inset-end")?.teacss).toEqual("supported");
    expect(row("css-gaps-1", "row-rule-inset-junction")?.teacss).toEqual("supported");
    expect(row("css-gaps-1", "row-rule-inset-junction-end")?.teacss).toEqual("unsupported");
    expect(row("css-gaps-1", "row-rule-inset-junction-start")?.teacss).toEqual("unsupported");
    expect(row("css-gaps-1", "row-rule-inset-start")?.teacss).toEqual("supported");
    expect(row("css-gaps-1", "rule-inset-cap")?.teacss).toEqual("supported");
    expect(row("css-gaps-1", "rule-inset-end")?.teacss).toEqual("supported");
    expect(row("css-gaps-1", "rule-inset-junction")?.teacss).toEqual("supported");
    expect(row("css-gaps-1", "rule-inset-start")?.teacss).toEqual("supported");
  });

  it("records the public TeaCSS syntax and implementation notes", () => {
    expect(row("css-multicol-2", "column-height")?.syntax).toEqual(["column-height:"]);
    expect(row("css-multicol-2", "column-height")?.note.startsWith("Supported")).toEqual(true);
    expect(row("css-gaps-1", "rule-inset-start")?.syntax).toEqual(["rule-inset-start:"]);
    expect(row("css-gaps-1", "rule-inset-start")?.note.startsWith("Supported")).toEqual(true);
    expect(row("css-gaps-1", "rule-inset-junction")?.syntax).toEqual(["rule-inset-junction:"]);
    expect(row("css-gaps-1", "row-rule-inset-junction-end")?.syntax).toEqual([]);
  });

  it("records decoration aliases and the full text-emphasis utility family", () => {
    expect(row("css-text-decor-3", "text-underline-position")?.syntax).toEqual(["underline-position:"]);
    expect(row("css-text-decor-3", "text-emphasis")?.syntax).toEqual(["text-emphasis:"]);
    expect(row("css-text-decor-3", "text-emphasis-color")?.syntax).toEqual(["text-emphasis-color:"]);
    expect(row("css-text-decor-3", "text-emphasis-position")?.syntax).toEqual(["text-emphasis-position:"]);
    expect(row("css-text-decor-3", "text-emphasis-style")?.syntax).toEqual(["text-emphasis-style:"]);
    expect(row("css-text-decor-4", "text-decoration-skip-box")?.syntax).toEqual(["decoration-skip-box:"]);
    expect(row("css-text-decor-4", "text-decoration-skip-ink")?.syntax).toEqual(["decoration-skip-ink:"]);
    expect(row("css-text-decor-4", "text-decoration-skip-inset")?.teacss).toEqual("unsupported");
    expect(row("css-text-decor-4", "text-decoration-skip-inset")?.syntax).toEqual([]);
    expect(row("css-text-decor-4", "text-decoration-skip-self")?.syntax).toEqual(["decoration-skip-self:"]);
    expect(row("css-text-decor-4", "text-decoration-skip-spaces")?.syntax).toEqual(["decoration-skip-spaces:"]);
    expect(row("css-text-decor-4", "text-emphasis-skip")?.syntax).toEqual(["text-emphasis-skip:"]);
  });

  it("records the block-step default and complete shorthand prefix", () => {
    expect(row("css-rhythm-1", "block-step")?.syntax).toEqual(["block-step", "block-step:"]);
    expect(row("css-rhythm-1", "block-step")?.note.includes("bare `block-step` primitive")).toEqual(true);
  });

  it("records the concise spatial navigation utility prefixes", () => {
    expect(row("css-nav-1", "spatial-navigation-contain")?.syntax).toEqual(["spatial-nav-contain:"]);
    expect(row("css-nav-1", "spatial-navigation-action")?.syntax).toEqual(["spatial-nav-action:"]);
    expect(row("css-nav-1", "spatial-navigation-function")?.syntax).toEqual(["spatial-nav-function:"]);
  });

  it("records the current CSS UI 4 caret and window-drag contracts", () => {
    expect(row("css-ui-4", "caret")?.note.includes("`caret-color:`")).toEqual(true);
    expect(row("css-ui-4", "window-drag")?.w3cStatus).toEqual("ED");
    expect(row("css-ui-4", "window-drag")?.url).toEqual("https://drafts.csswg.org/css-ui-4/#propdef-window-drag");
  });

  it("records speech boundary shorthands as not provided", () => {
    expect(row("css-speech-1", "pause")?.teacss).toEqual("unsupported");
    expect(row("css-speech-1", "pause")?.syntax).toEqual([]);
    expect(row("css-speech-1", "rest")?.teacss).toEqual("unsupported");
    expect(row("css-speech-1", "rest")?.syntax).toEqual([]);
    expect(row("css-speech-1", "cue")?.teacss).toEqual("unsupported");
    expect(row("css-speech-1", "cue")?.syntax).toEqual([]);
    expect(row("css-speech-1", "pause-before")?.syntax).toEqual(["pause-before:"]);
    expect(row("css-speech-1", "pause-after")?.syntax).toEqual(["pause-after:"]);
    expect(row("css-speech-1", "rest-before")?.syntax).toEqual(["rest-before:"]);
    expect(row("css-speech-1", "rest-after")?.syntax).toEqual(["rest-after:"]);
    expect(row("css-speech-1", "cue-before")?.syntax).toEqual(["cue-before:"]);
    expect(row("css-speech-1", "cue-after")?.syntax).toEqual(["cue-after:"]);
  });
});

describe("W3C flexbox coverage", () => {
  it("records normalized and complete flex shorthand forms", () => {
    const flex = w3cPropertyCoverageGroups.find((group) => group.module === "css-flexbox-1")?.rows.find((candidate) => candidate.property === "flex");

    expect(flex?.teacss).toEqual("supported");
    expect(flex?.note.includes("normalized numeric shorthand")).toEqual(true);
    expect(flex?.note.includes("complete CSS bracket, variable, and global forms")).toEqual(true);
  });

  it("routes the omitted flex-flow shorthand to its two longhands", () => {
    const flexbox = w3cPropertyCoverageGroups.find((group) => group.module === "css-flexbox-1");
    const flexFlow = flexbox?.rows.find((row) => row.property === "flex-flow");

    expect(flexFlow?.teacss).toEqual("unsupported");
    expect(flexFlow?.note.includes("`flex-direction:` and `flex-wrap:`")).toEqual(true);
    expect(flexFlow?.note.includes("Use `flex:`")).toEqual(false);
  });
});

describe("W3C box-shadow family coverage", () => {
  it("keeps the shorthand and all draft longhands in Planned without public TeaCSS syntax", () => {
    const borders = w3cPropertyCoverageGroups.find((group) => group.module === "css-borders-4");
    const row = (property: string) => borders?.rows.find((candidate) => candidate.property === property);

    expect(row("box-shadow")?.teacss).toEqual("planned");
    expect(row("box-shadow")?.syntax).toEqual([]);
    expect(row("box-shadow-offset")?.teacss).toEqual("planned");
    expect(row("box-shadow-offset")?.syntax).toEqual([]);
    expect(row("box-shadow-blur")?.teacss).toEqual("planned");
    expect(row("box-shadow-blur")?.syntax).toEqual([]);
    expect(row("box-shadow-spread")?.teacss).toEqual("planned");
    expect(row("box-shadow-spread")?.syntax).toEqual([]);
    expect(row("box-shadow-position")?.teacss).toEqual("planned");
    expect(row("box-shadow-position")?.syntax).toEqual([]);
    expect(row("box-shadow-color")?.teacss).toEqual("planned");
    expect(row("box-shadow-color")?.syntax).toEqual([]);
    expect(borders?.planned).toEqual(6);
  });
});

describe("W3C coverage statistics", () => {
  it("records the font-synthesis shorthand as not provided", () => {
    const fonts = w3cPropertyCoverageGroups.find((group) => group.module === "css-fonts-4");
    const fontSynthesis = fonts?.rows.find((row) => row.property === "font-synthesis");

    expect(fontSynthesis?.teacss).toEqual("unsupported");
    expect(fontSynthesis?.syntax).toEqual([]);
    expect(fonts?.supported).toEqual(21);
    expect(fonts?.planned).toEqual(0);
    expect(fonts?.unsupported).toEqual(5);
  });

  it("keeps touched group counters and the summary exact", () => {
    const anchors = w3cPropertyCoverageGroups.find((group) => group.module === "css-anchor-position-1");
    const gaps = w3cPropertyCoverageGroups.find((group) => group.module === "css-gaps-1");
    const multicol = w3cPropertyCoverageGroups.find((group) => group.module === "css-multicol-2");
    const speech = w3cPropertyCoverageGroups.find((group) => group.module === "css-speech-1");

    expect(anchors?.supported).toEqual(8);
    expect(anchors?.unsupported).toEqual(2);
    expect(gaps?.supported).toEqual(37);
    expect(gaps?.planned).toEqual(0);
    expect(gaps?.unsupported).toEqual(8);
    expect(multicol?.supported).toEqual(7);
    expect(multicol?.planned).toEqual(0);
    expect(multicol?.unsupported).toEqual(0);
    expect(speech?.supported).toEqual(15);
    expect(speech?.unsupported).toEqual(4);
    expect(w3cPropertyCoverageSummary).toEqual({
      alias: 0,
      compatibility: 1,
      direct: 577,
      groups: 85,
      pending: 1,
      planned: 6,
      recipe: 2,
      supported: 580,
      total: 725,
      unsupported: 138,
    });
    expect(w3cPropertyCoverageGroups.reduce((sum, group) => sum + group.supported, 0)).toEqual(w3cPropertyCoverageSummary.supported);
    expect(w3cPropertyCoverageGroups.reduce((sum, group) => sum + group.planned, 0)).toEqual(w3cPropertyCoverageSummary.planned);
    expect(w3cPropertyCoverageGroups.reduce((sum, group) => sum + group.unsupported, 0)).toEqual(w3cPropertyCoverageSummary.unsupported);
    expect(w3cPropertyCoverageGroups.reduce((sum, group) => sum + group.total, 0)).toEqual(w3cPropertyCoverageSummary.total);
  });
});

describe("W3C properties without current Chromium support", () => {
  it("keeps retained draft visual properties honest about capability-dependent effects", () => {
    const row = (module: string, property: string) => w3cPropertyCoverageGroups.find((group) => group.module === module)?.rows.find((candidate) => candidate.property === property);

    expect(row("css-color-hdr-1", "dynamic-range-limit")?.note.includes("requires an HDR display and HDR-capable rendering path")).toEqual(true);
    expect(row("css-images-4", "image-resolution")?.note.includes("checks `CSS.supports`")).toEqual(true);
    expect(row("css-images-4", "image-resolution")?.note.includes("browser-gated")).toEqual(true);
  });

  it("marks removed TeaCSS rules as Not provided", () => {
    const row = (module: string, property: string) => w3cPropertyCoverageGroups.find((group) => group.module === module)?.rows.find((candidate) => candidate.property === property);

    expect(row("css-box-4", "margin-trim")?.teacss).toEqual("unsupported");
    expect(row("css-fonts-4", "font-synthesis-position")?.teacss).toEqual("unsupported");
    expect(row("css-fonts-4", "font-width")?.teacss).toEqual("unsupported");
    expect(row("css-grid-3", "flow-tolerance")?.teacss).toEqual("unsupported");
    expect(row("css-ui-4", "interest-delay")?.teacss).toEqual("unsupported");
    expect(row("css-overflow-4", "block-ellipsis")?.teacss).toEqual("unsupported");
    expect(row("css-overflow-4", "continue")?.teacss).toEqual("unsupported");
    expect(row("css-overflow-4", "max-lines")?.teacss).toEqual("unsupported");
    expect(row("css-speech-1", "speak-as")?.teacss).toEqual("unsupported");
    expect(row("css-text-4", "hanging-punctuation")?.teacss).toEqual("unsupported");
    expect(row("css-text-decor-4", "text-decoration-inset")?.teacss).toEqual("unsupported");
    expect(row("css-text-decor-4", "text-decoration-skip")?.teacss).toEqual("unsupported");

    expect(row("css-box-4", "margin-trim")?.syntax).toEqual([]);
    expect(row("css-fonts-4", "font-synthesis-position")?.syntax).toEqual([]);
    expect(row("css-fonts-4", "font-width")?.syntax).toEqual([]);
    expect(row("css-grid-3", "flow-tolerance")?.syntax).toEqual([]);
    expect(row("css-ui-4", "interest-delay")?.syntax).toEqual([]);
    expect(row("css-ui-4", "interest-delay")?.note.includes("`interest-delay-start:` and `interest-delay-end:`")).toEqual(true);
    expect(row("css-overflow-4", "block-ellipsis")?.syntax).toEqual([]);
    expect(row("css-overflow-4", "continue")?.syntax).toEqual([]);
    expect(row("css-overflow-4", "max-lines")?.syntax).toEqual([]);
    expect(row("css-speech-1", "speak-as")?.syntax).toEqual([]);
    expect(row("css-text-4", "hanging-punctuation")?.syntax).toEqual([]);
    expect(row("css-text-decor-4", "text-decoration-inset")?.syntax).toEqual([]);
    expect(row("css-text-decor-4", "text-decoration-skip")?.syntax).toEqual([]);
  });
});
