import { describe, expect, it } from "bun:test";
import { type ConflictMeta, createMerger, type MergerTokenView, type ResolveVerdict } from "./index";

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
} satisfies ConflictMeta;

const cn = createMerger({ conflicts });
const cnSymmetric = createMerger({ conflicts, overlap: "symmetric" });

describe("@teacss/merge public entry", () => {
  it("creates a standalone class merger", () => {
    const merge = createMerger();

    expect(merge("p:4", "p:8")).toEqual("p:8");
  });
});

describe("clsx input", () => {
  it("joins strings, arrays, objects, falsy values, and numbers", () => {
    expect(cn("a", ["b", false && "x"], { c: true, d: false })).toEqual("a b c");
    expect(cn("a", null, undefined, 0, "", false, true)).toEqual("a");
    expect(cn(1, "b")).toEqual("1 b");
  });

  it("interleaves tagged-template expressions", () => {
    const on = true;
    const off = false;

    expect(cn`p:4 ${on && "p:8"} flex`).toEqual("p:8 flex");
    expect(cn`p:4 ${off && "p:8"} flex`).toEqual("p:4 flex");
  });

  it("handles empty and single inputs", () => {
    expect(cn()).toEqual("");
    expect(cn("flex")).toEqual("flex");
  });

  it("reads only own keys from class dictionaries", () => {
    const dictionary = Object.assign(Object.create({ inherited: true }), { own: true });

    expect(cn(dictionary)).toEqual("own");
  });
});

describe("semantic merge — precise (default)", () => {
  it("keeps the later token for the same prefix", () => {
    expect(cn("p:4", "p:8")).toEqual("p:8");
  });

  it("filters clsx inputs while preserving surviving input order", () => {
    expect(cn("p:4 flex", false, "p:8")).toEqual("flex p:8");
  });

  it("keeps tokens with different conditions", () => {
    expect(cn("p:4@hover", "p:8")).toEqual("p:4@hover p:8");
  });

  it("merges tokens with the same condition", () => {
    expect(cn("p:4@hover", "p:8@hover")).toEqual("p:8@hover");
  });

  it("keeps reordered condition sequences separate", () => {
    expect(cn("p:4@>li@+p", "p:8@+p@>li")).toEqual("p:4@>li@+p p:8@+p@>li");
  });

  it("uses the declaration prefix as the default conflict group", () => {
    expect(cn("bg-color:red-500", "bg-color:blue-500")).toEqual("bg-color:blue-500");
  });

  it("merges tokens flattened from object and array inputs", () => {
    expect(cn(["bg-color:red-500", { "bg-color:blue-500": true }])).toEqual("bg-color:blue-500");
  });

  it("maps keywords through the supplied conflict table", () => {
    expect(cn("flex", "hidden")).toEqual("hidden");
  });

  it("lets multi-atom keywords cover several prefixed utilities", () => {
    const merge = createMerger({
      conflicts: {
        keywords: { truncate: ["overflow-x", "overflow-y", "text-overflow", "white-space"] },
        overlaps: conflicts.overlaps,
      },
    });

    expect(merge("overflow-x:auto", "text-overflow:clip", "truncate")).toEqual("truncate");
    expect(merge("truncate", "overflow-x:auto")).toEqual("truncate overflow-x:auto");
  });

  it("does not split arbitrary values", () => {
    expect(cn("grid-cols:[repeat(3,1fr)]", "p:4")).toEqual("grid-cols:[repeat(3,1fr)] p:4");
  });
});

describe("important cascade", () => {
  it("lets important beat non-important regardless of order", () => {
    expect(cn("p:4!", "p:8")).toEqual("p:4!");
    expect(cn("p:4", "p:8!")).toEqual("p:8!");
  });

  it("keeps the later token when both are important", () => {
    expect(cn("p:4!", "p:8!")).toEqual("p:8!");
  });
});

describe("precise overlap", () => {
  it("keeps an earlier broader token before a later narrower token", () => {
    expect(cn("p:4", "px:8")).toEqual("p:4 px:8");
    expect(cn("p:8", "pt:4")).toEqual("p:8 pt:4");
  });

  it("drops an earlier narrower token before a later broader token", () => {
    expect(cn("px:8", "p:4")).toEqual("p:4");
    expect(cn("pt:4", "p:8")).toEqual("p:8");
  });

  it("keeps disjoint axes", () => {
    expect(cn("px:4", "py:8")).toEqual("px:4 py:8");
  });

  it("does not cross unrelated property families", () => {
    expect(cn("pl:4", "ml:8")).toEqual("pl:4 ml:8");
  });

  it("normalizes logical and physical sides through conflict atoms", () => {
    expect(cn("pl:4", "pis:8")).toEqual("pis:8");
  });

  it("resolves inset shorthand and longhand footprints", () => {
    expect(cn("top:0", "inset:2")).toEqual("inset:2");
    expect(cn("inset:2", "top:0")).toEqual("inset:2 top:0");
  });
});

