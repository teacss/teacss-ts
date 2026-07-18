import { describe, expect, it } from "bun:test";
import { hash } from "../utils/source";
import { extractorSplit, splitCode } from "./split";

/** Meaningful tokens only (drop the empties/markup the split leaves around). */
const tokens = (code: string) => splitCode(code).filter(Boolean);

describe("splitCode — plain tokens (no brackets)", () => {
  it("splits on whitespace", () => {
    expect(splitCode("flex p:4 m:2")).toEqual(["flex", "p:4", "m:2"]);
  });

  it("splits on tabs and newlines", () => {
    expect(splitCode("flex\tp:4\nm:2")).toEqual(["flex", "p:4", "m:2"]);
  });

  it("collapses runs of whitespace (no empty tokens between)", () => {
    expect(splitCode("flex   p:4")).toEqual(["flex", "p:4"]);
  });

  it("treats quotes, semicolons, and braces as boundaries", () => {
    expect(tokens('class="d:flex p:4"')).toContain("d:flex");
    expect(tokens('class="d:flex p:4"')).toContain("p:4");
    expect(tokens("a;b")).toEqual(["a", "b"]);
  });

  it("keeps a colon-joined utility intact (`:` is not a boundary on its own)", () => {
    expect(splitCode("hover:p:4")).toEqual(["hover:p:4"]);
  });
});

describe("splitCode — `{decl;decl}@cond` groups still expand", () => {
  it("expands a brace group and distributes its trailing @cond", () => {
    expect(splitCode("{p:4;m:2}@hover")).toEqual(["p:4@hover", "m:2@hover"]);
  });

  it("keeps bracket boundaries atomic while distributing a group condition", () => {
    expect(splitCode('{content:["a;b}"];m:[1px]}@hover')).toEqual(['content:["a;b}"]@hover', "m:[1px]@hover"]);
  });
});

