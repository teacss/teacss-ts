import { describe, expect, it } from "bun:test";
import { parse, walk } from "css-tree";
import { assertMatched, assertMerge, assertRule, testerPromise } from "../../tests/testers";

describe("theme variables", () => {
  assertRule("m:$gap", ".m\\:\\$gap{margin:var(--gap);}");
  assertRule("p:$my-var", ".p\\:\\$my-var{padding:var(--my-var);}");

  assertRule("$size:2.5rem", ".\\$size\\:2\\.5rem{--size:2.5rem;}");
  assertRule("$gap:1rem", ".\\$gap\\:1rem{--gap:1rem;}");
  assertRule("$color-card-red:#f00", ".\\$color-card-red\\:\\#f00{--color-card-red:#f00;}");

  assertRule("$x:var(--y)", ".\\$x\\:var\\(--y\\){--x:var(--y);}");
  assertRule("$x:$y", ".\\$x\\:\\$y{--x:var(--y);}");
  assertRule("$x:$y|1rem", ".\\$x\\:\\$y\\|1rem{--x:var(--y, 1rem);}");
  assertRule("$x:$y,1rem", "");
  assertRule("$shadow:[0_0_4px_red]", ".\\$shadow\\:\\[0_0_4px_red\\]{--shadow:0 0 4px red;}");
  assertRule("$x:foo_bar", ".\\$x\\:foo_bar{--x:foo_bar;}");
  assertRule(["$x:x_url(a(b);c:d)"], ".\\$x\\:x_url\\(a\\(b\\)\\;c\\:d\\){--x:x_url(a(b);c:d);}");
  assertRule("$x:[{a;b}]", ".\\$x\\:\\[\\{a\\;b\\}\\]{--x:{a;b};}");
  assertRule(["$x:f([a;b])"], ".\\$x\\:f\\(\\[a\\;b\\]\\){--x:f([a;b]);}");
  assertRule("$x:[[a;b]]", ".\\$x\\:\\[\\[a\\;b\\]\\]{--x:[a;b];}");
  assertMatched("$x:red/* w:4", ["w:4"]);
  assertMatched("$x:[a;b] w:4", ["w:4"]);
  it("rejects complete tokens with unsafe fallback or raw values", async () => {
    const tester = await testerPromise;
    await tester.assertMatched(["$x:$y|bad;value", "w:4"], ["w:4"]);
    await tester.assertMatched(["$x:quoted:bad;value", "w:4"], ["w:4"]);
  });

  it("cannot add declarations or swallow following rules through malformed values", async () => {
    const tester = await testerPromise;
    const invalid = [
      "$x:red/*",
      "$x:0}body{display:none",
      "$x:[a;b]",
      "$x:$y|bad;value",
      "$x:[var(--y)",
      '$x:plain"oops',
      "font-palette:[x;display:none]",
      "font-palette:[x}body{color:red]",
      "$x:url(a(b);display:none;--y:)",
      "$x:[url(a/*)*/;display:none;--y:)]",
      "$x:[x_url(a(b);display:none;--y:)]",
      String.raw`$x:[\75rl(a(b);display:none;--y:)]`,
      "$x:$y|url(a(b);display:none;--y:)",
      "font-palette:[url(a(b);display:none;--y:)]",
    ];
    for (const token of invalid) {
      for (const input of [[token, "w:4"], `${token} w:4`]) {
        const { css, matched } = await tester.generate(input);
        if (Array.isArray(input)) expect([...matched]).toEqual(["w:4"]);
        else expect(matched.has("w:4")).toEqual(true);
        const declarations: string[] = [];
        let rules = 0;
        walk(parse(css), (node) => {
          if (node.type === "Declaration") declarations.push(node.property);
          if (node.type === "Rule") rules++;
        });
        // Source scanning can retain a safe prefix before a raw delimiter.
        // Every emitted rule must still contain exactly its own declaration.
        expect(declarations.filter((property) => property !== "--x")).toEqual(["width"]);
        expect(rules).toEqual(declarations.length);
      }
    }
  });

  assertMerge(["m:$gap", "m:$my-var"], "m:$my-var");
  assertMerge(["p:$my-var", "p:$gap"], "p:$gap");
  assertMerge(["$gap:1rem", "$gap:2rem"], "$gap:2rem");
  assertMerge(["$x:var(--y)", "$x:$y"], "$x:$y");
  assertMerge(["$gap:1rem!", "$gap:2rem"], "$gap:1rem!");
  assertMerge(["$gap:1rem@hover", "$gap:2rem"], "$gap:1rem@hover $gap:2rem");
  assertMerge(["$gap:1rem@hover", "$gap:2rem@hover"], "$gap:2rem@hover");
  assertMerge(["$size:2.5rem", "$gap:1rem", "$color-card-red:#f00"], "$size:2.5rem $gap:1rem $color-card-red:#f00");
});
