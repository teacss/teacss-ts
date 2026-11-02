import { describe, expect, it } from "bun:test";
import { cartesian, searchAttrContext, searchAttrKey, searchUsageBoundary } from "@teacss/autocomplete";

describe("searchUsageBoundary", () => {
  it("works", () => {
    expect(searchUsageBoundary("", 0)?.content).toMatchInlineSnapshot('""');

    expect(searchUsageBoundary('<div class="p-1 p-2', 14)?.content).toMatchInlineSnapshot('"p-1"');

    expect(searchUsageBoundary('<div :class="`p-1 p-2', 16, true)?.content).toMatchInlineSnapshot('"p-1"');

    expect(searchUsageBoundary("<div p-1 p-2>", 10)?.content).toMatchInlineSnapshot('"p-2"');

    expect(searchUsageBoundary(".a{ @apply p-2; }", 14)?.content).toMatchInlineSnapshot('"p-2"');

    // No attributify
    expect(searchUsageBoundary("<div p-1 p-2>", 10, false)?.content).toBe(undefined);
  });

  it("recognizes a class attribute with whitespace around the equals sign", () => {
    const content = '<div class = "p:4';

    expect(searchUsageBoundary(content, content.length, false)?.content).toEqual("p:4");
  });

  it("starts an unquoted class token after the equals sign", () => {
    const content = "<div class=p:";

    expect(searchUsageBoundary(content, content.length, false)).toEqual({
      content: "p:",
      start: 11,
      end: 13,
    });
  });

  it("recognizes case-insensitive unquoted HTML class attributes", () => {
    const content = "<div CLASS=p:";

    expect(searchUsageBoundary(content, content.length, false)).toEqual({
      content: "p:",
      start: 11,
      end: 13,
    });
  });

  it("uses the latest unquoted attribute assignment", () => {
    const content = "<div id=x class=p:";

    expect(searchUsageBoundary(content, content.length, false)).toEqual({
      content: "p:",
      start: 16,
      end: 18,
    });
  });

  it("recognizes @apply after a short CSS selector", () => {
    const content = ".a { @apply p:4";

    expect(searchUsageBoundary(content, content.length, false)?.content).toEqual("p:4");
  });
});

describe("searchAttrKey", () => {
  it("finds the attribute whose value contains the cursor", () => {
    const doubleQuoted = '<div class="p:4';
    const singleQuoted = "<div :class = 'p:4";
    const unquoted = '<div class="done" data-state=active';
    const repeatedEquals = "<div data=a=b";
    const closed = '<div class="done" ';

    expect(searchAttrKey(doubleQuoted, doubleQuoted.length)).toEqual("class");
    expect(searchAttrKey(singleQuoted, singleQuoted.length)).toEqual(":class");
    expect(searchAttrKey(unquoted, unquoted.length)).toEqual("data-state");
    expect(searchAttrKey(repeatedEquals, repeatedEquals.length)).toEqual("data=a");
    expect(searchAttrKey("<div id=x class=p:", 18)).toEqual("class");
    expect(searchAttrKey(closed, closed.length)).toEqual(undefined);
    expect(searchAttrKey('plain class="p:4', 17)).toEqual(undefined);
  });

  it("does not reuse assignments before an unfinished tag-like comparison", () => {
    const content = "<script>\nconst result = left<right";

    expect(searchAttrKey(content, content.length)).toEqual(undefined);
  });

  it("does not treat an operator comparison as the start of a later class assignment", () => {
    const content = 'const result=left<right\nconst className="p:';

    expect(searchAttrKey(content, content.length)).toEqual(undefined);
    expect(searchUsageBoundary(content, content.length, false)).toEqual(undefined);
  });

  it("does not treat spaced or astral-identifier comparisons as markup", () => {
    const spaced = 'const result=left <right\nconst className="p:';
    const astral = 'const result=𐐀<right\nconst className="p:';

    expect(searchAttrKey(spaced, spaced.length)).toEqual(undefined);
    expect(searchAttrKey(astral, astral.length)).toEqual(undefined);
  });

  it("survives JSX expression containers with arrows or comparisons in earlier props", () => {
    const arrow = '<div onClick={() => go()} className="p:';
    const comparison = '<div hidden={a > b} className="p:';
    const nested = '<div render={() => (<span data-x={1 > 0} />)} className="p:';

    expect(searchAttrKey(arrow, arrow.length)).toEqual("className");
    expect(searchUsageBoundary(arrow, arrow.length, false)?.content).toEqual("p:");
    expect(searchAttrKey(comparison, comparison.length)).toEqual("className");
    expect(searchUsageBoundary(comparison, comparison.length, false)?.content).toEqual("p:");
    expect(searchAttrKey(nested, nested.length)).toEqual("className");
  });

  it("recognizes markup after a return keyword or adjacent HTML text", () => {
    const jsx = 'return<div className="p:';
    const html = 'hello<div class="m:';

    expect(searchAttrKey(jsx, jsx.length)).toEqual("className");
    expect(searchUsageBoundary(jsx, jsx.length, false)?.content).toEqual("p:");
    expect(searchAttrKey(html, html.length)).toEqual("class");
    expect(searchUsageBoundary(html, html.length, false)?.content).toEqual("m:");
  });

  it("recognizes a JSX component after child text", () => {
    const content = '<div>hello<Component className="p:';

    expect(searchAttrKey(content, content.length)).toEqual("className");
    expect(searchUsageBoundary(content, content.length, false)?.content).toEqual("p:");
  });

  it("ignores tag-like text inside an earlier attribute value", () => {
    const content = '<div title="<span " className="p:';

    expect(searchAttrKey(content, content.length)).toEqual("className");
    expect(searchUsageBoundary(content, content.length, false)?.content).toEqual("p:");
  });

  it("keeps repeated less-than scanning linear", () => {
    const content = `${"<".repeat(100_000)}<div class="p:`;
    const startedAt = performance.now();

    expect(searchAttrKey(content, content.length)).toEqual("class");
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  }, 1_000);

  it("keeps unfinished long attribute names responsive", () => {
    const content = `<div ${"a".repeat(100_000)}`;

    expect(searchAttrKey(content, content.length)).toEqual(undefined);
  }, 1_000);
});

