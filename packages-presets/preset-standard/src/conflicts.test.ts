import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { conflicts } from "./conflicts";
import { presetStandard } from "./index";
import { cn } from "./merge";

// The conflict table is a contract the rules conform to. These lock that the
// table is well-formed, that the pre-bound `cn` merges with it, and — the
// conformance check — that the rules actually emit the CSS the table claims.

describe("standard conflict table", () => {
  it("declares keywords + overlaps (O(1) hash)", () => {
    expect(conflicts.keywords.flex).toBe("display");
    expect(conflicts.overlaps.p).toContain("pad-l");
    expect(conflicts.overlaps.px).toEqual(["pad-l", "pad-r"]);
  });
});

describe("pre-bound cn (preset-standard/merge)", () => {
  it("merges with the standard table, zero-config", () => {
    expect(cn("p:4 flex", "p:8")).toBe("flex p:8"); // overlap-aware
    expect(cn("p:4", "px:8")).toBe("p:4 px:8"); // asymmetric-precise
    expect(cn("flex", "hidden")).toBe("hidden"); // keyword → display
    expect(cn("{p:4;m:2}@hover", "p:8@hover")).toBe("m:2@hover p:8@hover");
  });
});

describe("generator.merge (bound to resolved conflicts)", () => {
  it("merges using the preset's conflicts", async () => {
    const tea = await createGenerator({ presets: [presetStandard()] });
    expect(tea.merge("p:4", "px:8")).toBe("p:4 px:8");
    expect(tea.merge("flex", "hidden")).toBe("hidden");
  });
});

describe("conformance — rules emit the CSS the table claims", () => {
  // For representative prefixes, the rule's output property must match the
  // table's footprint. If a rule drifts, this fails (replaces probe-derivation).
  const cases: [token: string, property: string][] = [
    ["p:1", "padding"],
    ["px:1", "padding-inline"],
    ["pl:1", "padding-left"],
    ["m:1", "margin"],
    ["ml:1", "margin-left"],
  ];

  it("padding / margin families resolve to their CSS longhands", async () => {
    const tea = await createGenerator({ presets: [presetStandard()] });
    for (const [token, property] of cases) {
      const css = (await tea.generate(token, { preflights: false })).css;
      expect(css).toContain(`${property}:`);
    }
  });

  it("display keywords resolve to `display`", async () => {
    const tea = await createGenerator({ presets: [presetStandard()] });
    for (const kw of Object.keys(conflicts.keywords)
      .filter((k) => conflicts.keywords[k] === "display")
      .slice(0, 4)) {
      const css = (await tea.generate(kw, { preflights: false })).css;
      if (css.includes(".")) expect(css).toContain("display:");
    }
  });
});
