import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { getIdeCommentRanges } from "../src/defaults-ide";
import { getMatchedPositions, getMatchedPositionsFromCode, getPlainClassMatchedPositionsForPug } from "../src/match-positions";

it("does not evaluate the global safelist while locating source tokens", async () => {
  let safelistCalls = 0;
  const generator = await createGenerator({
    rules: [
      ["test:used", { color: "red" }],
      ["test:safe", { color: "blue" }],
    ],
    safelist: [
      () => {
        safelistCalls++;
        return ["test:safe"];
      },
    ],
  });

  const positions = await getMatchedPositionsFromCode(generator, '<div class="test:used"></div>');

  expect(positions).toEqual([[12, 21, "test:used"]]);
  expect(safelistCalls).toEqual(0);
});

describe("getMatchedPositions", () => {
  it("excludes only real lang values in HTML, JSX and Vue bindings", () => {
    const code = `<html LANG='card'><div lang=card class="card p:4@lang-zh p:4@[lang=card]" />
<Card lang={active ? "card" : "panel"} className={"card"} />
<div :lang="active ? 'card' : 'panel'" v-bind:lang="'card'" :class="'card'" />
<script>const lang = "card"; const text = ' lang="panel"';</script>`;
    const positions = getMatchedPositions(code, ["card", "panel", "p:4@lang-zh", "p:4@[lang=card]"]);
    expect(positions.map(([, , token]) => token)).toEqual(["card", "p:4@lang-zh", "p:4@[lang=card]", "card", "card", "card", "panel"]);
    expect(positions[0][0]).toEqual(code.indexOf('class="card') + 7);
    expect(positions.at(-2)?.[0]).toEqual(code.indexOf('lang = "card"') + 8);
  });

  it("excludes context attribute values while retaining real classes and selector literals", () => {
    const code = `<div data-css-primary="card" data-css-appearance='card' data-css-group="card panel" data-css-peer=card class="card p:4@[data-css-primary=card]" />`;
    const positions = getMatchedPositions(code, ["card", "panel", "p:4@[data-css-primary=card]"]);
    expect(positions.map(([, , token]) => token)).toEqual(["card", "p:4@[data-css-primary=card]"]);
    expect(positions[0][0]).toEqual(code.indexOf('class="card') + 7);
  });

  it("excludes JSX context expressions and annotations without masking later props", () => {
    const code = `<Card data-css-group={active ? "card" : "panel"} data-css-peer={"card"} className={"card"} />`;
    const annotation = { offset: code.indexOf('"panel"') + 1, length: 5, className: "panel" };
    expect(getMatchedPositions(code, ["card", "panel"], [annotation])).toEqual([[code.lastIndexOf('"card"') + 1, code.lastIndexOf('"card"') + 5, "card"]]);
  });

  it("reserves only namespaced context values across HTML and Vue bindings", () => {
    for (const name of ["primary", "neutral", "success", "warning", "failure", "general", "focused", "appearance", "group", "peer"]) {
      const code = `<div DATA-CSS-${name.toUpperCase()}="card" :data-css-${name}="'card'" v-bind:data-css-${name}="'card'" data-${name}="card" class="card p:4@[data-${name}=card] p:4@[data-css-${name}=card]" />`;
      const oldSelector = `p:4@[data-${name}=card]`;
      const selector = `p:4@[data-css-${name}=card]`;
      const positions = getMatchedPositions(code, ["card", oldSelector, selector]);
      expect(positions.map(([, , token]) => token)).toEqual(["card", "card", oldSelector, selector]);
      expect(positions[0][0]).toEqual(code.indexOf(`data-${name}="card"`) + `data-${name}="`.length);
    }
  });

  it("does not reserve the retired scheme attribute as color context", () => {
    const code = `<div data-css-scheme="card" DATA-CSS-SCHEME="card" :data-css-scheme="'card'" v-bind:data-css-scheme="'card'" data-css-appearance="card" class="card" />`;
    expect(getMatchedPositions(code, ["card"]).map(([, , token]) => token)).toEqual(["card", "card", "card", "card", "card"]);
  });

  it("keeps context attribute spellings inside ordinary script strings discoverable", () => {
    const code = `<script>const text = ' data-css-primary="card" data-css-appearance="card" data-css-group="card" data-css-peer="card"';</script><div class="card" />`;
    expect(getMatchedPositions(code, ["card"]).map(([, , token]) => token)).toEqual(["card", "card", "card", "card", "card"]);
  });

  it("locates plain class names in markup", () => {
    const code = `<div class="p:4 m:2"></div>`;
    expect(getMatchedPositions(code, ["p:4", "m:2"])).toEqual([
      [12, 15, "p:4"],
      [16, 19, "m:2"],
    ]);
  });

  it("reports every occurrence and stays sorted by start offset", () => {
    const code = `<div class="p:4 m:2 p:4"></div>`;
    expect(getMatchedPositions(code, ["p:4", "m:2"])).toEqual([
      [12, 15, "p:4"],
      [16, 19, "m:2"],
      [20, 23, "p:4"],
    ]);
  });

  it("ignores classes that are not in the matched set", () => {
    const code = `<div class="p:4 unknown"></div>`;
    expect(getMatchedPositions(code, ["p:4"])).toEqual([[12, 15, "p:4"]]);
  });

  it("restricts results to includeRegex ranges", () => {
    const code = `p:4 <keep>p:4</keep> p:4`;
    const result = getMatchedPositions(code, ["p:4"], [], { includeRegex: [/<keep>.*?<\/keep>/g] });
    expect(result).toEqual([[10, 13, "p:4"]]);
  });

  it("requires one include range to contain the complete token", () => {
    const code = `<a>p:4</a>`;
    const result = getMatchedPositions(code, ["p:4"], [], { includeRegex: [/<a>p/, /:4<\/a>/] });

    expect(result).toEqual([]);
  });

  it("blanks out excludeRegex ranges before matching", () => {
    const code = `p:4 <skip>p:4</skip>`;
    const result = getMatchedPositions(code, ["p:4"], [], { excludeRegex: [/<skip>.*?<\/skip>/g] });
    expect(result).toEqual([[0, 3, "p:4"]]);
  });

  it("accepts non-global include and exclude regexes", () => {
    const code = `p:4 <keep>m:2</keep> <skip>p:4</skip>`;
    expect(getMatchedPositions(code, ["p:4", "m:2"], [], { includeRegex: [/<keep>.*?<\/keep>/] })).toEqual([[10, 13, "m:2"]]);
    expect(getMatchedPositions(code, ["p:4", "m:2"], [], { excludeRegex: [/<skip>.*?<\/skip>/] })).toEqual([
      [0, 3, "p:4"],
      [10, 13, "m:2"],
    ]);
  });

  it("blanks out excludeRanges before matching", () => {
    const code = `p-4 {p:4;flex}@hover`;
    const result = getMatchedPositions(code, ["p-4", "p:4@hover", "flex@hover"], [], { excludeRanges: [[4, code.length]] });
    expect(result).toEqual([[0, 3, "p-4"]]);
  });

  it("blanks unsorted and overlapping exclude ranges without shifting offsets", () => {
    const code = `p:4 m:2 flex`;
    const result = getMatchedPositions(code, ["p:4", "m:2", "flex"], [], {
      excludeRanges: [
        [5, 13],
        [4, 8],
      ],
    });

    expect(result).toEqual([[0, 3, "p:4"]]);
  });

  it("appends extra annotations", () => {
    const code = `<div class="p:4"></div>`;
    const result = getMatchedPositions(code, ["p:4"], [{ offset: 0, length: 4, className: "extra" }]);
    expect(result).toContainEqual([0, 4, "extra"]);
  });

  it("keeps attributify values inside their own quoted attribute", () => {
    const code = `<div p="4" x="8" p = '6 8'></div>`;
    const expected = code.lastIndexOf("8");
    expect(getMatchedPositions(code, ['[p="8"]'])).toEqual([[expected, expected + 1, '[p="8"]']]);
  });

  it("does not treat JSX expression braces around string utilities as a variant group", () => {
    const code = '<p className={cn("m-t:1 text-color:slate-850", expanded && "text-color:white")} />';
    const result = getMatchedPositions(code, ["m-t:1", "text-color:slate-850", "text-color:white"]);

    expect(result.map(([, , text]) => text)).toEqual(["m-t:1", "text-color:slate-850", "text-color:white"]);
  });

  it("keeps highlighting real TeaCSS variant groups that expand to matched tokens", () => {
    const code = '<div class="{p:4;flex}@hover" />';
    const group = "{p:4;flex}@hover";
    const start = code.indexOf(group);

    expect(getMatchedPositions(code, ["p:4@hover", "flex@hover"])).toContainEqual([start, start + group.length, group]);
  });

  it("keeps highlighting variant groups when only the inner declarations were matched", () => {
    const code = '<section className="{p:4;text-color:white;bg-color:red-500}@hover {flex;gap:4}@md" />';
    const first = "{p:4;text-color:white;bg-color:red-500}@hover";
    const second = "{flex;gap:4}@md";
    const result = getMatchedPositions(code, ["p:4", "text-color:white", "bg-color:red-500", "flex", "gap:4"]);

    expect(result).toEqual([
      [code.indexOf(first), code.indexOf(first) + first.length, first],
      [code.indexOf(second), code.indexOf(second) + second.length, second],
    ]);
  });

  it("keeps highlighting quoted empty arbitrary values with conditions", () => {
    const code = `<section className="content:['']@::before content:['Ready']" />`;
    const first = "content:['']@::before";
    const second = "content:['Ready']";
    const result = getMatchedPositions(code, [first, second]);

    expect(result).toEqual([
      [code.indexOf(first), code.indexOf(first) + first.length, first],
      [code.indexOf(second), code.indexOf(second) + second.length, second],
    ]);
  });

  it("keeps highlighting long quoted arbitrary values", () => {
    const token = `content:['${"a".repeat(200)}']`;
    const code = `<div class="${token}"></div>`;
    const start = code.indexOf(token);
    expect(getMatchedPositions(code, [token])).toEqual([[start, start + token.length, token]]);
  });

  it("keeps UTF-16 offsets for quoted arbitrary values containing emoji", () => {
    const token = "content:['🔥']";
    const code = `<div class="${token}"></div>`;
    const start = code.indexOf(token);

    expect(getMatchedPositions(code, [token])).toEqual([[start, start + token.length, token]]);
  });

  it("keeps UTF-16 offsets for special-syntax fallback tokens", () => {
    const token = "bg-color:red@media(🔥)";
    const code = `<div class="${token}"></div>`;
    const start = code.indexOf(token);

    expect(getMatchedPositions(code, [token])).toEqual([[start, start + token.length, token]]);
  });

  it("does not return duplicate ranges for literal fallback tokens", () => {
    const token = "bg-image:[url(example.png)]";
    const code = `<div class="${token}"></div>`;
    const start = code.indexOf(token);
    expect(getMatchedPositions(code, [token])).toEqual([[start, start + token.length, token]]);
  });

  it("locates many special-syntax tokens without rescanning the source for each token", () => {
    const matched = Array.from({ length: 10_000 }, (_, index) => `bg-color:red@>item${index}`);
    const code = matched.join(" ");
    const started = performance.now();

    const result = getMatchedPositions(code, matched);

    expect(result.length).toEqual(matched.length);
    expect(result[0]).toEqual([0, matched[0].length, matched[0]]);
    expect(result.at(-1)?.[2]).toEqual(matched.at(-1));
    // A guard against a per-token rescan of the source, not a latency target.
    // One indexed pass costs ~85ms here; the budget sits ~35x above that so
    // JIT tiering and a loaded CI cannot flake it, while rescanning per token
    // costs many seconds and still trips it.
    expect(performance.now() - started < 3_000).toEqual(true);
  });

  it("filters many strict include ranges without scanning every range per token", () => {
    // Sized so the budget separates the two behaviors with margin on both
    // sides: indexed lookup costs ~25ms here (a loaded CI inflates that ~20x,
    // still well under budget), while scanning every range per token costs
    // ~2s. A smaller input leaves no gap — at 10k the quadratic path finishes
    // in ~500ms, close enough to the inflated linear cost to be unusable.
    const count = 20_000;
    const code = Array.from({ length: count }, () => "p:4").join(" ");
    const started = performance.now();

    const result = getMatchedPositions(code, ["p:4"], [], { includeRegex: [/p:4/g] });

    expect(result.length).toEqual(count);
    expect(performance.now() - started < 1_000).toEqual(true);
  });

  it("matches many Pug shorthand classes without scanning every candidate per token", () => {
    const matched = Array.from({ length: 2_000 }, (_, index) => `token${index}`);
    const code = matched.map((token) => `div.${token}`).join(" ");
    const started = performance.now();

    const result = getMatchedPositions(code, matched, [], { isPug: true });

    expect(result.length).toEqual(matched.length);
    expect(result[0]?.[2]).toEqual(matched[0]);
    expect(result.at(-1)?.[2]).toEqual(matched.at(-1));
    // Left at 250ms deliberately: one pass costs ~4ms while scanning every
    // candidate per token costs ~360ms, so this budget sits between them.
    expect(performance.now() - started < 250).toEqual(true);
  });

  it("keeps highlighting TeaCSS variant groups with function values", () => {
    const code = '<div class="{w:calc(100%-1rem);p:4}@md" />';
    const group = "{w:calc(100%-1rem);p:4}@md";
    const start = code.indexOf(group);

    expect(getMatchedPositions(code, ["w:calc(100%-1rem)@md", "p:4@md"])).toContainEqual([start, start + group.length, group]);
  });
});

