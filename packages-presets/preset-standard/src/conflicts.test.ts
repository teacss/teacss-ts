import { describe, expect, it } from "bun:test";
import { createMerger } from "@teacss/classes";
import { conflicts } from "./conflicts";
import { cn, createStandardMerger, standardMergePlugin } from "./merge";

const S = "@teacss/preset-standard:";

describe("standard conflict metadata", () => {
  it("keeps representative CSS declaration footprints", () => {
    expect(conflicts.overlaps.p).toEqual(["padding-top", "padding-right", "padding-bottom", "padding-left", "padding-inline-start", "padding-inline-end", "padding-block-start", "padding-block-end"]);
    expect(conflicts.overlaps.position).toEqual(["position", "position-anchor"]);
    expect(Object.hasOwn(conflicts.overlaps, "pos")).toEqual(false);
    expect(conflicts.overlaps["p-x"]).toEqual(["padding-left", "padding-right"]);
    expect(conflicts.overlaps.gap).toEqual(["column-gap", "row-gap"]);
    expect(conflicts.overlaps["border-image"]).toEqual(["border-image-source", "border-image-slice", "border-image-width", "border-image-outset", "border-image-repeat"]);
    expect(conflicts.overlaps["corner-shape"]).toEqual(["corner-top-left-shape", "corner-top-right-shape", "corner-bottom-right-shape", "corner-bottom-left-shape", "corner-start-start-shape", "corner-start-end-shape", "corner-end-start-shape", "corner-end-end-shape"]);
    expect(conflicts.overlaps.corner).toEqual([
      "border-top-left-radius",
      "border-top-right-radius",
      "border-bottom-right-radius",
      "border-bottom-left-radius",
      "border-start-start-radius",
      "border-start-end-radius",
      "border-end-start-radius",
      "border-end-end-radius",
      "corner-top-left-shape",
      "corner-top-right-shape",
      "corner-bottom-right-shape",
      "corner-bottom-left-shape",
      "corner-start-start-shape",
      "corner-start-end-shape",
      "corner-end-start-shape",
      "corner-end-end-shape",
    ]);
    expect(conflicts.overlaps.transition).toEqual(["transition-property", "transition-timing-function", "transition-duration"]);
    expect(conflicts.overlaps["text-overflow"]).toEqual(["text-overflow"]);
    expect(conflicts.overlaps.reset).toEqual([`${S}reset`]);
    expect(conflicts.overlaps["scrollbar-color"]).toEqual([S + "scrollbar-color:thumb", S + "scrollbar-color:track"]);
    expect(conflicts.overlaps["scrollbar-thumb"]).toEqual([S + "scrollbar-color:thumb"]);
    expect(conflicts.overlaps["scrollbar-track"]).toEqual([S + "scrollbar-color:track"]);
    expect(conflicts.overlaps["fill-color"]).toEqual(["fill"]);
    expect(conflicts.overlaps["stroke-color"]).toEqual(["stroke"]);
    expect(Object.hasOwn(conflicts.overlaps, "all")).toEqual(false);
  });

  it("namespaces every standard-only composer footprint", () => {
    expect(conflicts.overlaps.filter).toEqual([`${S}filter:blur`, `${S}filter:brightness`, `${S}filter:contrast`, `${S}filter:grayscale`, `${S}filter:hue-rotate`, `${S}filter:invert`, `${S}filter:opacity`, `${S}filter:saturate`, `${S}filter:sepia`, `${S}filter:drop-shadow`]);
    expect(conflicts.overlaps["backdrop-filter"]).toEqual([
      `${S}backdrop-filter:blur`,
      `${S}backdrop-filter:brightness`,
      `${S}backdrop-filter:contrast`,
      `${S}backdrop-filter:grayscale`,
      `${S}backdrop-filter:hue-rotate`,
      `${S}backdrop-filter:invert`,
      `${S}backdrop-filter:opacity`,
      `${S}backdrop-filter:saturate`,
      `${S}backdrop-filter:sepia`,
    ]);
    expect(conflicts.overlaps.shadow).toEqual([`${S}shadow:value`]);
    expect(conflicts.overlaps["inset-shadow"]).toEqual([`${S}shadow:value`]);
    expect(conflicts.overlaps["shadow-outline-width"]).toEqual([`${S}shadow:value`, `${S}shadow:outline-width`]);
    expect(conflicts.overlaps["inset-shadow-outline-width"]).toEqual([`${S}shadow:value`, `${S}shadow:inset-outline-width`]);
    expect(conflicts.overlaps.translate).toEqual([`${S}translate:x`]);
    expect(conflicts.overlaps.scale).toEqual([`${S}scale:x`, `${S}scale:y`]);
    expect(conflicts.overlaps.transform).toEqual(["transform", `${S}transform:rotate-x`, `${S}transform:rotate-y`, `${S}transform:rotate-z`, `${S}transform:skew`, `${S}transform:skew-x`, `${S}transform:skew-y`]);
    expect(Object.hasOwn(conflicts.keywords, "grayscale")).toEqual(false);
    expect(Object.hasOwn(conflicts.keywords, "invert")).toEqual(false);
    expect(Object.hasOwn(conflicts.keywords, "sepia")).toEqual(false);
    expect(conflicts.keywords["backdrop-grayscale"]).toEqual(`${S}backdrop-filter:grayscale`);
  });
});

