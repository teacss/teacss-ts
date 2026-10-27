import { describe, expect, it } from "bun:test";
import { buildBaseline, compareSheets, compareTokens, diffBaseline, differenceKinds, fromRustUtil, fromTsUtil, normalizeDeclarations, normalizeRule, parseBlocks, UNREVIEWED } from "./lib/rust-parity.mjs";

const rule = (overrides = {}) => normalizeRule({ selector: ".p\\:4", body: "padding:1rem;", parent: null, layer: null, sort: null, noMerge: null, ...overrides });

describe("declaration normalization", () => {
  it("ignores whitespace, comments and the spelling of !important", () => {
    expect(normalizeDeclarations(" color : red ;/* note */ margin:0  auto!important;")).toEqual(["color:red", "margin:0 auto !important"]);
  });

  it("keeps semicolons inside url() and strings within their declaration", () => {
    expect(normalizeDeclarations(`mask:url(data:image/svg+xml;utf8,%3Csvg%3E) no-repeat;content:"a;b";color:red`)).toEqual(["mask:url(data:image/svg+xml;utf8,%3Csvg%3E) no-repeat", 'content:"a;b"', "color:red"]);
  });
});

describe("per-token comparison", () => {
  it("treats the TS and Rust spellings of the same utility as equal", () => {
    const ts = fromTsUtil([7, ".x", "order:1;", undefined, { layer: "shortcuts", sort: Number.NEGATIVE_INFINITY, noMerge: true, __index: 7 }, undefined, undefined]);
    const rust = fromRustUtil({ index: 0, selector: ".x", body: "order: 1", parent: null, meta: { layer: "shortcuts", sort: -2147483648, noMerge: null }, noMerge: true });
    expect(differenceKinds([ts], [rust])).toEqual([]);
  });

  it("names what differs", () => {
    expect(differenceKinds([rule()], [rule({ body: "padding:2rem" })])).toEqual(["declarations"]);
    expect(differenceKinds([rule({ body: "a:1;b:2" })], [rule({ body: "b:2;a:1" })])).toEqual(["declaration-order"]);
    expect(differenceKinds([rule()], [rule({ layer: "shortcuts", parent: "@media (min-width: 640px)" })])).toEqual(["layer", "parent"]);
    expect(differenceKinds([rule()], [rule(), rule({ selector: ".y" })])).toEqual(["rule-count"]);
    expect(differenceKinds([rule(), rule({ selector: ".y" })], [rule({ selector: ".y" }), rule()])).toEqual(["rule-order"]);
  });

  it("classifies every token by which side emitted it", () => {
    const ts = new Map([
      ["same", [rule()]],
      ["changed", [rule()]],
      ["ts", [rule()]],
    ]);
    const rust = new Map([
      ["same", [rule()]],
      ["changed", [rule({ body: "padding:0" })]],
      ["rust", [rule()]],
    ]);
    const statuses = compareTokens(["same", "changed", "ts", "rust", "none"], ts, rust).map(({ token, status }) => [token, status]);
    expect(statuses).toEqual([
      ["same", "equal"],
      ["changed", "different"],
      ["ts", "ts-only"],
      ["rust", "rust-only"],
      ["none", "unmatched"],
    ]);
  });
});

describe("sheet comparison", () => {
  it("flattens nested at-rules and survives braces in strings, escapes and comments", () => {
    const css = `/* layer: utilities */\n.a\\{b,\n.c{content:"}{";}\n@supports (display:grid){@media (min-width: 640px){\n.d{display:grid;}\n}}\n@property --x{syntax:"*";inherits:false;}`;
    expect(parseBlocks(css)).toEqual(['.a\\{b,.c{content:"}{"}', "@supports (display:grid) @media (min-width: 640px) .d{display:grid}", '@property --x{syntax:"*";inherits:false}']);
  });

  it("reports a different selector merge as blocks on one side only", () => {
    const entries = compareSheets(new Map([["utilities", ".a{x:1}\n.b{x:1}"]]), new Map([["utilities", ".a,\n.b{x:1}"]]));
    expect(entries).toEqual([
      { layer: "utilities", kind: "ts-only", block: ".a{x:1}" },
      { layer: "utilities", kind: "ts-only", block: ".b{x:1}" },
      { layer: "utilities", kind: "rust-only", block: ".a,.b{x:1}" },
    ]);
  });

  it("reports only the blocks that left the shared order as moved", () => {
    const entries = compareSheets(new Map([["shortcuts", ".a{x:1}.b{x:2}.c{x:3}.d{x:4}"]]), new Map([["shortcuts", ".d{x:4}.a{x:1}.b{x:2}.c{x:3}"]]));
    expect(entries).toEqual([{ layer: "shortcuts", kind: "moved", block: ".d{x:4}" }]);
  });
});

describe("baseline", () => {
  const results = {
    tokens: [
      { token: "known", status: "different", kinds: ["declarations"], fingerprint: "aaa" },
      { token: "fresh", status: "ts-only", fingerprint: "bbb" },
      { token: "fine", status: "equal" },
    ],
    sheet: [{ layer: "utilities", kind: "moved", block: ".a{x:1}" }],
  };

  it("fails only on what the baseline does not cover", () => {
    const baseline = {
      tokens: { known: { status: "different", reason: "value-format", fingerprint: "aaa" }, fine: { status: "different", reason: "value-format", fingerprint: "ccc" } },
      sheet: [{ layer: "utilities", kind: "moved", block: ".a{x:1}", reason: "merge" }],
    };
    const { drift, resolved, unreviewed } = diffBaseline(results, baseline);
    expect(drift.tokens.map((result) => result.token)).toEqual(["fresh"]);
    expect(drift.sheet).toEqual([]);
    expect(resolved.tokens).toEqual(["fine"]);
    expect(unreviewed).toEqual([]);
  });

  it("treats a recorded token whose output changed as new drift", () => {
    const baseline = { tokens: { known: { status: "different", reason: "value-format", fingerprint: "old" } }, sheet: [] };
    expect(diffBaseline(results, baseline).drift.tokens.map((result) => result.token)).toEqual(["known", "fresh"]);
  });

  it("keeps reviewed reasons, marks new entries unreviewed, and fails until they are reviewed", () => {
    const next = buildBaseline(results, { tokens: { known: { status: "different", reason: "value-format", fingerprint: "aaa" } }, sheet: [] });
    expect(next.tokens).toEqual({ fresh: { status: "ts-only", reason: UNREVIEWED, fingerprint: "bbb" }, known: { status: "different", reason: "value-format", fingerprint: "aaa" } });
    expect(next.sheet).toEqual([{ layer: "utilities", kind: "moved", block: ".a{x:1}", reason: UNREVIEWED }]);
    expect(diffBaseline(results, next).unreviewed).toEqual(["fresh", "utilities moved .a{x:1}"]);
  });
});
