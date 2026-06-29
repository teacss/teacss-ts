import { describe, expect, it } from "bun:test";
import { createGenerator } from "./generator";
import { createMerger } from "./merge";

const conflicts = {
  keywords: { flex: "display", hidden: "display", absolute: "position", relative: "position" },
  overlaps: {
    p: ["pad-t", "pad-r", "pad-b", "pad-l"],
    px: ["pad-l", "pad-r"],
    py: ["pad-t", "pad-b"],
    pt: ["pad-t"],
    pl: ["pad-l"],
    pis: ["pad-l"],
    overflow: ["overflow-x", "overflow-y"],
    "overflow-x": ["overflow-x"],
    "text-overflow": ["text-overflow"],
    "white-space": ["white-space"],
    m: ["mar-t", "mar-r", "mar-b", "mar-l"],
    ml: ["mar-l"],
    inset: ["top", "right", "bottom", "left"],
    top: ["top"],
  },
};

const cn = createMerger({ conflicts });
const cnSym = createMerger({ conflicts, overlap: "symmetric" });

describe("clsx input", () => {
  it("strings / arrays / objects / falsy / numbers", () => {
    expect(cn("a", ["b", false && "x"], { c: true, d: false })).toBe("a b c");
    expect(cn("a", null, undefined, 0, "", false, true)).toBe("a");
    expect(cn(1, "b")).toBe("1 b");
  });
  it("tagged template interleaves expressions", () => {
    const on = true;
    const off = false;
    expect(cn`p:4 ${on && "p:8"} flex`).toBe("p:8 flex");
    expect(cn`p:4 ${off && "p:8"} flex`).toBe("p:4 flex");
  });
  it("empty / single", () => {
    expect(cn()).toBe("");
    expect(cn("flex")).toBe("flex");
  });
});

describe("semantic merge — precise (default)", () => {
  it("same prefix, later wins", () => expect(cn("p:4", "p:8")).toBe("p:8"));
  it("clsx filter + merge keeps input order", () => expect(cn("p:4 flex", false, "p:8")).toBe("flex p:8"));
  it("different conditions coexist", () => expect(cn("p:4@hover", "p:8")).toBe("p:4@hover p:8"));
  it("same condition merges", () => expect(cn("p:4@hover", "p:8@hover")).toBe("p:8@hover"));
  it("condition set order-insensitive", () => expect(cn("p:4@hover@md", "p:8@md@hover")).toBe("p:8@md@hover"));
  it("color prefix bijection", () => expect(cn("bg-color:red-500", "bg-color:blue-500")).toBe("bg-color:blue-500"));
  it("object / array inputs merge", () => expect(cn(["bg-color:red-500", { "bg-color:blue-500": true }])).toBe("bg-color:blue-500"));
  it("keywords map to display", () => expect(cn("flex", "hidden")).toBe("hidden"));
  it("multi-atom keywords can cover several prefixed utilities", () => {
    const m = createMerger({
      conflicts: {
        keywords: { truncate: ["overflow-x", "overflow-y", "text-overflow", "white-space"] },
        overlaps: conflicts.overlaps,
      },
    });
    expect(m("overflow-x:auto", "text-overflow:clip", "truncate")).toBe("truncate");
    expect(m("truncate", "overflow-x:auto")).toBe("truncate overflow-x:auto");
  });
  it("[] arbitrary value not split", () => expect(cn("grid-cols:[repeat(3,1fr)]", "p:4")).toBe("grid-cols:[repeat(3,1fr)] p:4"));
});

describe("!important cascade", () => {
  it("important beats non-important regardless of order", () => {
    expect(cn("p:4!", "p:8")).toBe("p:4!");
    expect(cn("p:4", "p:8!")).toBe("p:8!");
  });
  it("among important, later wins", () => expect(cn("p:4!", "p:8!")).toBe("p:8!"));
});

describe("overlap §5.4 — precise", () => {
  it("later narrower keeps earlier broader", () => expect(cn("p:4", "px:8")).toBe("p:4 px:8"));
  it("later broader drops earlier narrower", () => {
    expect(cn("px:8", "p:4")).toBe("p:4");
    expect(cn("pt:4", "p:8")).toBe("p:8");
  });
  it("earlier broader survives a later narrower", () => expect(cn("p:8", "pt:4")).toBe("p:8 pt:4"));
  it("disjoint axes coexist", () => expect(cn("px:4", "py:8")).toBe("px:4 py:8"));
  it("padding and margin never cross", () => expect(cn("pl:4", "ml:8")).toBe("pl:4 ml:8"));
  it("logical side normalizes to physical (pis ≈ pl)", () => expect(cn("pl:4", "pis:8")).toBe("pis:8"));
  it("inset family", () => {
    expect(cn("top:0", "inset:2")).toBe("inset:2");
    expect(cn("inset:2", "top:0")).toBe("inset:2 top:0");
  });
});