describe("standard merge plugin", () => {
  it("is self-contained and has no token transform", () => {
    expect(standardMergePlugin.name).toEqual("@teacss/preset-standard/merge");
    expect(standardMergePlugin.conflicts).toEqual(conflicts);
    expect(typeof standardMergePlugin.group).toEqual("function");
    expect(typeof standardMergePlugin.resolve).toEqual("function");
    expect(typeof standardMergePlugin.finalize).toEqual("function");
    expect(standardMergePlugin.tokens).toEqual(undefined);
  });

  it("matches explicit generic composition", () => {
    const explicit = createMerger({ plugins: [standardMergePlugin], cache: false });

    expect(cn("p:4", "p:invalid")).toEqual(explicit("p:4", "p:invalid"));
    expect(cn("filter:invalid!", "brightness:50", "blur:2!")).toEqual(explicit("filter:invalid!", "brightness:50", "blur:2!"));
    expect(cn`p:4 ${"p:invalid"}`).toEqual(explicit`p:4 ${"p:invalid"}`);
  });

  it("composes additional plugins after the standard plugin", () => {
    const merge = createStandardMerger({
      plugins: [{ name: "keep-custom", group: (token) => (token.prefix === "keep" ? `keep:${token.raw}` : null) }],
    });

    expect(merge("p:4", "p:8", "keep:first", "keep:second")).toEqual("p:8 keep:first keep:second");
  });

  it("keeps standard dynamic groups ahead of additional plugins", () => {
    const merge = createStandardMerger({
      plugins: [
        {
          name: "shared-axis",
          group: (token) => (token.prefix === "translate-x" || token.prefix === "custom" ? "shared-axis" : null),
        },
      ],
    });

    expect(merge("translate-x:1", "custom:1")).toEqual("translate-x:1 custom:1");
  });

  it("leaves unowned gradient stop pairs to additional resolvers", () => {
    let calls = 0;
    const merge = createStandardMerger({
      plugins: [
        {
          name: "keep-gradient-pair",
          resolve: (earlier, later) => {
            if (!earlier.prefix.includes("g-") || !later.prefix.includes("g-")) return null;
            calls++;
            return "none";
          },
        },
      ],
    });

    expect(merge("g-1-color:red", "g-1-color:blue")).toEqual("g-1-color:red g-1-color:blue");
    expect(calls).toEqual(1);
    calls = 0;
    expect(merge("g-1:red", "g-1-color:blue")).toEqual("g-1-color:blue");
    expect(calls).toEqual(0);
    expect(merge("mask-g-linear-1-angle:45", "mask-g-linear-1-angle:90")).toEqual("mask-g-linear-1-angle:45 mask-g-linear-1-angle:90");
    expect(calls).toEqual(1);
    calls = 0;
    expect(merge("mask-g-conic-1-position:20", "mask-g-conic-1-position:80")).toEqual("mask-g-conic-1-position:20 mask-g-conic-1-position:80");
    expect(calls).toEqual(1);
  });
});

