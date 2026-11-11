import { describe, expect, it } from "bun:test";
import { hash } from "../utils/source";
import { defaultSplitRE, extractorSplit, splitCode } from "./split";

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

  it("is not affected when a caller recompiles the exported split regex", () => {
    const original = [defaultSplitRE.source, defaultSplitRE.flags] as const;
    let result: string[] | undefined;

    try {
      defaultSplitRE.compile("^never$", "g");
      result = splitCode("p:4 m:2");
    } finally {
      defaultSplitRE.compile(...original);
    }

    expect(result).toEqual(["p:4", "m:2"]);
  });
});

describe("splitCode — `{decl;decl}@cond` groups still expand", () => {
  it("distributes enclosing conditions to all nested group members in class strings", () => {
    expect(tokens('class="{{p:4;m:2}}@hover"')).toEqual(["class=", "p:4@hover", "m:2@hover"]);
    expect(tokens('<div class="{d:block;{p:4;m:2}@hover}@md"></div>')).toEqual(expect.arrayContaining(["d:block@md", "p:4@hover@md", "m:2@hover@md"]));
    expect(tokens("const classes = \"{{content:['a b;c'];p:4}@hover}@md\"")).toEqual(expect.arrayContaining(["content:['a b;c']@hover@md", "p:4@hover@md"]));
  });

  it("expands a brace group and distributes its trailing @cond", () => {
    expect(splitCode("{p:4;m:2}@hover")).toEqual(["p:4@hover", "m:2@hover"]);
  });

  it("keeps grouped conditions attached inside source comments", () => {
    expect(splitCode("/* {p:4;m:2}@hover */")).toEqual(["/*", "p:4@hover", "m:2@hover", "*/"]);
  });

  it("keeps bracket boundaries atomic while distributing a group condition", () => {
    expect(splitCode('{content:["a;b}"];m:[1px]}@hover')).toEqual(['content:["a;b}"]@hover', "m:[1px]@hover"]);
  });

  it("does not expand group-like braces inside an attached bracket literal", () => {
    expect(splitCode('content:["{a;b}"] p:4')).toEqual(['content:["{a;b}"]', "p:4"]);
  });

  it("does not expand or split group-like braces inside an attached function literal", () => {
    expect(splitCode("custom:fn({a;b}) p:4")).toEqual(["custom:fn({a;b})", "p:4"]);
    expect(splitCode('custom:fn("{a;b}") p:4')).toEqual(['custom:fn("{a;b}")', "p:4"]);
    expect(splitCode("custom:fn(x:[a b],{c;d}) p:4")).toEqual(["custom:fn(x:[a b],{c;d})", "p:4"]);
    expect(splitCode("custom:fn(x:[)]{a;b}) p:4")).toEqual(["custom:fn(x:[)]{a;b})", "p:4"]);
    expect(splitCode("custom:fn(x:[(]{a;b}) p:4")).toEqual(["custom:fn(x:[(]{a;b})", "p:4"]);
    expect(splitCode("custom:fn(x:[inner(])tail]{a;b}) p:4")).toEqual(["custom:fn(x:[inner(])tail]{a;b})", "p:4"]);
    expect(splitCode("custom:fn(a\\\r\n{b;c}) p:4")).toEqual(["custom:fn(a\\\r\n{b;c})", "p:4"]);
  });

  it("ignores closing delimiters inside CSS comments in attached literals", () => {
    expect(splitCode("custom:fn(/*)*/{a;b}) p:4")).toEqual(["custom:fn(/*)*/{a;b})", "p:4"]);
    expect(splitCode("x:[/*]*/{a;b}] p:4")).toEqual(["x:[/*]*/{a;b}]", "p:4"]);
  });

  it("keeps attached bracket literals in function arguments without relying on braces", () => {
    expect(splitCode("custom:fn(x:[a;b]) p:4")).toEqual(["custom:fn(x:[a;b])", "p:4"]);
    expect(splitCode("custom:fn(x:[a b]) p:4")).toEqual(["custom:fn(x:[a b])", "p:4"]);
  });

  it("protects an attached function after its containing TeaCSS group expands", () => {
    expect(splitCode("{custom:fn({a;b});p:4}@hover")).toEqual(["custom:fn({a;b})@hover", "p:4@hover"]);
    expect(splitCode('{custom:fn("x;{a;b}");p:4}@hover')).toEqual(['custom:fn("x;{a;b}")@hover', "p:4@hover"]);
  });

  it("expands a group nested in a group body instead of shredding the outer one", () => {
    expect(tokens('<div class="{p:4;{m:2}@hover}@md">')).toEqual(["<div", "class=", "p:4@md", "m:2@hover@md", ">"]);
    expect(tokens('const c = "{p:4;{m:2}@hover}@md";')).toEqual(["const", "c", "=", "p:4@md", "m:2@hover@md"]);
  });

  it("protects an attached literal exposed by a nested group's expansion", () => {
    expect(tokens('p:2 {p:4;{custom:fn("x;{a;b}")}@hover}@md')).toEqual(["p:2", "p:4@md", 'custom:fn("x;{a;b}")@hover@md']);
  });

  it("does not expand a group whose expansion passes the size limit", () => {
    const count = 12_000;
    const quadratic = `{${"a;".repeat(count)}}@${"x".repeat(count)}`;
    const code = `const a = "${quadratic} {p:4;m:2}@md";`;
    const found = tokens(code);
    expect(found.reduce((units, token) => units + token.length, 0)).toBeLessThanOrEqual(code.length * 4 + 1_048_576);
    expect(found).toContain("p:4@md");
    expect(found).toContain("m:2@md");
  });
});