describe("overlap — symmetric (opt-in)", () => {
  it("last in group wins outright", () => {
    expect(cnSym("p:4", "px:8")).toBe("px:8");
    expect(cnSym("px:4", "p:8")).toBe("p:8");
  });
});

describe("{} grouping expands then merges", () => {
  it("distributes the condition and merges atoms", () => {
    expect(cn("{p:4;m:2}@hover", "p:8@hover")).toBe("m:2@hover p:8@hover");
  });
});

describe("zero-config (no conflict table)", () => {
  const bare = createMerger();
  it("merges same prefix only", () => {
    expect(bare("p:4", "p:8")).toBe("p:8");
    expect(bare("flex", "hidden")).toBe("flex hidden");
    expect(bare("p:4", "px:8")).toBe("p:4 px:8");
  });
});

describe("plugins", () => {
  it("tokens hook rewrites the list", () => {
    const m = createMerger({ plugins: [{ name: "strip", tokens: (t) => t.filter((x) => x !== "drop-me") }] });
    expect(m("a drop-me b")).toBe("a b");
  });
  it("group hook overrides the conflict atom", () => {
    const m = createMerger({ plugins: [{ name: "data", group: (t) => (t.prefix.startsWith("data-") ? "data" : null) }] });
    expect(m("data-a:1 data-b:2")).toBe("data-b:2");
  });
  it("generator merge uses resolved merge plugins", async () => {
    const uno = await createGenerator({
      mergePlugins: [{ name: "data", group: (t) => (t.prefix.startsWith("data-") ? "data" : null) }],
    });
    expect(uno.merge("data-a:1 data-b:2")).toBe("data-b:2");
  });
});

describe("resolve hook (pairwise)", () => {
  it("'none' keeps both (union instead of override)", () => {
    const m = createMerger({ conflicts, plugins: [{ name: "keep", resolve: () => "none" }] });
    expect(m("p:4", "p:8")).toBe("p:4 p:8");
  });
  it("'important does not win' — override the cascade", () => {
    const m = createMerger({
      conflicts,
      plugins: [{ name: "no-imp", resolve: (_e, _l, ctx) => (ctx.defaultDrop === "none" ? null : ctx.covers ? "earlier" : null) }],
    });
    expect(m("p:4!", "p:8")).toBe("p:8");
  });
  it("ctx.covers / defaultDrop are passed; null defers to default", () => {
    const seen: { covers: boolean; defaultDrop: string }[] = [];
    const m = createMerger({
      conflicts,
      plugins: [
        {
          name: "spy",
          resolve: (_e, _l, ctx) => {
            seen.push({ ...ctx });
            return null;
          },
        },
      ],
    });
    expect(m("p:4", "p:8")).toBe("p:8");
    expect(seen).toEqual([{ covers: true, defaultDrop: "earlier" }]);
  });
  it("only called for intersecting pairs (disjoint never consulted)", () => {
    let calls = 0;
    const m = createMerger({
      conflicts,
      plugins: [
        {
          name: "count",
          resolve: () => {
            calls++;
            return null;
          },
        },
      ],
    });
    expect(m("px:4", "py:8")).toBe("px:4 py:8");
    expect(calls).toBe(0);
  });
});

describe("cache", () => {
  it("cached and uncached agree; repeats are stable", () => {
    const cached = createMerger({ conflicts });
    const uncached = createMerger({ conflicts, cache: false });
    const input = "p:4 p:8 flex hidden";
    expect(cached(input)).toBe(uncached(input));
    expect(cached(input)).toBe(cached(input));
  });

  it("tagged-template call-site cache: same site + dyn values is stable & correct", () => {
    const m = createMerger({ conflicts });
    const noCache = createMerger({ conflicts, cache: false });
    const render = (x: string | false) => m`p:4 ${x} flex`;
    const renderRaw = (x: string | false) => noCache`p:4 ${x} flex`;
    expect(render("p:8")).toBe("p:8 flex");
    expect(render("p:8")).toBe("p:8 flex");
    expect(render("p:8")).toBe(renderRaw("p:8"));
    expect(render(false)).toBe("p:4 flex");
    expect(render(false)).toBe(renderRaw(false));
  });
});