describe("shape-driven standard merge", () => {
  it("merges invalid and empty declaration values by parsed shape", () => {
    expect(cn("p:4", "p:invalid")).toEqual("p:invalid");
    expect(cn("p:invalid", "p:4")).toEqual("p:4");
    expect(cn("p:4", "p:")).toEqual("p:");
    expect(cn("p-x:4", "p:invalid")).toEqual("p:invalid");
    expect(cn("p:4", "p-x:invalid")).toEqual("p:4 p-x:invalid");
    expect(cn("p:4!", "p:invalid")).toEqual("p:4!");
    expect(cn("p:4@hover", "p:invalid")).toEqual("p:4@hover p:invalid");
    expect(cn("p:4@hover", "p:invalid@hover")).toEqual("p:invalid@hover");
  });

  it("keeps declaration and keyword namespaces separate", () => {
    expect(cn("transition", "transition:foo")).toEqual("transition transition:foo");
    expect(cn("translate", "translate:foo")).toEqual("translate translate:foo");
    expect(cn("filter", "filter:foo")).toEqual("filter filter:foo");
    expect(cn("filter:none", "blur")).toEqual("filter:none blur");
    expect(cn("transform:none", "rotate-x")).toEqual("transform:none rotate-x");
    expect(cn("space-x-reverse", "space-x-reverse:foo")).toEqual("space-x-reverse space-x-reverse:foo");
    expect(cn("mask-g-linear", "mask-g-linear:foo")).toEqual("mask-g-linear mask-g-linear:foo");
    expect(cn("bg-image", "bg-image:none")).toEqual("bg-image bg-image:none");
  });

  it("uses child-spacing reverse and value footprints for every value", () => {
    expect(cn("space-x:1", "space-x:2")).toEqual("space-x:2");
    expect(cn("space-x:1", "space-x:auto")).toEqual("space-x:auto");
    expect(cn("space-x:1", "space-x:")).toEqual("space-x:");
    expect(cn("space-x:1", "space-x-reverse")).toEqual("space-x:1 space-x-reverse");
    expect(cn("space-x-reverse", "space-x-reverse")).toEqual("space-x-reverse");
    expect(cn("space-x:1", "space-x:reverse")).toEqual("space-x:reverse");
    expect(cn("space-x:reverse", "space-x:1")).toEqual("space-x:1");
  });

  it("uses the complete transition shorthand as the unmatched default", () => {
    expect(cn("transition-duration:100", "transition:full")).toEqual("transition:full");
    expect(cn("transition-delay:100", "transition:all")).toEqual("transition-delay:100 transition:all");
    expect(cn("transition-delay:100", "transition:foo")).toEqual("transition:foo");
    expect(cn("transition-delay:100", "transition:")).toEqual("transition:");
    expect(cn("transition-behavior:normal", "transition:$value")).toEqual("transition:$value");
    expect(cn("transition:[opacity_200ms]", "transition-delay:100")).toEqual("transition:[opacity_200ms] transition-delay:100");
  });

  it("uses X as the unmatched translate root footprint", () => {
    expect(cn("translate-x:2", "translate:foo")).toEqual("translate:foo");
    expect(cn("translate-y:2", "translate:foo")).toEqual("translate-y:2 translate:foo");
    expect(cn("translate-x:2", "translate:")).toEqual("translate:");
    expect(cn("translate-y:2", "translate:[1_2]")).toEqual("translate:[1_2]");
    expect(cn("translate-z:2", "translate:[1_2]")).toEqual("translate-z:2 translate:[1_2]");
    expect(cn("translate-z:2", "translate:[1_2_3]")).toEqual("translate:[1_2_3]");
    expect(cn("translate-z:2", "translate:none")).toEqual("translate:none");
    expect(cn("translate-z:2", "translate:$position")).toEqual("translate:$position");
  });

  it("uses XY as the unmatched scale root footprint", () => {
    expect(cn("scale-x:2", "scale:foo")).toEqual("scale:foo");
    expect(cn("scale-y:2", "scale:")).toEqual("scale:");
    expect(cn("scale-z:2", "scale:foo")).toEqual("scale-z:2 scale:foo");
    expect(cn("scale-z:2", "scale:[1_2_3]")).toEqual("scale:[1_2_3]");
    expect(cn("scale-z:2", "scale:none")).toEqual("scale:none");
  });

  it("uses text-overflow truncate only as the expanded discriminator", () => {
    expect(cn("overflow-x:hidden", "text-overflow:truncate")).toEqual("text-overflow:truncate");
    expect(cn("white-space:nowrap", "text-overflow:truncate")).toEqual("text-overflow:truncate");
    expect(cn("overflow-x:hidden", "text-overflow:foo")).toEqual("overflow-x:hidden text-overflow:foo");
    expect(cn("text-overflow:ellipsis", "text-overflow:")).toEqual("text-overflow:");
  });
});

