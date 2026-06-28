import { describe, expect, it } from "bun:test";
import { createMerge } from "./merge";

// Core owns the merge algorithm; the standard preset supplies the table. Here we
// hand a small inline ConflictMeta so the test doesn't depend on the preset.
const conflicts = {
  keywords: { flex: "display", hidden: "display", absolute: "position", relative: "position" },
  overlaps: {
    p: ["pad-t", "pad-r", "pad-b", "pad-l"],
    px: ["pad-l", "pad-r"],
    py: ["pad-t", "pad-b"],
    pt: ["pad-t"],
    pl: ["pad-l"],
    ps: ["pad-l"],
    m: ["mar-t", "mar-r", "mar-b", "mar-l"],
    ml: ["mar-l"],
    inset: ["top", "right", "bottom", "left"],
    top: ["top"],
  },
};

const merge = createMerge({ conflicts });
const mergeSym = createMerge({ conflicts, overlap: "symmetric" });

describe("clsx input", () => {
  it("strings / arrays / objects / falsy / numbers", () => {
    expect(merge("a", ["b", false && "x"], { c: true, d: false })).toBe("a b c");
    expect(merge("a", null, undefined, 0, "", false, true)).toBe("a");
    expect(merge(1, "b")).toBe("1 b");
  });
  it("tagged template interleaves expressions", () => {
    const on = true;
    const off = false;
    expect(merge`p:4 ${on && "p:8"} flex`).toBe("p:8 flex");
    expect(merge`p:4 ${off && "p:8"} flex`).toBe("p:4 flex");
  });
  it("empty / single", () => {
    expect(merge()).toBe("");
    expect(merge("flex")).toBe("flex");
  });
});

describe("semantic merge — precise (default)", () => {
  it("same prefix, later wins", () => expect(merge("p:4", "p:8")).toBe("p:8"));
  it("clsx filter + merge keeps input order", () => expect(merge("p:4 flex", false, "p:8")).toBe("flex p:8"));
  it("different conditions coexist", () => expect(merge("p:4@hover", "p:8")).toBe("p:4@hover p:8"));
  it("same condition merges", () => expect(merge("p:4@hover", "p:8@hover")).toBe("p:8@hover"));
  it("condition set order-insensitive", () => expect(merge("p:4@hover@md", "p:8@md@hover")).toBe("p:8@md@hover"));
  it("color prefix bijection", () => expect(merge("bg-color:red-500", "bg-color:blue-500")).toBe("bg-color:blue-500"));
  it("object / array inputs merge", () => expect(merge(["bg-color:red-500", { "bg-color:blue-500": true }])).toBe("bg-color:blue-500"));
  it("keywords map to display", () => expect(merge("flex", "hidden")).toBe("hidden"));
  it("[] arbitrary value not split", () => expect(merge("grid-cols:[repeat(3,1fr)]", "p:4")).toBe("grid-cols:[repeat(3,1fr)] p:4"));
});

describe("!important cascade", () => {
  it("important beats non-important regardless of order", () => {
    expect(merge("p:4!", "p:8")).toBe("p:4!");
    expect(merge("p:4", "p:8!")).toBe("p:8!");
  });
  it("among important, later wins", () => expect(merge("p:4!", "p:8!")).toBe("p:8!"));
});

describe("overlap §5.4 — precise", () => {
  it("later narrower keeps earlier broader", () => expect(merge("p:4", "px:8")).toBe("p:4 px:8"));
  it("later broader drops earlier narrower", () => {
    expect(merge("px:8", "p:4")).toBe("p:4");
    expect(merge("pt:4", "p:8")).toBe("p:8");
  });
  it("earlier broader survives a later narrower", () => expect(merge("p:8", "pt:4")).toBe("p:8 pt:4"));
  it("disjoint axes coexist", () => expect(merge("px:4", "py:8")).toBe("px:4 py:8"));
  it("padding and margin never cross", () => expect(merge("pl:4", "ml:8")).toBe("pl:4 ml:8"));
  it("logical side normalizes to physical (ps ≈ pl)", () => expect(merge("pl:4", "ps:8")).toBe("ps:8"));
  it("inset family", () => {
    expect(merge("top:0", "inset:2")).toBe("inset:2");
    expect(merge("inset:2", "top:0")).toBe("inset:2 top:0");
  });
});

describe("overlap — symmetric (opt-in)", () => {
  it("last in group wins outright", () => {
    expect(mergeSym("p:4", "px:8")).toBe("px:8");
    expect(mergeSym("px:4", "p:8")).toBe("p:8");
  });
});

describe("{} grouping expands then merges", () => {
  it("distributes the condition and merges atoms", () => {
    expect(merge("{p:4;m:2}@hover", "p:8@hover")).toBe("m:2@hover p:8@hover");
  });
});

describe("zero-config (no conflict table)", () => {
  const bare = createMerge();
  it("merges same prefix only", () => {
    expect(bare("p:4", "p:8")).toBe("p:8");
    expect(bare("flex", "hidden")).toBe("flex hidden");
    expect(bare("p:4", "px:8")).toBe("p:4 px:8");
  });
});

describe("plugins", () => {
  it("tokens hook rewrites the list", () => {
    const m = createMerge({ plugins: [{ name: "strip", tokens: (t) => t.filter((x) => x !== "drop-me") }] });
    expect(m("a drop-me b")).toBe("a b");
  });
  it("group hook overrides the conflict atom", () => {
    const m = createMerge({ plugins: [{ name: "data", group: (t) => (t.prefix.startsWith("data-") ? "data" : null) }] });
    expect(m("data-a:1 data-b:2")).toBe("data-b:2");
  });
});

describe("cache", () => {
  it("cached and uncached agree; repeats are stable", () => {
    const cached = createMerge({ conflicts });
    const uncached = createMerge({ conflicts, cache: false });
    const input = "p:4 p:8 flex hidden";
    expect(cached(input)).toBe(uncached(input));
    expect(cached(input)).toBe(cached(input));
  });
});