describe("symmetric overlap", () => {
  it("lets the last intersecting group win", () => {
    expect(cnSymmetric("p:4", "px:8")).toEqual("px:8");
    expect(cnSymmetric("px:4", "p:8")).toEqual("p:8");
  });
});

describe("group expansion", () => {
  it("distributes conditions before merging atoms", () => {
    expect(cn("{p:4;m:2}@hover", "p:8@hover")).toEqual("m:2@hover p:8@hover");
  });
});

describe("zero-config merge", () => {
  it("merges the same prefix without a conflict table", () => {
    const merge = createMerger();

    expect(merge("p:4", "p:8")).toEqual("p:8");
    expect(merge("flex", "hidden")).toEqual("flex hidden");
    expect(merge("p:4", "px:8")).toEqual("p:4 px:8");
  });
});

describe("plugins", () => {
  it("lets a tokens hook rewrite the list", () => {
    const merge = createMerger({ plugins: [{ name: "strip", tokens: (tokens) => tokens.filter((token) => token !== "drop-me") }] });

    expect(merge("a drop-me b")).toEqual("a b");
  });

  it("exposes browser-safe parsed token views to tokens hooks", () => {
    let seen: MergerTokenView | undefined;
    const merge = createMerger({
      plugins: [
        {
          name: "inspect-tokens",
          tokens(tokens, { viewToken }) {
            seen = viewToken(tokens[0]);
            return tokens;
          },
        },
      ],
    });

    expect(merge("filter:none!@hover")).toEqual("filter:none!@hover");
    expect(seen).toEqual({
      raw: "filter:none!@hover",
      prefix: "filter",
      body: "filter:none",
      value: "none",
      keyword: false,
      conditions: ["hover"],
      important: true,
    });
  });

  it("lets a group hook override conflict atoms", () => {
    const merge = createMerger({ plugins: [{ name: "data", group: (token) => (token.prefix.startsWith("data-") ? "data" : null) }] });

    expect(merge("data-a:1 data-b:2")).toEqual("data-b:2");
  });

  it("exposes parsed body and value to hooks", () => {
    let seen: MergerTokenView | undefined;
    const merge = createMerger({
      plugins: [
        {
          name: "inspect",
          group(token) {
            seen = token;
            return null;
          },
        },
      ],
    });

    merge("bg-color:red-500!@hover");

    expect(seen).toEqual({
      raw: "bg-color:red-500!@hover",
      prefix: "bg-color",
      body: "bg-color:red-500",
      value: "red-500",
      keyword: false,
      conditions: ["hover"],
      important: true,
    });
  });
});

describe("resolve hook", () => {
  it("can preserve both tokens", () => {
    const merge = createMerger({ conflicts, plugins: [{ name: "keep", resolve: () => "none" }] });

    expect(merge("p:4", "p:8")).toEqual("p:4 p:8");
  });

  it("can override the important cascade", () => {
    const merge = createMerger({
      conflicts,
      plugins: [{ name: "no-important", resolve: (_earlier, _later, context) => (context.defaultDrop === "none" ? null : context.covers ? "earlier" : null) }],
    });

    expect(merge("p:4!", "p:8")).toEqual("p:8");
  });

  it("receives covers and the default verdict", () => {
    const seen: { covers: boolean; defaultDrop: ResolveVerdict }[] = [];
    const merge = createMerger({
      conflicts,
      plugins: [
        {
          name: "inspect",
          resolve: (_earlier, _later, context) => {
            seen.push({ ...context });
            return null;
          },
        },
      ],
    });

    expect(merge("p:4", "p:8")).toEqual("p:8");
    expect(seen).toEqual([{ covers: true, defaultDrop: "earlier" }]);
  });

  it("is not called for disjoint pairs", () => {
    let calls = 0;
    const merge = createMerger({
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

    expect(merge("px:4", "py:8")).toEqual("px:4 py:8");
    expect(calls).toEqual(0);
  });
});

describe("cache", () => {
  it("keeps cached and uncached results equivalent", () => {
    const cached = createMerger({ conflicts });
    const uncached = createMerger({ conflicts, cache: false });
    const input = "p:4 p:8 flex hidden";

    expect(cached(input)).toEqual(uncached(input));
    expect(cached(input)).toEqual(cached(input));
  });

  it("keeps tagged-template call-site results stable", () => {
    const cached = createMerger({ conflicts });
    const uncached = createMerger({ conflicts, cache: false });
    const render = (value: string | false) => cached`p:4 ${value} flex`;
    const renderUncached = (value: string | false) => uncached`p:4 ${value} flex`;

    expect(render("p:8")).toEqual("p:8 flex");
    expect(render("p:8")).toEqual(renderUncached("p:8"));
    expect(render(false)).toEqual("p:4 flex");
    expect(render(false)).toEqual(renderUncached(false));
  });

  it("keeps tagged-template expression boundaries in the cache key", () => {
    const merge = createMerger();
    const render = (first: string, second: string) => merge`${first} x ${second}`;

    expect(render("a", "b")).toEqual("a x b");
    expect(render("a b", "")).toEqual("a b x");
  });
});