describe("gradient and image footprints", () => {
  it("claims every background, border, and mask gradient root value", () => {
    expect(cn("bg-image:none", "bg-g:linear")).toEqual("bg-g:linear");
    expect(cn("bg-image:none", "bg-g:foo")).toEqual("bg-g:foo");
    expect(cn("bg-image:none", "bg-g:")).toEqual("bg-g:");
    expect(cn("border-image-source:none", "border-g:foo")).toEqual("border-g:foo");
    expect(cn("mask-image:none", "mask-g:foo")).toEqual("mask-g:foo");
  });

  it("makes generic image and generated-gradient sources mutually replacing", () => {
    expect(cn("bg-g:foo", "bg-image:none")).toEqual("bg-image:none");
    expect(cn("mask-g:foo", "mask-image:none")).toEqual("mask-image:none");
    expect(cn("border-g:foo", "border-image-source:none")).toEqual("border-image-source:none");
    expect(cn("border-image-source:none", "border-image:[url(border.png)_30]")).toEqual("border-image:[url(border.png)_30]");
    expect(cn("border-image:[url(border.png)_30]", "border-image-source:none")).toEqual("border-image:[url(border.png)_30] border-image-source:none");
    expect(cn("border-image:[url(border.png)_30]!", "border-image-source:none")).toEqual("border-image:[url(border.png)_30]!");
  });

  it("keeps different generated mask families and replaces equal families", () => {
    expect(cn("mask-g-linear", "mask-g-radial", "mask-g-conic")).toEqual("mask-g-linear mask-g-radial mask-g-conic");
    expect(cn("mask-g-linear", "mask-g-linear")).toEqual("mask-g-linear");
    expect(cn("mask-image:none", "mask-g-linear")).toEqual("mask-g-linear");
    expect(cn("mask-g-linear", "mask-image:none")).toEqual("mask-image:none");
  });

  it("claims supported gradient components for every value", () => {
    expect(cn("bg-g-to:right", "bg-g-angle:45")).toEqual("bg-g-angle:45");
    expect(cn("bg-g-at:center", "bg-g-at:foo")).toEqual("bg-g-at:foo");
    expect(cn("mask-g-linear-angle:45", "mask-g-linear-to:")).toEqual("mask-g-linear-to:");
    expect(cn("mask-g-radial-shape:circle", "mask-g-radial-shape:foo")).toEqual("mask-g-radial-shape:foo");
    expect(cn("mask-g-conic-from:0", "mask-g-conic-from:foo")).toEqual("mask-g-conic-from:foo");
    expect(cn("mask-g-linear-shape:circle", "mask-g-radial-shape:ellipse")).toEqual("mask-g-linear-shape:circle mask-g-radial-shape:ellipse");
  });

  it("uses reset defaults for every gradient stop root value", () => {
    expect(cn("g-1:red", "g-1:blue")).toEqual("g-1:blue");
    expect(cn("g-1-color:red", "g-1:foo")).toEqual("g-1:foo");
    expect(cn("g-1-position:20", "g-1:")).toEqual("g-1:");
    expect(cn("g-1:none", "g-1-color:blue")).toEqual("g-1-color:blue");
    expect(cn("g-1-color:red", "g-1-position:20")).toEqual("g-1-color:red g-1-position:20");
    expect(cn("mask-g-linear-1-color:red", "mask-g-linear-1:foo")).toEqual("mask-g-linear-1:foo");
    expect(cn("mask-g-conic-1:foo", "mask-g-conic-1-angle:45")).toEqual("mask-g-conic-1-angle:45");
    expect(cn("g-1:red!", "g-1-color:blue")).toEqual("g-1:red!");
    expect(cn("g-1:red", "g-1-color:blue!")).toEqual("g-1-color:blue!");
  });

  it("classifies explicit mask-edge stops only from prefix shape", () => {
    expect(cn("mask-x-1-color:red", "mask-x-1-color:foo")).toEqual("mask-x-1-color:foo");
    expect(cn("mask-y-9-position:20", "mask-y-9-position:")).toEqual("mask-y-9-position:");
    expect(cn("mask-x-1-color:red", "mask-x-2-color:blue")).toEqual("mask-x-1-color:red mask-x-2-color:blue");
  });
});