describe("splitCode — bracket regions survive the split", () => {
  it("does not mask JavaScript arrays that contain class tokens", () => {
    expect(tokens('const classes = ["grid-columns:5", "grid-columns:6"]')).toEqual(expect.arrayContaining(["grid-columns:5", "grid-columns:6"]));
    expect(tokens(`const classes = ['content:["hi"]', 'p:4']`)).toEqual(expect.arrayContaining(['content:["hi"]', "p:4"]));
  });

  it("does not let a JavaScript regex character class absorb a later bracket literal", () => {
    const leadingClass = tokens('const pattern = /[[]/; const classes = "content:[a b] p:4"');
    const prefixedClass = tokens('const pattern = /prefix[[]/; const classes = "content:[c d] m:2"');

    expect(leadingClass.includes("content:[a b]")).toEqual(true);
    expect(leadingClass.includes("p:4")).toEqual(true);
    expect(prefixedClass.includes("content:[c d]")).toEqual(true);
    expect(prefixedClass.includes("m:2")).toEqual(true);
  });

  it("keeps tracking a host regex character class across split characters", () => {
    const spaceInRegex = tokens('const pattern = /x [ []/; const classes = "content:[e f] p:8"');
    const semicolonInRegex = tokens('const pattern = /x;[[]/; const classes = "content:[g h] m:4"');

    expect(spaceInRegex.includes("content:[e f]")).toEqual(true);
    expect(spaceInRegex.includes("p:8")).toEqual(true);
    expect(semicolonInRegex.includes("content:[g h]")).toEqual(true);
    expect(semicolonInRegex.includes("m:4")).toEqual(true);
  });

  it("recognizes host regex literals after control heads and instanceof", () => {
    const afterIf = tokens('if (ready) /x [ []/.test(value); const classes = "content:[if value] p:4"');
    const afterWhile = tokens('while (ready) /x;[[]/.test(value); const classes = "content:[while value] m:2"');
    const afterInstanceof = tokens('value instanceof /x [ []/; const classes = "content:[instance value] d:flex"');

    expect(afterIf.includes("content:[if value]")).toEqual(true);
    expect(afterIf.includes("p:4")).toEqual(true);
    expect(afterWhile.includes("content:[while value]")).toEqual(true);
    expect(afterWhile.includes("m:2")).toEqual(true);
    expect(afterInstanceof.includes("content:[instance value]")).toEqual(true);
    expect(afterInstanceof.includes("d:flex")).toEqual(true);
  });

  it("recognizes host regex literals after statement blocks and restricted statements", () => {
    const afterBlock = tokens('if (ready) {} /x [ []/.test(value); const classes = "content:[block value] p:4"');
    const afterBreak = tokens('while (ready) { break\n/x [ []/.test(value); } const classes = "content:[break value] m:2"');
    const afterDefault = tokens('export default /x [ []/; const classes = "content:[default value] d:flex"');

    expect(afterBlock.includes("content:[block value]")).toEqual(true);
    expect(afterBlock.includes("p:4")).toEqual(true);
    expect(afterBreak.includes("content:[break value]")).toEqual(true);
    expect(afterBreak.includes("m:2")).toEqual(true);
    expect(afterDefault.includes("content:[default value]")).toEqual(true);
    expect(afterDefault.includes("d:flex")).toEqual(true);
  });

  it("does not treat division after a call as a host regex literal", () => {
    const result = tokens('const ratio = foo() / classes["content:[division value]"] / divisor; const utility = "d:flex"');
    const afterObject = tokens('const ratio = {} / classes["content:[object division]"] / divisor; const utility = "m:2"');

    expect(result.includes("content:[division value]")).toEqual(true);
    expect(result.includes("d:flex")).toEqual(true);
    expect(afterObject.includes("content:[object division]")).toEqual(true);
    expect(afterObject.includes("m:2")).toEqual(true);
  });

  it("does not treat markup closing tags as host regex literals", () => {
    const html = extractorSplit.extract!({ code: '</div><div class="content:[a b] p:4"></div>', id: "x.html" } as never) as string[];
    const jsx = extractorSplit.extract!({ code: '</X><X className="content:[c d] m:2"/>', id: "x.jsx" } as never) as string[];

    expect(html.includes("content:[a b]")).toEqual(true);
    expect(html.includes("p:4")).toEqual(true);
    expect(jsx.includes("content:[c d]")).toEqual(true);
    expect(jsx.includes("m:2")).toEqual(true);
  });

  it("does not open a host regex literal at the end of a block comment", () => {
    const token = "outline-style:solid@[&:has(>[data-slot='a/b']:focus-visible)]";
    const cases = [
      `const f=(i)=>/* c */ a(i);const M=\`p:4 ${token}\`;const g={s:\`x/y\`};`,
      `const f=(i)=>/* @__PURE__ */ a(i);const M="p:4 ${token}";const g={s:"x/y"};`,
      `const v=/* c */a(i);const M=\`${token}\`;const g=\`x/y\`;`,
      `f(/* c */a,/* d */b);const M=\`${token}\`;const g=\`x/y\`;`,
      `function h(){return/* c */a}const M=\`${token}\`;const g=\`x/y\`;`,
    ];

    expect(cases.filter((code) => !tokens(code).includes(token))).toEqual([]);
  });

  it("does not mask compact object string arrays that contain class tokens", () => {
    expect(tokens('const variants = { active:["p:4", "m:2"] }')).toEqual(expect.arrayContaining(["p:4", "m:2"]));
    expect(tokens('const variants = { active:["d:flex"] }')).toEqual(expect.arrayContaining(["d:flex"]));
    expect(tokens(`const variants = { active:['content:["hi"]', 'p:4'] }`)).toEqual(expect.arrayContaining(['content:["hi"]', "p:4"]));
  });

  it("does not mask string arrays after quoted or computed object keys", () => {
    expect(tokens('const variants = {"active":["p:4", "m:2"]}')).toEqual(expect.arrayContaining(["p:4", "m:2"]));
    expect(tokens('const variants = {["active"]:["d:flex"]}')).toEqual(expect.arrayContaining(["d:flex"]));
  });

  it("does not mask string arrays after decimal numeric object keys", () => {
    expect(tokens('const variants = {1.5:["p:4", "m:2"]}')).toEqual(expect.arrayContaining(["p:4", "m:2"]));
    expect(tokens('const variants = {1_000.5:["d:flex"]}')).toEqual(expect.arrayContaining(["d:flex"]));
    expect(tokens('const variants = {1.5e1_0:["p:8"]}')).toEqual(expect.arrayContaining(["p:8"]));
  });

  it("does not mask string arrays after Unicode or regex computed object keys", () => {
    expect(tokens('const variants = {活跃:["p:4", "m:2"]}')).toEqual(expect.arrayContaining(["p:4", "m:2"]));
    expect(tokens('const variants = {𐐀:["d:flex"]}')).toEqual(expect.arrayContaining(["d:flex"]));
    expect(tokens('const variants = {[/]/]:["p:4", "m:2"]}')).toEqual(expect.arrayContaining(["p:4", "m:2"]));
    expect(tokens('const variants = {[/[/]/]:["d:flex"]}')).toEqual(expect.arrayContaining(["d:flex"]));
    expect(tokens('const variants = {[/\\]]/]:["d:flex"]}')).toEqual(expect.arrayContaining(["d:flex"]));
    expect(tokens('const variants = {[/\\[/]:["p:4"]}')).toEqual(expect.arrayContaining(["p:4"]));
    expect(tokens('const view=<div></div>;const variants={[/]/]:["p:4"]}')).toEqual(expect.arrayContaining(["p:4"]));
  });

  it("keeps generic computed object keys independent of JavaScript regex heuristics", () => {
    expect(tokens('const variants = {[𐐀 / values[0]]:["p:4"]}')).toEqual(expect.arrayContaining(["p:4"]));
    expect(tokens('const variants = {[count++ / values[0]]:["m:2"]}')).toEqual(expect.arrayContaining(["m:2"]));
  });

  it("keeps many computed object string arrays on a linear-time path", () => {
    const entries = 4_000;
    const source = `const variants={${'[0]:["p:4"],'.repeat(entries)}}`;
    const startedAt = performance.now();
    const result = tokens(source);

    expect(result.filter((token) => token === "p:4").length).toEqual(entries);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  it("keeps many unmatched attached functions on a linear-time path", () => {
    const source = "p:fn(".repeat(20_000);
    const startedAt = performance.now();
    const result = splitCode(source);

    expect(result.length).toEqual(1);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  it("recovers after an unmatched attached function and protects a later valid one", () => {
    expect(splitCode("broken:fn( valid:fn({a;b}) p:4")).toEqual(["broken:fn(", "valid:fn({a;b})", "p:4"]);
    expect(splitCode("broken:fn( p:4 custom:fn({a;b})")).toEqual(["broken:fn(", "p:4", "custom:fn({a;b})"]);
    expect(splitCode("broken:fn(\nvalid:fn({c;d}) m:2")).toEqual(["broken:fn(", "valid:fn({c;d})", "m:2"]);
  });

  it("recovers a later attached function after an unclosed quote or comment in an earlier token", () => {
    expect(splitCode(`broken:fn('unterminated custom:fn({a;b}) p:4`)).toEqual(["broken:fn(", "unterminated", "custom:fn({a;b})", "p:4"]);
    expect(splitCode(`broken:fn("unterminated custom:fn("{a;b}") p:4`)).toEqual(["broken:fn(", "unterminated", 'custom:fn("{a;b}")', "p:4"]);
    expect(splitCode(`broken:fn(/*unterminated custom:fn({a;b}) p:4`)).toEqual(["broken:fn(/*unterminated", "custom:fn({a;b})", "p:4"]);
  });

  it("keeps attached-function-shaped text inside a balanced quoted function literal", () => {
    expect(splitCode(`x:fn("hello custom:fn({a;b}) world") p:4`)).toEqual(['x:fn("hello custom:fn({a;b}) world")', "p:4"]);
    expect(splitCode(`x:fn(a "hello custom:fn({a;b}) world"{c;d}) p:4`)).toEqual(['x:fn(a "hello custom:fn({a;b}) world"{c;d})', "p:4"]);
  });

  it("recovers at a host-string boundary after an unmatched attached function", () => {
    const result = tokens("const bad=\"broken:fn(\"; const good='custom:fn({a;b}) p:4'");

    expect(result).toEqual(expect.arrayContaining(["broken:fn(", "custom:fn({a;b})", "p:4"]));
  });

  it("recovers from an unterminated single-line host quote at the next line", () => {
    const result = splitCode('const bad="unterminated\n<div class=\'custom:fn("{a;b}") p:4\'>');

    expect(result.includes('custom:fn("{a;b}")')).toEqual(true);
    expect(result.includes("p:4")).toEqual(true);
  });

  it("does not confuse selector-prefixed arbitrary declarations with computed object keys", () => {
    expect(tokens('[&]:content:["p:4"]')).toEqual(['[&]:content:["p:4"]']);
  });

  it("distributes grouped conditions inside compact object string arrays", () => {
    expect(tokens('const variants = { active:["{p:4;m:2}@hover"] }')).toEqual(expect.arrayContaining(["p:4@hover", "m:2@hover"]));
  });

  it("distributes grouped conditions inside JavaScript string arrays", () => {
    expect(tokens('const classes = ["{p:4;m:2}@hover"]')).toEqual(expect.arrayContaining(["p:4@hover", "m:2@hover"]));
  });

  it("distributes grouped conditions inside host function calls and JavaScript grouping", () => {
    expect(tokens('const fromCall = fn("{p:4;m:2}@hover")')).toEqual(expect.arrayContaining(["p:4@hover", "m:2@hover"]));
    expect(tokens('const grouped = ("{d:flex;d:grid}@hover")')).toEqual(expect.arrayContaining(["d:flex@hover", "d:grid@hover"]));
  });

  it("does not mask compact host object function values that contain native groups", () => {
    expect(tokens('const compact={active:fn("{p:4;m:2}@hover")}')).toEqual(expect.arrayContaining(["p:4@hover", "m:2@hover"]));
    expect(tokens('const spaced={ active:fn("{d:flex;d:grid}@hover")}')).toEqual(expect.arrayContaining(["d:flex@hover", "d:grid@hover"]));
    expect(tokens('call({active:fn("{m:2;p:4}@focus")})')).toEqual(expect.arrayContaining(["m:2@focus", "p:4@focus"]));
    expect(tokens("const templated={active:fn(`{i:block;i:none}@active`)}")).toEqual(expect.arrayContaining(["i:block@active", "i:none@active"]));
    expect(tokens('const later={first:0,active:fn("{p:2;m:1}@focus")}')).toEqual(expect.arrayContaining(["p:2@focus", "m:1@focus"]));
    expect(tokens('const branch=ready?active:fn("{d:none;d:block}@hover")')).toEqual(expect.arrayContaining(["d:none@hover", "d:block@hover"]));
    expect(tokens('const nested={active:fn({classes:["{p:1;m:1}@active"]})}')).toEqual(expect.arrayContaining(["p:1@active", "m:1@active"]));
  });

  it("does not mask mixed-expression host arrays that contain native groups", () => {
    expect(tokens('const cfg={active:[ok&&"{p:4;m:2}@hover"]}')).toEqual(expect.arrayContaining(["p:4@hover", "m:2@hover"]));
    expect(tokens('const cfg={first:0,active:[ok&&"{d:flex;d:grid}@focus"]}')).toEqual(expect.arrayContaining(["d:flex@focus", "d:grid@focus"]));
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

  it("does not read or write inherited numeric array accessors while splitting", () => {
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    let result: string[] | undefined;
    Object.defineProperty(Array.prototype, "0", {
      configurable: true,
      get() {
        return "polluted";
      },
      set() {},
    });
    try {
      result = splitCode('content:["a b"] p:4');
    } finally {
      if (previous === undefined) delete (Array.prototype as unknown as Record<string, unknown>)["0"];
      else Object.defineProperty(Array.prototype, "0", previous);
    }

    expect(result).toEqual(['content:["a b"]', "p:4"]);
  });
});

describe("extractorSplit", () => {
  it("is named and delegates to splitCode", () => {
    expect(extractorSplit.name).toBe("@teacss/core/extractor-split");
    const out = extractorSplit.extract!({ code: 'content:[""] flex', id: "x.tsx" } as never) as string[];
    expect(out).toContain('content:[""]');
  });

  it("extracts valid unquoted HTML class attributes", () => {
    const out = extractorSplit.extract!({ code: "<div class=p:4 CLASS=m:2 data-note=/*></div><div data-note=/* class=d:flex></div>", id: "x.html" } as never) as string[];

    expect(out).toEqual(expect.arrayContaining(["p:4", "m:2", "d:flex"]));
  });

  it("extracts an unquoted HTML class group with its distributed condition", () => {
    const out = extractorSplit.extract!({ code: "<div class={p:4;m:2}@hover></div>", id: "x.html" } as never) as string[];

    expect(out).toEqual(expect.arrayContaining(["p:4@hover", "m:2@hover"]));
    expect(out.includes("p:4")).toEqual(false);
    expect(out.includes("m:2")).toEqual(false);
    expect(out.includes("@hover")).toEqual(false);
  });

  it("keeps script and MDX attributes on the host-source path", () => {
    const tsx = extractorSplit.extract!({ code: '<X pattern={/{/} className="p:4"></X>', id: "x.tsx" } as never) as string[];
    const jsx = extractorSplit.extract!({ code: '<X child={<div></div>} className="m:2"></X>', id: "x.jsx?import" } as never) as string[];
    const invalidUnquoted = extractorSplit.extract!({ code: "<X class=p:4></X>", id: "x.tsx" } as never) as string[];
    const invalidTypeScript = extractorSplit.extract!({ code: "<X class=m:2></X>", id: "x.mts" } as never) as string[];
    const invalidMdx = extractorSplit.extract!({ code: "<X class=d:flex></X>", id: "x.mdx#source" } as never) as string[];

    expect(tsx.includes("p:4")).toEqual(true);
    expect(jsx.includes("m:2")).toEqual(true);
    expect(invalidUnquoted.includes("p:4")).toEqual(false);
    expect(invalidTypeScript.includes("m:2")).toEqual(false);
    expect(invalidMdx.includes("d:flex")).toEqual(false);
  });

  it("reads a block holding a regular expression in a script module, not a Svelte block", () => {
    for (const id of ["a.js", "a.mjs", "a.cjs"]) {
      const inFunction = extractorSplit.extract!({ code: 'function f(s){ if (s) {/a}/.test(s); return <i className="{p:3}@md"/>; }', id } as never) as string[];
      const inObject = extractorSplit.extract!({ code: 'const o = {/x}/g.source}; const el = <p className="{p:1}@md"/>', id } as never) as string[];
      expect(inFunction.includes("p:3@md")).toEqual(true);
      expect(inObject.includes("p:1@md")).toEqual(true);
    }
  });

  it("uses file-aware JSX policies without treating mixed documents as JSX-only", () => {
    const typescript = extractorSplit.extract!({ code: 'const x=<T>value; const classes="{stack-row}@hover"; // </T>\nconst y=1;', id: "x.ts" } as never) as string[];
    const tsx = extractorSplit.extract!({ code: 'const view=<X>"hello {stack-row}@hover</X>; const later="";', id: "x.tsx" } as never) as string[];
    const genericTsx = extractorSplit.extract!({
      code: 'const identity=<T extends object>(value:T)=>value; const classes="{p:4;m:2}@hover"; const fake="</T>";',
      id: "x.tsx",
    } as never) as string[];
    const jsx = extractorSplit.extract!({ code: "const view=<T extends object>(x)=>x {name}</T>;", id: "x.jsx" } as never) as string[];
    const mdx = extractorSplit.extract!({ code: "export const view=<T extends object>(x)=>x {name}</T>;", id: "x.mdx" } as never) as string[];
    const mixed = extractorSplit.extract!({ code: '<script lang="ts">const x=<T>value; const classes="{p:4;m:2}@hover"; const fake="</T>";</script>', id: "x.vue" } as never) as string[];

    expect(typescript.includes("stack-row@hover")).toEqual(true);
    expect(tsx.includes("stack-row@hover")).toEqual(false);
    expect(tsx.includes("stack-row")).toEqual(true);
    expect(genericTsx.includes("p:4@hover")).toEqual(true);
    expect(genericTsx.includes("m:2@hover")).toEqual(true);
    expect(genericTsx.includes("@hover")).toEqual(false);
    expect(jsx.includes("name</T>")).toEqual(false);
    expect(mdx.includes("name</T>")).toEqual(false);
    expect(mixed.includes("p:4@hover")).toEqual(true);
    expect(mixed.includes("m:2@hover")).toEqual(true);
    expect(mixed.includes("@hover")).toEqual(false);
  });

  it("does not confuse slash-prefixed unquoted attribute values with source comments", () => {
    const blockSlash = extractorSplit.extract!({ code: "<div data-note= /* class=p:4></div>", id: "x.html" } as never) as string[];
    const lineSlash = extractorSplit.extract!({ code: "<div data-note= // class=m:2></div>", id: "x.html" } as never) as string[];

    expect(blockSlash.includes("p:4")).toEqual(true);
    expect(lineSlash.includes("m:2")).toEqual(true);
  });

  it("does not treat suffixed attribute names as class attributes", () => {
    const out = extractorSplit.extract!({ code: "<div data-class=p:4 x-class=m:2></div>", id: "x.html" } as never) as string[];

    expect(out.includes("p:4")).toEqual(false);
    expect(out.includes("m:2")).toEqual(false);
  });

  it("does not treat class-like text inside another attribute or outside a tag as an unquoted class", () => {
    const inAttribute = extractorSplit.extract!({ code: '<div title="not class=p:4"></div>', id: "x.html" } as never) as string[];
    const outsideTag = extractorSplit.extract!({ code: 'const note = "not class=m:2"', id: "x.ts" } as never) as string[];
    const comparison = extractorSplit.extract!({ code: "const ok=left<right /* class=p:4 */ > 0", id: "x.ts" } as never) as string[];
    const unfinishedComparison = extractorSplit.extract!({ code: "const x=left<right\nclass=m:2", id: "x.ts" } as never) as string[];
    const closingTag = extractorSplit.extract!({ code: "</div class=p:4>", id: "x.html" } as never) as string[];

    expect(inAttribute.includes("p:4")).toEqual(false);
    expect(outsideTag.includes("m:2")).toEqual(false);
    expect(comparison.includes("p:4")).toEqual(false);
    expect(unfinishedComparison.includes("m:2")).toEqual(false);
    expect(closingTag.includes("p:4")).toEqual(false);
  });

  it("keeps mixed quoted and unquoted class tokens in source order", () => {
    const unquotedFirst = extractorSplit.extract!({ code: '<div class=p:4 class="m:2"></div>', id: "x.html" } as never) as string[];
    const quotedFirst = extractorSplit.extract!({ code: '<div class="m:2" class=p:4></div>', id: "x.html" } as never) as string[];

    expect(unquotedFirst.filter((token) => token === "p:4" || token === "m:2")).toEqual(["p:4", "m:2"]);
    expect(quotedFirst.filter((token) => token === "p:4" || token === "m:2")).toEqual(["m:2", "p:4"]);
  });

  it("normalizes unquoted class attributes without inherited numeric array accessors", () => {
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    let result: string[] | undefined;
    Object.defineProperty(Array.prototype, "0", {
      configurable: true,
      get() {
        return "polluted";
      },
      set() {},
    });
    try {
      result = extractorSplit.extract!({ code: "<div class=p:4></div>", id: "x.html" } as never) as string[];
    } finally {
      if (previous === undefined) delete (Array.prototype as unknown as Record<string, unknown>)["0"];
      else Object.defineProperty(Array.prototype, "0", previous);
    }

    expect(result?.includes("p:4")).toEqual(true);
  });
});
