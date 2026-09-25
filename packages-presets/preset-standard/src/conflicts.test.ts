import { describe, expect, it } from "bun:test";
import { standardMergeDescriptors } from "./merge-policy";

const descriptors = standardMergeDescriptors();
const conflicts = {
  keywords: Object.fromEntries(descriptors.filter((entry) => entry.keyword).map((entry) => [entry.prefix, entry.atoms])),
  overlaps: Object.fromEntries(descriptors.filter((entry) => !entry.keyword).map((entry) => [entry.prefix, entry.atoms])),
};
const S = "@teacss/preset-standard:";

describe("standard conflict metadata", () => {
  it("keeps the complete private declaration vocabulary and array shape", () => {
    expect(Object.keys(conflicts.overlaps).length).toEqual(809);
    expect(conflicts.keywords).toEqual({});
    expect(Object.values(conflicts.overlaps).every(Array.isArray)).toEqual(true);
  });

  it("keeps representative CSS declaration footprints", () => {
    expect(conflicts.overlaps.p).toEqual(["padding-top", "padding-right", "padding-bottom", "padding-left", "padding-inline-start", "padding-inline-end", "padding-block-start", "padding-block-end"]);
    // The bare position keywords are retired, so they carry no keyword atoms.
    for (const retired of ["static", "relative", "absolute", "fixed", "sticky"]) {
      expect(Object.hasOwn(conflicts.keywords, retired)).toEqual(false);
    }
    // `position` is now spelled `pos:`, the same exclusive abbreviation used by
    // `vis:` and `d:`; the full name no longer resolves.
    expect(conflicts.overlaps.pos).toEqual(["position", "position-anchor"]);
    expect(Object.hasOwn(conflicts.overlaps, "position")).toEqual(false);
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
    expect(conflicts.overlaps.transition).toEqual(["transition-property", "transition-timing-function", "transition-duration", "transition-delay", "transition-behavior"]);
    expect(conflicts.overlaps["text-overflow"]).toEqual(["text-overflow"]);
    // Reset has no Standard declaration footprint.
    expect(Object.hasOwn(conflicts.overlaps, "reset")).toEqual(false);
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
    expect(conflicts.overlaps.shadow).toEqual([`${S}shadow:outer`]);
    expect(conflicts.overlaps["inset-shadow"]).toEqual([`${S}shadow:inset`]);
    expect(conflicts.overlaps["shadow-outline-width"]).toEqual([`${S}shadow:outer-outline`]);
    expect(conflicts.overlaps["inset-shadow-outline-width"]).toEqual([`${S}shadow:inset-outline`]);
    expect(conflicts.overlaps.translate).toEqual([`${S}translate:x`, `${S}translate:y`, `${S}translate:z`]);
    expect(conflicts.overlaps.scale).toEqual([`${S}scale:x`, `${S}scale:y`, `${S}scale:z`]);
    expect(conflicts.overlaps.transform).toEqual(["transform", `${S}transform:rotate-x`, `${S}transform:rotate-y`, `${S}transform:rotate-z`, `${S}transform:skew`, `${S}transform:skew-x`, `${S}transform:skew-y`]);
    expect(Object.hasOwn(conflicts.keywords, "grayscale")).toEqual(false);
    expect(Object.hasOwn(conflicts.keywords, "invert")).toEqual(false);
    expect(Object.hasOwn(conflicts.keywords, "sepia")).toEqual(false);
    // The bare backdrop defaults are retired; the composer footprint now lives
    // only on the `backdrop-*:` value forms.
    expect(Object.hasOwn(conflicts.keywords, "backdrop-grayscale")).toEqual(false);
    expect(conflicts.overlaps["backdrop-grayscale"]).toEqual([`${S}backdrop-filter:grayscale`]);
  });
});
