import { describe, expect, it } from "bun:test";
import { collapseVariantGroup, expandVariantGroup, makeRegexClassGroup, parseVariantGroup } from "@teacss/core";

describe("variant-group", () => {
  it("does not construct discarded regexes on warmed separator-cache hits", () => {
    expandVariantGroup("tone:(red blue)", [":"]);
    const nativeRegExp = globalThis.RegExp;
    let constructions = 0;
    let expanded = "";
    let plain = "";
    try {
      globalThis.RegExp = new Proxy(nativeRegExp, {
        construct(target, args, newTarget) {
          constructions++;
          return Reflect.construct(target, args, newTarget);
        },
      });
      expanded = expandVariantGroup("tone:(red blue)", [":"]);
      plain = expandVariantGroup("p:4 m:2", [":"]);
    } finally {
      globalThis.RegExp = nativeRegExp;
    }

    expect(expanded).toEqual("tone:red tone:blue");
    expect(plain).toEqual("p:4 m:2");
    expect(constructions).toEqual(0);
  });

  it("basic", async () => {
    expect(expandVariantGroup("")).toEqual("");
    expect(expandVariantGroup("a b c")).toEqual("a b c");
    expect(expandVariantGroup("a:b:c")).toEqual("a:b:c");
    expect(expandVariantGroup("hello a:(b c) c:(a:b d)")).toEqual("hello a:b a:c c:a:b c:d");
  });

  it("hoist-important", async () => {
    expect(expandVariantGroup("b:c:d:(!a z)")).toEqual("!b:c:d:a b:c:d:z");
  });

  it("dash separator", async () => {
    expect(expandVariantGroup("a-(b c) c-(a:b d)")).toEqual("a-b a-c c-a:b c-d");
  });

  it("treats configured regex characters as literal separators", () => {
    expect(expandVariantGroup("dark.(a b)", ["."])).toEqual("dark.a dark.b");
    expect(expandVariantGroup("darkX(a b)", ["."])).toEqual("darkX(a b)");
    expect(expandVariantGroup("dark*(a b)", ["*"])).toEqual("dark*a dark*b");
  });

  it("matches a multi-character separator before its prefix", () => {
    expect(expandVariantGroup("dark::(a b)", [":", "::"])).toEqual("dark::a dark::b");
  });

  it("does not expose the mutable regex instance used by later expansions", () => {
    const exposed = makeRegexClassGroup();
    exposed.compile("^never$", "g");
    Object.defineProperty(exposed, "exec", {
      configurable: true,
      value: () => null,
      writable: true,
    });

    const fresh = makeRegexClassGroup();

    expect(fresh.source).not.toEqual("^never$");
    expect(Object.hasOwn(fresh, "exec")).toEqual(false);
    expect(expandVariantGroup("hover:(p:4 m:2)")).toEqual("hover:p:4 hover:m:2");
  });

  it("ignores inherited separators in sparse arrays", () => {
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    const separators = new Array<string>(1);
    let expanded = "";
    let changed = true;

    try {
      Object.defineProperty(Array.prototype, "0", {
        configurable: true,
        value: ":",
        writable: true,
      });
      expanded = expandVariantGroup("hover:(p:4 m:2)", separators);
      changed = parseVariantGroup("hover:(p:4 m:2)", separators).hasChanged;
    } finally {
      if (previous) Object.defineProperty(Array.prototype, "0", previous);
      else delete (Array.prototype as unknown as Record<number, unknown>)[0];
    }

    expect(expanded).toEqual("hover:(p:4 m:2)");
    expect(changed).toEqual(false);
  });

  it("snapshots stateful separator values once before caching", () => {
    const separators = new Array<string>(1);
    let reads = 0;
    Object.defineProperty(separators, "0", {
      get() {
        reads++;
        return reads === 1 ? ":" : "-";
      },
    });

    const stateful = expandVariantGroup("hover:(p:4 m:2)", separators);
    const ordinary = expandVariantGroup("hover:(p:4 m:2)", [":"]);

    expect(stateful).toEqual("hover:p:4 hover:m:2");
    expect(ordinary).toEqual("hover:p:4 hover:m:2");
    expect(reads).toEqual(1);
  });

  it("does not expand using an inherited separator exposed by an earlier getter", () => {
    const separators = ["-", ":"];
    const prototype = ["-", ":"];
    Object.setPrototypeOf(separators, prototype);
    Object.defineProperty(separators, "0", {
      get() {
        delete separators[1];
        return "-";
      },
    });

    expect(expandVariantGroup("hover:(p:4 m:2) focus-(a b)", separators)).toEqual("hover:(p:4 m:2) focus-a focus-b");
  });

  it("does not compile an inherited separator exposed during its snapshot", () => {
    const separators = ["-", ":"];
    const prototype = ["-", ":"];
    Object.setPrototypeOf(separators, prototype);
    Object.defineProperty(separators, "0", {
      get() {
        delete separators[1];
        return "-";
      },
    });

    const matcher = makeRegexClassGroup(separators);

    expect(matcher.test("hover:(p:4 m:2)")).toEqual(false);
    expect(matcher.test("focus-(a b)")).toEqual(true);
  });

  it("tilde symbol", () => {
    expect(expandVariantGroup("a-(~ b c)")).toEqual("a a-b a-c");
  });

  it("nested", () => {
    expect(expandVariantGroup("a-(b c-(d e f))")).toEqual("a-b a-c-d a-c-e a-c-f");
  });

  it("expands a group that starts inside a token of an outer group before the outer group", () => {
    const cases = [
      ["a-(.b-(c))", "a-.b-c"],
      ["hover:(?b:(c))", "hover:?b:c"],
      ["a-(x .b-(c))", "a-x a-.b-c"],
      ["a-(.b-(c d))", "a-.b-c a-b-d"],
      ["a-(.b-(c).d-(e))", "a-.b-c.d-e"],
      ["a:(.b:(.c:(d)))", "a:.b:.c:d"],
      // A token that starts with a group keeps only that group.
      ["a-(b-(c)x)", "a-b-c"],
      ["a-(b-(c).d-(e))", "a-b-c"],
    ];

    expect(cases.map(([input]) => expandVariantGroup(input))).toEqual(cases.map(([, expected]) => expected));
  });

  it("reports whether any variant group was expanded", () => {
    expect(parseVariantGroup("a b c").hasChanged).toEqual(false);
    expect(parseVariantGroup("a:(b c)").hasChanged).toEqual(true);
    expect(parseVariantGroup("a-(b c-(d e))").hasChanged).toEqual(true);
    expect(parseVariantGroup("a-(b c-(d e))", ["-", ":"], 1).hasChanged).toEqual(true);
  });

  it("does not expand groups when the depth limit is non-positive", () => {
    const source = "a-(b c-(d e))";

    expect(expandVariantGroup(source, ["-", ":"], 0)).toEqual(source);
    expect(expandVariantGroup(source, ["-", ":"], -1)).toEqual(source);
  });

  it("leaves a long source without a group opening unchanged", () => {
    const source = "ordinary-class ".repeat(1_024);

    expect(expandVariantGroup(source)).toEqual(source);
  });

  it("leaves a long source whose only group opening is inside a bracket literal unchanged", () => {
    const source = `${"ordinary-class".repeat(1_024)} content:[ignored:(inside)]`;

    expect(expandVariantGroup(source)).toEqual(source);
  });

  it("keeps independent groups in source order when an earlier group is nested", () => {
    expect(expandVariantGroup("a-(b c-(d e)) x-(y z)")).toEqual("a-b a-c-d a-c-e x-y x-z");
  });

  it("keeps nested annotations at their original UTF-16 source offsets", () => {
    const source = '😀 a:(p:4 b:(m:2)) x:(content:["hello world"])';
    const result = parseVariantGroup(source);

    expect(result.expanded).toEqual('😀 a:p:4 a:b:m:2 x:content:["hello world"]');
    expect([...result.groupsByOffset]).toEqual([
      [
        source.indexOf("a:"),
        {
          length: "a:(p:4 b:(m:2))".length,
          items: [
            { offset: source.indexOf("p:4"), length: 3, className: "a:p:4" },
            { offset: source.indexOf("m:2"), length: 3, className: "a:b:m:2" },
          ],
        },
      ],
      [
        source.indexOf("x:"),
        {
          length: 'x:(content:["hello world"])'.length,
          items: [{ offset: source.indexOf("content:"), length: 'content:["hello world"]'.length, className: 'x:content:["hello world"]' }],
        },
      ],
    ]);
  });

  it("reports only expanded inner annotations when the depth limit leaves an outer group intact", () => {
    const source = "a:(p:4 b:(m:2))";
    const result = parseVariantGroup(source, [":"], 1);

    expect(result.expanded).toEqual("a:(p:4 b:m:2)");
    expect([...result.groupsByOffset]).toEqual([
      [
        source.indexOf("b:"),
        {
          length: "b:(m:2)".length,
          items: [{ offset: source.indexOf("m:2"), length: 3, className: "b:m:2" }],
        },
      ],
    ]);
  });

  it("masks brackets as teacss-rs does", () => {
    const cases = [
      // A top-level quote is tracked: a bracket inside it is not an attached value.
      ['":[a-(b c)]"', '":[a-b a-c]"'],
      ['":[p:(4 2)]"', '":[p:4 p:2]"'],
      ['"@[a-(b c)]"', '"@[a-b a-c]"'],
      ['"key:[a-(b c)]"', '"key:[a-b a-c]"'],
      // A bracket holding an attached value is masked whole.
      ["[:[a-(b c)] e-(f g)]", "[:[a-(b c)] e-(f g)]"],
      ["[@[a-(b c)] e-(f g)]", "[@[a-(b c)] e-(f g)]"],
      ['[: ["x", b-(c-(d))]]', '[: ["x", b-(c-(d))]]'],
      // An unattached bracket is masked once a group sits inside it.
      ['key: ["x", b-(c-(d))]', 'key: ["x", b-(c-(d))]'],
      ["a:(p: [[a-(b)]])", "a:p: a:[[a-(b)]]"],
      ["a:(.5: [[a-(b)]])", "a:.5: a:[[a-(b)]]"],
      // A bracket followed by a separator is not attached, so a group inside it expands.
      ["[a-(a)]:(b:(c))", "[a-a]:b:c"],
    ];

    expect(cases.map(([input]) => expandVariantGroup(input))).toEqual(cases.map(([, expected]) => expected));
  });

  it("spaces", () => {
    expect(expandVariantGroup("a-( ~ b c )")).toEqual("a a-b a-c");
  });

  it("square bracket", async () => {
    expect(expandVariantGroup("b:[&:not(c)]:d:(!a z)")).toEqual("!b:[&:not(c)]:d:a b:[&:not(c)]:d:z");
  });

  it("square bracket case2", async () => {
    expect(expandVariantGroup("[&]:(a-b c-d)")).toEqual("[&]:a-b [&]:c-d");
  });

  it("preserves bracket-literal whitespace while expanding a group", () => {
    expect(expandVariantGroup('a:(content:["hello world"] p:4)')).toEqual('a:content:["hello world"] a:p:4');
  });

  it("preserves nested bracket literals while expanding a group", () => {
    expect(expandVariantGroup("a:(x:[func([a_b])] p:4)")).toEqual("a:x:[func([a_b])] a:p:4");
    expect(expandVariantGroup("a:(p:4@[.foo_[data-x=a]] m:2)")).toEqual("a:p:4@[.foo_[data-x=a]] a:m:2");
    expect(expandVariantGroup('a:(content:["close ] here"] p:4)')).toEqual('a:content:["close ] here"] a:p:4');
    expect(expandVariantGroup(String.raw`a:(content:[close\]_here] p:4)`)).toEqual(String.raw`a:content:[close\]_here] a:p:4`);
  });

  it("preserves nested bracket literals when expanding an entire source string", () => {
    expect(expandVariantGroup('const classes = "a:(x:[func([a_b])] p:4)";')).toEqual('const classes = "a:x:[func([a_b])] a:p:4";');
  });

  it("does not let an apostrophe in a source comment hide a later bracket literal", () => {
    expect(expandVariantGroup(`// it's a class\nconst classes = "a:(x:[func([a_b])] p:4)";`)).toEqual(`// it's a class\nconst classes = "a:x:[func([a_b])] a:p:4";`);
  });

  it("preserves a nested bracket selector inside a host string", () => {
    expect(expandVariantGroup('const classes = "[.foo_[data-x=a]]:(p:4 m:2)";')).toEqual('const classes = "[.foo_[data-x=a]]:p:4 [.foo_[data-x=a]]:m:2";');
    expect(expandVariantGroup('const classes = ["[.foo_[data-x=a]]:(p:4 m:2)"];')).toEqual('const classes = ["[.foo_[data-x=a]]:p:4 [.foo_[data-x=a]]:m:2"];');
    expect(expandVariantGroup('const classes = {active:["[.foo_[data-x=a]]:(p:4 m:2)"]};')).toEqual('const classes = {active:["[.foo_[data-x=a]]:p:4 [.foo_[data-x=a]]:m:2"]};');
    expect(expandVariantGroup('const classes=["[.foo_[data-x=a]]:(p:4 m:2)"];')).toEqual('const classes=["[.foo_[data-x=a]]:p:4 [.foo_[data-x=a]]:m:2"];');
    expect(expandVariantGroup('["[.foo_[data-x=a]]:(p:4 m:2)"]')).toEqual('["[.foo_[data-x=a]]:p:4 [.foo_[data-x=a]]:m:2"]');
    expect(expandVariantGroup("const classes = [`prefix [ [.foo_[x]]:(p:4 m:2)`];")).toEqual("const classes = [`prefix [ [.foo_[x]]:p:4 [.foo_[x]]:m:2`];");
    expect(expandVariantGroup('const classes=ready?["[.foo_[x]]:(p:4 m:2)"]:[];')).toEqual('const classes=ready?["[.foo_[x]]:p:4 [.foo_[x]]:m:2"]:[];');
  });

  it("does not mask host-language arrays or later groups after an unclosed bracket", () => {
    expect(expandVariantGroup('const classes = ["a:(p:4 m:2)"];')).toEqual('const classes = ["a:p:4 a:m:2"];');
    expect(expandVariantGroup('const classes = {active:["a:(x:[func([a_b])] p:4)"]};')).toEqual('const classes = {active:["a:x:[func([a_b])] a:p:4"]};');
    expect(expandVariantGroup('const classes = ["a:(x:[func([a_b])] p:4)"')).toEqual('const classes = ["a:x:[func([a_b])] a:p:4"');
    expect(expandVariantGroup('const classes = ["[.foo_[data-x=a]]:(p:4 m:2)"')).toEqual('const classes = ["[.foo_[data-x=a]]:p:4 [.foo_[data-x=a]]:m:2"');
    expect(expandVariantGroup('const classes = {active:["[.foo_[data-x=a]]:(p:4 m:2)"')).toEqual('const classes = {active:["[.foo_[data-x=a]]:p:4 [.foo_[data-x=a]]:m:2"');
    expect(expandVariantGroup("[ broken a:(p:4 m:2)")).toEqual("[ broken a:p:4 a:m:2");
  });

  it("does not read a masked bracket as a dollar separator", () => {
    expect(expandVariantGroup('x = "a[(b c)"', ["$", ":"])).toEqual('x = "a[(b c)"');
    expect(expandVariantGroup('"a[(b c)', ["$"])).toEqual('"a[(b c)');
    expect(expandVariantGroup("a$(b c) x:[y]", ["$", ":"])).toEqual("a$b a$c x:[y]");
  });

  it("treats dollar signs in prefixes and separators as literal text", () => {
    expect(expandVariantGroup("x$(a b)", ["$"])).toEqual("x$a x$b");
    expect(expandVariantGroup('[data-x="$&"]:(p:4 m:2)')).toEqual('[data-x="$&"]:p:4 [data-x="$&"]:m:2');
  });

  it("asterisk with tilde", async () => {
    // `*` is the children variant shorthand (issue: #5099)
    expect(expandVariantGroup("*:(~ a-b)")).toEqual("*:~ *:a-b");
  });

  it("expand with space", async () => {
    const shortcut = "  a:(b:(c-d d-c)) ";
    expect(expandVariantGroup(shortcut)).toEqual("  a:b:c-d a:b:d-c ");
    expect(expandVariantGroup(shortcut.trim()).split(/\s+/g)).toMatchInlineSnapshot(`
      [
        "a:b:c-d",
        "a:b:d-c",
      ]
    `);
  });

  it("expand @", async () => {
    expect(expandVariantGroup("@a:(c-d d-c)")).toEqual("@a:c-d @a:d-c");
    expect(expandVariantGroup("!@a:(c-d d-c)")).toEqual("!@a:c-d !@a:d-c");
  });

  it("inlucde ?", async () => {
    expect(expandVariantGroup("a:(b?c d)")).toEqual("a:b?c a:d");
  });

  it("include []", async () => {
    expect(expandVariantGroup("a:(b-[c] d)")).toEqual("a:b-[c] a:d");
    expect(expandVariantGroup("a:(b-[c] d-[e])")).toEqual("a:b-[c] a:d-[e]");
    expect(expandVariantGroup("a:(b-[c]=d)")).toEqual("a:(b-[c]=d)");
    expect(expandVariantGroup("a:(b-[c]=d e[f])")).toEqual("a:(b-[c]=d e[f])");
  });
});