describe("splitCode — bracket regions survive the split", () => {
  it("does not mask JavaScript arrays that contain class tokens", () => {
    expect(tokens('const classes = ["grid-columns:5", "grid-columns:6"]')).toEqual(expect.arrayContaining(["grid-columns:5", "grid-columns:6"]));
    expect(tokens(`const classes = ['content:["hi"]', 'p:4']`)).toEqual(expect.arrayContaining(['content:["hi"]', "p:4"]));
  });

  it("does not mask compact object string arrays that contain class tokens", () => {
    expect(tokens('const variants = { active:["p:4", "m:2"] }')).toEqual(expect.arrayContaining(["p:4", "m:2"]));
    expect(tokens('const variants = { active:["d:flex"] }')).toEqual(expect.arrayContaining(["d:flex"]));
    expect(tokens(`const variants = { active:['content:["hi"]', 'p:4'] }`)).toEqual(expect.arrayContaining(['content:["hi"]', "p:4"]));
  });

  it("distributes grouped conditions inside compact object string arrays", () => {
    expect(tokens('const variants = { active:["{p:4;m:2}@hover"] }')).toEqual(expect.arrayContaining(["p:4@hover", "m:2@hover"]));
  });

  it("masks the matched bracket occurrence when the same text appears earlier", () => {
    const code = `const example = "[chapter_'_'counter(chapter)]"; className="string-set:[chapter_'_'counter(chapter)]"`;

    expect(tokens(code)).toContain("string-set:[chapter_'_'counter(chapter)]");
  });

  it("keeps a quoted empty `content:['']` whole (was shredded at the inner quotes)", () => {
    const t = tokens("<div class=\"content:[''] flex\">");
    expect(t).toContain("content:['']");
    expect(t).toContain("flex");
    expect(t).not.toContain("content:["); // no fragment
  });

  it('keeps a double-quoted `content:["hi"]` whole', () => {
    expect(tokens('content:["hi"] p:4')).toEqual(expect.arrayContaining(['content:["hi"]', "p:4"]));
  });

  it("keeps comma-separated quoted arbitrary values whole", () => {
    expect(tokens('font-family:["Inter","Arial"] p:4')).toEqual(['font-family:["Inter","Arial"]', "p:4"]);
    expect(tokens('[&]:font-family:["Inter","Arial"] p:4')).toEqual(['[&]:font-family:["Inter","Arial"]', "p:4"]);
  });

  it("keeps closing brackets and condition operators inside quoted arbitrary strings", () => {
    expect(tokens('content:["]@literal"]@hover flex')).toEqual(['content:["]@literal"]@hover', "flex"]);
  });

  it("keeps a `_`-spaced value whole", () => {
    expect(tokens("m:[1rem_2rem] flex")).toEqual(expect.arrayContaining(["m:[1rem_2rem]", "flex"]));
  });

  it("keeps a value with a literal interior `;` whole", () => {
    expect(tokens('content:[";"] flex')).toEqual(expect.arrayContaining(['content:[";"]', "flex"]));
  });

  it("keeps function values (`calc`, `repeat`) whole", () => {
    expect(splitCode("w:[calc(100%_-_1rem)] grid-cols:[repeat(3,_1fr)]")).toEqual(["w:[calc(100%_-_1rem)]", "grid-cols:[repeat(3,_1fr)]"]);
  });

  it("keeps long single-line arbitrary values whole", () => {
    const value = `bg-image:[url(data:image/svg+xml,${"x".repeat(180)})]`;

    expect(splitCode(`${value} p:4`)).toEqual([value, "p:4"]);
  });

  it("keeps an arbitrary-selector bracket token whole", () => {
    expect(splitCode("[&>li]:p:4")).toEqual(["[&>li]:p:4"]);
  });

  it("keeps boundary-free and boundary-bearing bracket tokens together", () => {
    expect(splitCode('m:[1px] grid:[repeat(3,1fr)] content:["hello world"] [&>li]:p:4')).toEqual(["m:[1px]", "grid:[repeat(3,1fr)]", 'content:["hello world"]', "[&>li]:p:4"]);
  });

  it("keeps escaped and Unicode whitespace inside arbitrary values", () => {
    expect(splitCode("m:[a\\ b] p:[a\u00a0b]")).toEqual(["m:[a\\ b]", "p:[a\u00a0b]"]);
  });

  it("does not mask arbitrary values across Unicode line separators", () => {
    expect(splitCode("m:[a\u2028b] p:4")).toEqual(["m:[a", "b]", "p:4"]);
    expect(splitCode("m:[a\u2029b] p:4")).toEqual(["m:[a", "b]", "p:4"]);
    expect(splitCode('content:["a\\\nb"] p:4')).toEqual(["content:[", "a", "b", "]", "p:4"]);
    expect(splitCode('content:["a\\\u2028b"] p:4')).toEqual(["content:[", "a", "b", "]", "p:4"]);
  });

  it("keeps nested quoted selectors and arbitrary values whole", () => {
    expect(splitCode('[&[data-x="y"]]:content:["a b"]')).toEqual(['[&[data-x="y"]]:content:["a b"]']);
  });

  it("keeps deeply nested boundary-free brackets on a linear-time path", () => {
    const depth = 256_000;
    const token = `m:[${"[".repeat(depth)}x${"]".repeat(depth)}]`;
    const startedAt = performance.now();

    expect(splitCode(token)).toEqual([token]);
    // The linear path completes in tens of milliseconds locally. A one-second
    // budget leaves ample CI headroom while catching the former quadratic scan.
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  it("keeps authored placeholders when an unmasked and a masked bracket coexist", () => {
    const bracket = "[1px]";
    const placeholder = `@teacss-skip-bracket-${hash(bracket)}`;

    expect(tokens(`${placeholder} m:${bracket} content:["hello world"]`)).toEqual([placeholder, `m:${bracket}`, 'content:["hello world"]']);
  });

  it("restores multiple distinct bracket tokens in one string", () => {
    const t = tokens('m:[1rem_2rem] content:["x"] w:[calc(100%_-_1rem)]');
    expect(t).toContain("m:[1rem_2rem]");
    expect(t).toContain('content:["x"]');
    expect(t).toContain("w:[calc(100%_-_1rem)]");
  });

  it("restores two identical bracket tokens (shared skip key)", () => {
    expect(tokens('content:[""] content:[""]')).toEqual(['content:[""]', 'content:[""]']);
  });

  it("does not restore placeholder-like text that already exists in the source", () => {
    const bracket = '["hi"]';
    const placeholder = `@teacss-skip-bracket-${hash(bracket)}`;

    expect(tokens(`${placeholder} content:${bracket}`)).toEqual([placeholder, `content:${bracket}`]);
  });

  it("does not corrupt a digit-bearing token adjacent to a bracket token", () => {
    // Regression guard: the restore must key on the skip flag, not bare digits,
    // so `m:2` is never mistaken for a masked index.
    expect(tokens('m:2 content:[""]')).toEqual(["m:2", 'content:[""]']);
  });

  it("leaves an unterminated `[` to the plain split path (degrades, no crash)", () => {
    expect(tokens("p:[unterminated flex")).toEqual(["p:[unterminated", "flex"]);
  });
});

describe("extractorSplit", () => {
  it("is named and delegates to splitCode", () => {
    expect(extractorSplit.name).toBe("@teacss/core/extractor-split");
    const out = extractorSplit.extract!({ code: 'content:[""] flex', id: "x.tsx" } as never) as string[];
    expect(out).toContain('content:[""]');
  });
});