describe("standard pair resolvers", () => {
  it("makes complete scrollbar colors and composed halves mutually replacing", () => {
    expect(cn("scrollbar-color:invalid", "scrollbar-thumb:black")).toEqual("scrollbar-thumb:black");
    expect(cn("scrollbar-track:white", "scrollbar-color:")).toEqual("scrollbar-color:");
    expect(cn("scrollbar-thumb:black", "scrollbar-track:white")).toEqual("scrollbar-thumb:black scrollbar-track:white");
    expect(cn("scrollbar-color:auto!", "scrollbar-thumb:black")).toEqual("scrollbar-color:auto!");
    expect(cn("scrollbar-color:auto", "scrollbar-thumb:black!")).toEqual("scrollbar-thumb:black!");
    expect(cn("scrollbar-color:auto@hover", "scrollbar-thumb:black")).toEqual("scrollbar-color:auto@hover scrollbar-thumb:black");
    expect(cn("scrollbar-color:auto@hover", "scrollbar-thumb:black@hover")).toEqual("scrollbar-thumb:black@hover");
  });

  it("makes raw filter and component utilities mutually replacing for every value", () => {
    expect(cn("blur:2", "filter:none")).toEqual("filter:none");
    expect(cn("filter:invalid", "blur:2")).toEqual("blur:2");
    expect(cn("filter:none", "grayscale")).toEqual("filter:none grayscale");
    expect(cn("brightness:50", "filter:")).toEqual("filter:");
    expect(cn("filter:none!", "blur:2")).toEqual("filter:none!");
    expect(cn("backdrop-blur:2", "backdrop-filter:invalid")).toEqual("backdrop-filter:invalid");
    expect(cn("backdrop-filter:", "backdrop-opacity:50")).toEqual("backdrop-opacity:50");
  });

  it("keeps ordinary shadow layers but lets CSS-wide roots reset the surface", () => {
    expect(cn("shadow:1x", "inset-shadow:1x")).toEqual("shadow:1x inset-shadow:1x");
    expect(cn("shadow:1x", "shadow:invalid")).toEqual("shadow:invalid");
    expect(cn("shadow:1x", "shadow:")).toEqual("shadow:");
    expect(cn("shadow:inherit", "shadow:1x")).toEqual("shadow:1x");
    expect(cn("shadow:1x", "shadow:inherit")).toEqual("shadow:inherit");
    expect(cn("inset-shadow:initial", "inset-shadow:1x")).toEqual("inset-shadow:1x");
    expect(cn("shadow-outline-width:1", "shadow:inherit")).toEqual("shadow:inherit");
    expect(cn("shadow:inherit", "inset-shadow:1x")).toEqual("inset-shadow:1x");
    expect(cn("shadow:inherit!", "inset-shadow:1x")).toEqual("shadow:inherit!");
    expect(cn("shadow:invalid", "inset-shadow-outline-width:1")).toEqual("shadow:invalid inset-shadow-outline-width:1");
  });

  it("makes raw transform and transform-function utilities mutually replacing", () => {
    expect(cn("rotate-x:45", "rotate-y:45", "skew-x:6")).toEqual("rotate-x:45 rotate-y:45 skew-x:6");
    expect(cn("rotate-x:45", "transform:[scale(1.1)]")).toEqual("transform:[scale(1.1)]");
    expect(cn("transform:[scale(1.1)]", "rotate-x:45")).toEqual("rotate-x:45");
    expect(cn("transform:invalid", "rotate-x:45")).toEqual("rotate-x:45");
    expect(cn("skew-y:6", "transform:")).toEqual("transform:");
    expect(cn("transform:[scale(1.1)]!", "rotate-x:45")).toEqual("transform:[scale(1.1)]!");
  });
});