it("returns the active attribute value start for editor transformations", () => {
  const content = '<div class="p:4 d:flex';
  expect(searchAttrContext(content, content.length)).toEqual({ key: "class", valueStart: 12 });
});

it("cartesian", () => {
  const a = ["a", "b", "c"];
  const b = ["1", "2", "3"];
  // multiple
  expect(cartesian([a, b])).toEqual([
    ["a", "1"],
    ["a", "2"],
    ["a", "3"],
    ["b", "1"],
    ["b", "2"],
    ["b", "3"],
    ["c", "1"],
    ["c", "2"],
    ["c", "3"],
  ]);
  // single
  expect(cartesian([a])).toEqual([["a"], ["b"], ["c"]]);
});

describe("searchUsageBoundary class positions", () => {
  function boundary(content: string, marker: string) {
    const start = content.indexOf(marker);
    expect(start).toBeGreaterThanOrEqual(0);
    return searchUsageBoundary(content, start + marker.length, false)?.content;
  }

  it("completes every @apply and --at-apply operand", () => {
    expect(boundary(".a { @apply p:4 m:2 }", "m:")).toEqual("m:2");
    expect(boundary(".a { @apply p:4 bg-color:pri; }", "bg-color:pri")).toEqual("bg-color:pri");
    expect(boundary(".a {\n  @apply\n  p:4 m:2 }", "p:")).toEqual("p:4");
    expect(boundary(".a { @apply {p:4;m:2}@md bg-[a;b] d:flex }", "d:")).toEqual("d:flex");
    expect(boundary(".a { @apply {p:4;m:2}@md }", ";m")).toEqual("m:2");
    expect(boundary(".a { --at-apply: p:4 m:2; }", "m:")).toEqual("m:2");
    expect(boundary(".a { @apply 'p:4 bg-co'; }", "bg-co")).toEqual("bg-co");
    expect(boundary('.a {\n  @apply "p:4\n    m:";\n}', "m:")).toEqual("m:");
    expect(boundary("<style>.a { @apply p:4 m:</style>", "m:")).toEqual("m:");
  });

  it("stops at what ends the @apply statement", () => {
    expect(boundary(".a { @apply p:4; color: red }", "red")).toEqual(undefined);
    expect(boundary(".a { @apply p:4 } .b m:2", "m:")).toEqual(undefined);
    expect(boundary("<style>.a { @apply p:4</style><div m:2", "m:")).toEqual(undefined);
    expect(boundary(".a { --at-applyx: p:4 m:2; }", "m:")).toEqual(undefined);
    expect(boundary("x@apply p:4", "p:")).toEqual(undefined);
  });

  it("ignores @apply in comments and strings", () => {
    expect(boundary("/* @apply */\n.a { color: red; b }", "; b")).toEqual(undefined);
    expect(boundary('.a { content: "@apply"; b }', "; b")).toEqual(undefined);
    expect(boundary(".a { content: 'p:4 m:'; }", "m:")).toEqual(undefined);
  });

  it("completes strings inside a class expression", () => {
    expect(boundary('<div className={a > b ? "p:4" : ""}>', "p:")).toEqual("p:4");
    expect(boundary('<div className={cn("m:2", "x p:4")}>', "p:")).toEqual("p:4");
    expect(boundary("<div className={cn('m:2', ok && 'p:4')}>", "p:")).toEqual("p:4");
    expect(boundary('<div className={a => a === "x" ? "p:4" : ""}>', "p:")).toEqual("p:4");
    expect(boundary(`<div className={\`m:2 \${ok ? "p:4" : ""}\`}>`, "p:")).toEqual("p:4");
    expect(boundary(`<div className={\`m:2 \${ok ? 'x' : ''} p:4\`}>`, "p:")).toEqual("p:4");
    expect(boundary('<a class:list={["m:2", { "p:4": ok }]}>', "p:")).toEqual("p:4");
  });

  it("leaves code and other attributes alone", () => {
    expect(boundary("<div className={cn(m:2, p:4)}>", "p:")).toEqual(undefined);
    expect(boundary('<div className={cn("m:2", ok)}>', "ok")).toEqual(undefined);
    expect(boundary('<div className={"m:2"} title="p:4">', "p:")).toEqual(undefined);
    expect(boundary('<div onClick={() => go("p:4")}>', "p:")).toEqual(undefined);
    expect(boundary('<Card {...props} id="p:4">', "p:")).toEqual(undefined);
  });

  it("reads the class or group member under the cursor as the scanner splits it", () => {
    expect(boundary('<p class="p:@hover">', "p:")).toEqual("p:@hover");
    expect(boundary('<p class="p:4@>li">', "p:")).toEqual("p:4@>li");
    expect(boundary('<p class="p:[a;b] m:">', "p:[a")).toEqual("p:[a;b]");
    expect(boundary('<p class="{p:4;m:}@md">', ";m:")).toEqual("m:");
    expect(boundary('<p class="{p:4;m:}@md">', "{p")).toEqual("p:4");
    expect(boundary('<p class="{p:[{a}];m:2}@md">', "{p")).toEqual("p:[{a}]");
    expect(boundary('<p class="{p:4;m:}@md">', "}@m")).toEqual("@md");
  });
});