describe("getPlainClassMatchedPositionsForPug", () => {
  it("matches a class following a pug element dot", () => {
    expect(getPlainClassMatchedPositionsForPug("div.flex", new Set(["flex"]), 0)).toEqual([[4, 8, "flex"]]);
  });

  it("offsets positions by the provided start", () => {
    expect(getPlainClassMatchedPositionsForPug("div.flex", new Set(["flex"]), 10)).toEqual([[14, 18, "flex"]]);
  });

  it("requires a literal dot and a class boundary", () => {
    expect(getPlainClassMatchedPositionsForPug("divXflex", new Set(["flex"]), 0)).toEqual([]);
    expect(getPlainClassMatchedPositionsForPug("div.flexible", new Set(["flex"]), 0)).toEqual([]);
  });

  it("matches variant classes only on an exact token", () => {
    expect(getPlainClassMatchedPositionsForPug("scale:100@hover", new Set(["scale:100@hover"]), 5)).toEqual([[5, 20, "scale:100@hover"]]);
    expect(getPlainClassMatchedPositionsForPug("div.scale:100@hover", new Set(["scale:100@hover"]), 0)).toEqual([]);
  });
});

describe("getIdeCommentRanges host awareness", () => {
  it("treats // as a line comment only in JS-like and indented-CSS hosts", () => {
    const prose = "Docs: https://teacss.dev - try p:4 here";
    expect(getIdeCommentRanges(prose, "/p/readme.md")).toEqual([]);
    expect(getIdeCommentRanges(prose, "/p/index.html")).toEqual([]);

    const css = "background: url(//cdn.example.com/a.png); .x { }";
    expect(getIdeCommentRanges(css, "/p/styles.css")).toEqual([]);

    const js = "// a comment\nconst x = 1;";
    expect(getIdeCommentRanges(js, "/p/App.tsx")).toEqual([[0, 12]]);
    expect(getIdeCommentRanges(js, "/p/styles.scss")).toEqual([[0, 12]]);

    // Without a document id, the legacy union applies.
    expect(getIdeCommentRanges(prose)).toEqual([[12, prose.length]]);
  });

  it("keeps html comments to html-like hosts", () => {
    const code = '<!-- note --> <div class="p:4">';
    expect(getIdeCommentRanges(code, "/p/index.html")).toEqual([[0, 13]]);
    expect(getIdeCommentRanges(code, "/p/App.ts")).toEqual([]);
  });

  it("keeps masking comments after a prose apostrophe", () => {
    // `'` and `"` cannot hold a newline, so an unterminated one is prose.
    const jsx = "<p>Don't forget</p>\n// TODO: replace m:2";
    expect(getIdeCommentRanges(jsx, "/p/App.tsx")).toEqual([[20, 40]]);

    const block = "<p>It's here</p>\n/* p:9 */";
    expect(getIdeCommentRanges(block, "/p/App.tsx")).toEqual([[17, 26]]);

    const html = "<p>Don't</p>\n<!-- m:2 -->";
    expect(getIdeCommentRanges(html, "/p/index.html")).toEqual([[13, 25]]);
  });

  it("still skips comment syntax inside a real string", () => {
    const single = "const a = '// not a comment';\n// real m:2";
    expect(getIdeCommentRanges(single, "/p/App.tsx")).toEqual([[30, 41]]);

    const escaped = "const a = 'it\\'s fine';\n// real m:2";
    expect(getIdeCommentRanges(escaped, "/p/App.tsx")).toEqual([[24, 35]]);

    // A template literal is the one quote that does span lines.
    const template = "const a = `line1\n// not a comment\nline2`;\n// real m:2";
    expect(getIdeCommentRanges(template, "/p/App.tsx")).toEqual([[42, 53]]);
  });
});