describe("standard sequence finalizer", () => {
  it("preserves scrollbar halves after an important complete-color barrier is replaced", () => {
    expect(cn("scrollbar-color:auto!", "scrollbar-thumb:black", "scrollbar-track:white!")).toEqual("scrollbar-thumb:black scrollbar-track:white!");
    expect(cn("scrollbar-thumb:black", "scrollbar-color:auto!", "scrollbar-track:white!")).toEqual("scrollbar-track:white!");
    expect(cn("scrollbar-thumb:black!", "scrollbar-track:white", "scrollbar-color:auto")).toEqual("scrollbar-thumb:black! scrollbar-track:white");
    expect(cn("scrollbar-color:auto", "scrollbar-color:auto!", "scrollbar-thumb:black!")).toEqual("scrollbar-thumb:black!");
    expect(cn("scrollbar-color:auto@hover", "scrollbar-thumb:black!@focus")).toEqual("scrollbar-color:auto@hover scrollbar-thumb:black!@focus");
  });

  it("removes an important raw filter barrier when a later important component exists", () => {
    expect(cn("filter:none!", "brightness:50", "blur:2!")).toEqual("brightness:50 blur:2!");
    expect(cn("filter:invalid!", "brightness:50", "blur:2!")).toEqual("brightness:50 blur:2!");
    expect(cn("filter:!", "brightness:50", "blur:2!")).toEqual("brightness:50 blur:2!");
    expect(cn("brightness:20", "filter:invalid!", "brightness:50", "blur:2!")).toEqual("brightness:50 blur:2!");
    expect(cn("backdrop-filter:invalid!", "backdrop-brightness:50", "backdrop-blur:2!")).toEqual("backdrop-brightness:50 backdrop-blur:2!");
    expect(cn("backdrop-filter:none!", "backdrop-grayscale!")).toEqual("backdrop-grayscale!");
    expect(cn("filter:none!", "grayscale:100!")).toEqual("grayscale:100!");
    expect(cn("filter:none!", "blur!")).toEqual("filter:none! blur!");
    expect(cn("blur:2!", "filter:none!")).toEqual("filter:none!");
  });

  it("preserves filter occurrences after the barrier and respects conditions", () => {
    expect(cn("filter:none!", "blur:2!", "brightness:50")).toEqual("blur:2! brightness:50");
    expect(cn("filter:none!@hover", "brightness:50@hover", "blur:2!@hover")).toEqual("brightness:50@hover blur:2!@hover");
    expect(cn("filter:none!@>li@+p", "blur:2!@+p@>li")).toEqual("filter:none!@>li@+p blur:2!@+p@>li");
    expect(cn("filter:none!", "blur:2", "brightness:50")).toEqual("filter:none!");
  });

  it("drops duplicate filter barriers by occurrence id", () => {
    expect(cn("filter:none!", "blur:1", "filter:none!", "blur:2!")).toEqual("blur:2!");
  });

  it("removes an important CSS-wide shadow barrier for a later important composer", () => {
    expect(cn("shadow:inherit!", "inset-shadow:1x", "shadow-outline-width:1!")).toEqual("inset-shadow:1x shadow-outline-width:1!");
    expect(cn("inset-shadow:1x", "shadow:initial!", "shadow-outline-width:1!")).toEqual("shadow-outline-width:1!");
    expect(cn("shadow:revert-layer!", "inset-shadow:foo", "shadow:!")).toEqual("inset-shadow:foo shadow:!");
    expect(cn("shadow:foo!", "inset-shadow:1x", "shadow-outline-width:1!")).toEqual("shadow:foo! inset-shadow:1x shadow-outline-width:1!");
    expect(cn("shadow:inherit!@hover", "shadow-outline-width:1!")).toEqual("shadow:inherit!@hover shadow-outline-width:1!");
  });

  it("isolates barrier replacement by ordered conditions", () => {
    expect(cn("filter:none!@hover", "blur:1!@focus", "brightness:2!@hover")).toEqual("blur:1!@focus brightness:2!@hover");
  });

  it("tracks filter, scrollbar, and shadow barriers independently", () => {
    expect(cn("filter:none!", "scrollbar-color:auto!", "shadow:inherit!", "blur:1!", "scrollbar-thumb:black!", "shadow-outline-width:1!")).toEqual("blur:1! scrollbar-thumb:black! shadow-outline-width:1!");
  });

  it("drops through the latest superseded barrier without removing later values", () => {
    expect(cn("filter:none!", "brightness:1", "filter:none!", "blur:2!", "contrast:3")).toEqual("blur:2! contrast:3");
  });

  it("preserves composer-only sequences without a superseded barrier", () => {
    expect(cn("blur:1", "brightness:2!", "scrollbar-thumb:black!", "shadow-outline-width:1!")).toEqual("blur:1 brightness:2! scrollbar-thumb:black! shadow-outline-width:1!");
  });
});

describe("element reset profile family", () => {
  it("merges reset only with reset under normal importance and condition rules", () => {
    expect(cn("reset:ul", "reset:li")).toEqual("reset:li");
    expect(cn("reset:ul!", "reset:li")).toEqual("reset:ul!");
    expect(cn("reset:ul@hover", "reset:li")).toEqual("reset:ul@hover reset:li");
    expect(cn("reset:ul@hover", "reset:li@hover")).toEqual("reset:li@hover");
  });

  it("never removes or is removed by another prefix", () => {
    expect(cn("d:block", "reset:li")).toEqual("d:block reset:li");
    expect(cn("reset:li", "d:block")).toEqual("reset:li d:block");
    expect(cn("p:4!", "reset:li")).toEqual("p:4! reset:li");
    expect(cn("reset:li!", "p:4")).toEqual("reset:li! p:4");
  });
});