describe("collapse-variant-group", () => {
  it("does not collapse using an inherited prefix exposed by an earlier getter", () => {
    const prefixes = ["a:", "long:"];
    const prototype = ["a:", "long:"];
    Object.setPrototypeOf(prefixes, prototype);
    Object.defineProperty(prefixes, "0", {
      get() {
        delete prefixes[1];
        return "a:";
      },
    });

    expect(collapseVariantGroup("a:b a:c long:d long:e", prefixes)).toEqual("a:(b c) long:d long:e");
  });

  it("basic", async () => {
    expect(collapseVariantGroup("", [])).toEqual("");
    expect(collapseVariantGroup("a:b:c a:c:b", [])).toEqual("a:b:c a:c:b");
    expect(collapseVariantGroup("hello a:b a:c middle c:a:b c:d a:d", ["a:", "c:"])).toEqual("hello a:(b c d) middle c:(a:b d)");
  });

  it("does not reorder the caller's prefix list", () => {
    const prefixes = ["a:", "long:"];

    collapseVariantGroup("a:b long:c", prefixes);

    expect(prefixes).toEqual(["a:", "long:"]);
  });

  it("preserves bracket-literal whitespace while collapsing a group", () => {
    expect(collapseVariantGroup('a:content:["hello world"] a:p:4', ["a:"])).toEqual('a:(content:["hello world"] p:4)');
    expect(collapseVariantGroup('  a:content:["hello world"] a:p:4  ', ["a:"])).toEqual(' a:(content:["hello world"] p:4) ');
  });
});
