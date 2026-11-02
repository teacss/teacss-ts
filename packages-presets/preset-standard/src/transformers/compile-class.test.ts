import { describe, expect, it } from "bun:test";
import { createGenerator, expandVariantGroup, type TeacssGenerator, type TeacssPluginContext } from "@teacss/core";
import MagicString from "magic-string";
import { presetStandard } from "../index";
import transformerCompileClass, { type CompileClassOptions } from "./compile-class";

// This transformer registers compiled classes by mutating a TypeScript generator's
// config.shortcuts; the Rust engine runs its own compile-class transform instead.
const makeGen = () => createGenerator({ presets: [presetStandard()] });

type Shortcut = [string, string, { layer?: string }?];

/** Run the transformer over `code`; returns the rewritten source + the side effects. */
async function run(code: string, options?: CompileClassOptions, shared?: { generator: TeacssGenerator; tokens: Set<string>; transformer?: ReturnType<typeof transformerCompileClass>; id?: string }) {
  const generator = shared?.generator ?? (await makeGen());
  const tokens = shared?.tokens ?? new Set<string>();
  const s = new MagicString(code);
  let invalidated = false;
  const ctx = { generator, tokens, invalidate: () => (invalidated = true) } as unknown as TeacssPluginContext;
  await (shared?.transformer ?? transformerCompileClass(options)).transform(s, shared?.id ?? "input.tsx", ctx);
  return { out: s.toString(), shortcuts: generator.config.shortcuts as Shortcut[], tokens, invalidated, generator };
}

/** The compiled class name from rewritten output (e.g. `css-1a2b3c`). */
const compiledName = (out: string) => out.match(/css-[\w-]+/)?.[0];

describe("transformerCompileClass — shape", () => {
  it("is a pre-enforced source transformer named @teacss/transformer-compile-class", () => {
    const t = transformerCompileClass();
    expect(t.name).toBe("@teacss/transformer-compile-class");
    expect(t.enforce).toBe("pre");
    expect(typeof t.transform).toBe("function");
  });
});

describe("transformerCompileClass — basic compile (`:css:`)", () => {
  it("replaces `:css: tokens` with a hashed `css-…` class and registers it as a shortcut", async () => {
    const { out, shortcuts, tokens, invalidated } = await run('<div class=":css: d:flex p:4">');

    const name = compiledName(out)!;
    expect(name).toMatch(/^css-[0-9a-z]{6}$/); // 6-char base36 hash
    expect(out).toBe(`<div class="${name}">`); // quotes preserved, trigger gone
    expect(out).not.toContain("@apply");
    expect(out).not.toContain(":css:");
    expect(shortcuts.find((s) => s[0] === name)?.[1]).toBe("d:flex p:4"); // shortcut body = the tokens
    expect(tokens.has(name)).toBe(true); // token registered for generation
    expect(invalidated).toBe(true); // regeneration triggered
  });

  it("the compiled class actually generates the underlying utilities' CSS", async () => {
    const { out, generator } = await run('<div class=":css: d:flex p:4 bg-color:red-500">');
    const name = compiledName(out)!;

    const css = (await generator.generate(name, { preflights: false })).css;
    expect(css).toContain(`.${name}`);
    expect(css).toContain("display:flex");
    expect(css).toContain("padding:");
    expect(css).toContain("background-color:");
  });

  it("preserves the original quote character", async () => {
    const single = await run("<div class=':css: d:flex'>");
    expect(single.out).toMatch(/^<div class='css-[0-9a-z]{6}'>$/);
  });

  it("does not treat an escaped double quote as the host string boundary", async () => {
    const { out, shortcuts } = await run('const classes = ":css: content:[\\"hello\\"] p:4";');
    const name = compiledName(out)!;

    expect(out).toEqual(`const classes = "${name}";`);
    expect(shortcuts.find((shortcut) => shortcut[0] === name)?.[1]).toEqual('content:["hello"] p:4');
  });

  it("does not treat an escaped single quote as the host string boundary", async () => {
    const { out, shortcuts } = await run("const classes = ':css: content:[\\'hello\\'] p:4';");
    const name = compiledName(out)!;

    expect(out).toEqual(`const classes = '${name}';`);
    expect(shortcuts.find((shortcut) => shortcut[0] === name)?.[1]).toEqual("content:['hello'] p:4");
  });

  it("does not treat an escaped backtick as the host string boundary", async () => {
    const { out, shortcuts } = await run("const classes = `:css: content:[\\`hello\\`] p:4`;");
    const name = compiledName(out)!;

    expect(out).toEqual(`const classes = \`${name}\`;`);
    expect(shortcuts.find((shortcut) => shortcut[0] === name)?.[1]).toEqual("content:[`hello`] p:4");
  });

  it("does not start the default trigger at an escaped host-string quote", async () => {
    const source = 'const classes = "prefix \\":css: p:4 \\" suffix";';
    const { out } = await run(source);

    expect(out).toEqual(source);
    expect(compiledName(out)).toEqual(undefined);
  });

  it("rejects a large unterminated escaped body without pathological backtracking", async () => {
    const generator = await makeGen();
    const source = 'const classes = ":css: ' + "\\".repeat(50_000);
    const started = performance.now();
    const transformed = await run(source, undefined, { generator, tokens: new Set<string>(), transformer: transformerCompileClass() });
    const elapsed = performance.now() - started;

    expect(transformed.out).toEqual(source);
    expect(transformed.shortcuts.some(([name]) => name.startsWith("css-"))).toEqual(false);
    expect(elapsed < 1_000).toEqual(true);
  });

  it("leaves a file with no trigger untouched (no shortcut, no invalidate)", async () => {
    const { out, shortcuts, invalidated } = await run('<div class="d:flex p:4">');
    expect(out).toBe('<div class="d:flex p:4">');
    expect(shortcuts.some((s) => s[0].startsWith("css-"))).toBe(false);
    expect(invalidated).toBe(false);
  });

  it("compiles multiple triggers in one file independently", async () => {
    const { out, shortcuts } = await run('<a class=":css: d:flex">x</a><b class=":css: d:grid">y</b>');
    const names = [...out.matchAll(/css-[0-9a-z]{6}/g)].map((m) => m[0]);
    expect(names.length).toBe(2);
    expect(names[0]).not.toBe(names[1]); // different bodies → different hashes
    expect(shortcuts.find((s) => s[0] === names[0])?.[1]).toBe("d:flex");
    expect(shortcuts.find((s) => s[0] === names[1])?.[1]).toBe("d:grid");
  });

  it("is content-addressed: identical token sets hash to the same class", async () => {
    const a = compiledName((await run('<div class=":css: p:4 d:flex">')).out);
    const b = compiledName((await run('<div class=":css: p:4 d:flex">')).out);
    expect(a).toBe(b);
  });
});

describe("transformerCompileClass — named (`:css-NAME:`)", () => {
  it("uses the captured name as the class (`css-NAME`)", async () => {
    const { out, shortcuts } = await run('<div class=":css-card: d:flex p:4">');
    expect(out).toBe('<div class="css-card">');
    expect(shortcuts.find((s) => s[0] === "css-card")?.[1]).toBe("d:flex p:4");
  });

  it("alwaysHash appends a hash to the explicit name", async () => {
    const { out } = await run('<div class=":css-card: d:flex">', { alwaysHash: true });
    expect(out).toMatch(/^<div class="css-card-[0-9a-z]{6}">$/);
  });

  it("throws on a duplicated explicit name with a different body", async () => {
    await expect(run('<a class=":css-card: d:flex"></a><b class=":css-card: d:grid"></b>')).rejects.toThrow(/Duplicated compile class name "css-card"/);
  });
});

describe("transformerCompileClass — keepUnknown", () => {
  it("keeps unknown classes inline and compiles only the known ones (default)", async () => {
    const { out, shortcuts } = await run('<div class=":css: d:flex not-a-real-token p:4">');
    const name = compiledName(out)!;
    expect(out).toBe(`<div class="${name} not-a-real-token">`); // compiled class + kept unknown
    expect(shortcuts.find((s) => s[0] === name)?.[1]).toBe("d:flex p:4"); // unknown excluded from the shortcut body
  });

  it("with keepUnknown:false, folds everything into the shortcut (no kept tokens)", async () => {
    const { out, shortcuts } = await run('<div class=":css: d:flex not-a-real-token">', { keepUnknown: false });
    const name = compiledName(out)!;
    expect(out).toBe(`<div class="${name}">`); // single class, nothing kept inline
    expect(shortcuts.find((s) => s[0] === name)?.[1]).toBe("d:flex not-a-real-token");
  });

  it("emits no compiled class when every token is unknown (just strips the trigger)", async () => {
    const { out, shortcuts, invalidated } = await run('<div class=":css: not-a-real-token also-fake">');
    expect(out).toBe('<div class="not-a-real-token also-fake">');
    expect(shortcuts.some((s) => s[0].startsWith("css-"))).toBe(false);
    expect(invalidated).toBe(false);
  });
});

describe("transformerCompileClass — options", () => {
  it("classPrefix overrides the `css-` prefix", async () => {
    const { out, shortcuts } = await run('<div class=":css: d:flex">', { classPrefix: "uno-" });
    const name = out.match(/uno-[0-9a-z]{6}/)?.[0];
    expect(out).toBe(`<div class="${name}">`);
    expect(shortcuts.find((s) => s[0] === name)?.[1]).toBe("d:flex");
  });

  it("a custom hashFn determines the class name", async () => {
    const { out } = await run('<div class=":css: d:flex">', { hashFn: () => "fixed" });
    expect(out).toBe('<div class="css-fixed">');
  });

  it("registers the shortcut under a custom layer", async () => {
    const { out, shortcuts } = await run('<div class=":css: d:flex">', { layer: "components" });
    const entry = shortcuts.find((s) => s[0] === compiledName(out));
    expect(entry?.[2]).toEqual({ layer: "components" });
  });

  it("a string trigger word matches only that word", async () => {
    const hit = await run('<div class=":uno: d:flex">', { trigger: ":uno:" });
    expect(hit.out).toMatch(/^<div class="css-[0-9a-z]{6}">$/);
    const miss = await run('<div class=":css: d:flex">', { trigger: ":uno:" });
    expect(miss.out).toBe('<div class=":css: d:flex">'); // default trigger no longer matches
  });

  it("a string trigger skips escaped host-string quotes", async () => {
    const { out, shortcuts } = await run('const classes = ":uno: content:[\\"hello\\"] p:4";', { trigger: ":uno:" });
    const name = compiledName(out)!;

    expect(out).toEqual(`const classes = "${name}";`);
    expect(shortcuts.find((shortcut) => shortcut[0] === name)?.[1]).toEqual('content:["hello"] p:4');
  });

  it("a string trigger does not start at an escaped host-string quote", async () => {
    const source = 'const classes = "prefix \\":uno: p:4 \\" suffix";';
    const { out } = await run(source, { trigger: ":uno:" });

    expect(out).toEqual(source);
    expect(compiledName(out)).toEqual(undefined);
  });

  it("a custom regex trigger with a `name` group sets the class name", async () => {
    const { out } = await run('<div class=":x-btn: d:flex">', { trigger: /(["'`]):x-(?<name>[^\s:]+):\s([\s\S]*?)\1/g });
    expect(out).toBe('<div class="css-btn">');
  });
});

describe("transformerCompileClass — variant groups", () => {
  it("uses original MagicString coordinates after an unrelated prior edit", () => {
    const source = new MagicString("xx a:(b c) yy");
    source.remove(0, 3);

    expandVariantGroup(source);

    expect(source.toString()).toEqual("a:b a:c yy");
  });

  it("preserves nested bracket literals when expanding an entire MagicString source", () => {
    const source = new MagicString('const classes = "a:(x:[func([a_b])] p:4)";');

    expandVariantGroup(source);

    expect(source.toString()).toEqual('const classes = "a:x:[func([a_b])] a:p:4";');
  });

  it("keeps bracket-literal whitespace in the compiled shortcut body", async () => {
    const { out, shortcuts } = await run(`<div class=':css: content:["hello world"] p:4'>`);
    const name = compiledName(out)!;

    expect(out).toEqual(`<div class='${name}'>`);
    expect(shortcuts.find((shortcut) => shortcut[0] === name)?.[1]).toEqual('content:["hello world"] p:4');
  });

  it("preserves group-like braces inside an attached bracket literal", async () => {
    const { out, shortcuts } = await run(`<div class=':css: content:["{a;b}"] p:4'>`);
    const name = compiledName(out)!;

    expect(out).toEqual(`<div class='${name}'>`);
    expect(shortcuts.find((shortcut) => shortcut[0] === name)?.[1]).toEqual('content:["{a;b}"] p:4');
  });

  it("compiles native TeaCSS groups into the shortcut body", async () => {
    const { out, shortcuts } = await run('<div class=":css: {p:4;m:2}@hover">');
    const name = compiledName(out)!;

    expect(out).toEqual(`<div class="${name}">`);
    expect(shortcuts.find((shortcut) => shortcut[0] === name)?.[1]).toEqual("p:4@hover m:2@hover");
  });

  it("does not compile legacy property-side pseudo groups", async () => {
    const { out, shortcuts } = await run('<div class=":css: hover:(p:4 m:2)">');

    expect(out).toEqual('<div class="hover:p:4 hover:m:2">');
    expect(shortcuts.some(([name]) => name.startsWith("css-"))).toEqual(false);
  });
});

describe("transformerCompileClass — module ownership", () => {
  it("does not append a duplicate shortcut when the same module is transformed again", async () => {
    const generator = await makeGen();
    const tokens = new Set<string>();
    const transformer = transformerCompileClass();

    await run('<div class=":css-card: d:flex">', undefined, { generator, tokens, transformer, id: "/src/card.tsx" });
    const repeated = await run('<div class=":css-card: d:flex">', undefined, { generator, tokens, transformer, id: "/src/card.tsx" });

    expect(repeated.shortcuts.filter(([name]) => name === "css-card")).toEqual([["css-card", "d:flex"]]);
  });

  it("replaces a named shortcut when its owning module changes the body", async () => {
    const generator = await makeGen();
    const tokens = new Set<string>();
    const transformer = transformerCompileClass();

    await run('<div class=":css-card: d:flex">', undefined, { generator, tokens, transformer, id: "/src/card.tsx" });
    const updated = await run('<div class=":css-card: d:grid">', undefined, { generator, tokens, transformer, id: "/src/card.tsx" });

    expect(updated.out).toEqual('<div class="css-card">');
    expect(updated.shortcuts.filter(([name]) => name === "css-card")).toEqual([["css-card", "d:grid"]]);
  });

  it("removes a shortcut when its owning module no longer compiles the class", async () => {
    const generator = await makeGen();
    const tokens = new Set<string>();
    const transformer = transformerCompileClass();

    await run('<div class=":css-card: d:flex">', undefined, { generator, tokens, transformer, id: "/src/card.tsx" });
    const updated = await run("<div></div>", undefined, { generator, tokens, transformer, id: "/src/card.tsx" });

    expect(updated.shortcuts.filter(([name]) => name === "css-card")).toEqual([]);
  });

  it("removes a shortcut when its owning module is deleted", async () => {
    const generator = await makeGen();
    const tokens = new Set<string>();
    const transformer = transformerCompileClass();
    const ctx = { generator, tokens, invalidate() {} } as unknown as TeacssPluginContext;

    await run('<div class=":css-card: d:flex">', undefined, { generator, tokens, transformer, id: "/src/card.tsx" });
    await transformer.onModuleRemoved?.("/src/card.tsx", ctx);

    expect((generator.config.shortcuts as Shortcut[]).filter(([name]) => name === "css-card")).toEqual([]);
  });

  it("does not let a slower stale transform overwrite the latest module body", async () => {
    let markStarted = () => {};
    let release = () => {};
    const started = new Promise<void>((resolve) => {
      markStarted = resolve;
    });
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const generator = await makeGen();
    const parseToken = generator.parseToken.bind(generator);
    generator.parseToken = async (raw, alias) => {
      if (raw === "d:flex") {
        markStarted();
        await pending;
      }
      return parseToken(raw, alias);
    };
    const tokens = new Set<string>();
    const transformer = transformerCompileClass();
    const stale = run('<div class=":css-card: d:flex">', undefined, { generator, tokens, transformer, id: "/src/card.tsx" });
    await started;

    await run('<div class=":css-card: d:grid">', undefined, { generator, tokens, transformer, id: "/src/card.tsx" });
    release();
    const completed = await stale;

    expect(completed.shortcuts.filter(([name]) => name === "css-card")).toEqual([["css-card", "d:grid"]]);
  });

  it("rejects the same named shortcut with different bodies in different modules", async () => {
    const generator = await makeGen();
    const tokens = new Set<string>();
    const transformer = transformerCompileClass();

    await run('<div class=":css-card: d:flex">', undefined, { generator, tokens, transformer, id: "/src/card.tsx" });

    await expect(run('<div class=":css-card: d:grid">', undefined, { generator, tokens, transformer, id: "/src/list.tsx" })).rejects.toThrow(/Duplicated compile class name "css-card"/);
  });

  it("rejects a compiled name that conflicts with a configured shortcut", async () => {
    const generator = await createGenerator({ presets: [presetStandard()], shortcuts: [["css-card", "d:block"]] });
    const tokens = new Set<string>();
    const transformer = transformerCompileClass();

    await expect(run('<div class=":css-card: d:flex">', undefined, { generator, tokens, transformer, id: "/src/card.tsx" })).rejects.toThrow(/Duplicated compile class name "css-card"/);
  });

  it("reuses an identical configured shortcut without taking ownership of it", async () => {
    const generator = await createGenerator({ presets: [presetStandard()], shortcuts: [["css-card", "d:flex"]] });
    const tokens = new Set<string>();
    const transformer = transformerCompileClass();

    const compiled = await run('<div class=":css-card: d:flex">', undefined, { generator, tokens, transformer, id: "/src/card.tsx" });
    await run("<div></div>", undefined, { generator, tokens, transformer, id: "/src/card.tsx" });

    expect(compiled.shortcuts.filter(([name]) => name === "css-card")).toEqual([["css-card", "d:flex"]]);
    expect((generator.config.shortcuts as Shortcut[]).filter(([name]) => name === "css-card")).toEqual([["css-card", "d:flex"]]);
  });

  it("uses the first resolved configured shortcut when names are duplicated", async () => {
    const generator = await createGenerator({
      presets: [presetStandard()],
      shortcuts: [
        ["css-card", "d:flex"],
        ["css-card", "d:block"],
      ],
    });
    const tokens = new Set<string>();
    const transformer = transformerCompileClass();

    const compiled = await run('<div class=":css-card: d:block">', undefined, { generator, tokens, transformer, id: "/src/card.tsx" });

    expect(compiled.out).toEqual('<div class="css-card">');
    expect(compiled.shortcuts.filter(([name]) => name === "css-card")).toEqual([
      ["css-card", "d:block"],
      ["css-card", "d:flex"],
    ]);
  });
});

describe("transformerCompileClass — enabled by default in presetStandard", () => {
  const findCompile = (preset: ReturnType<typeof presetStandard>) => preset.transformers?.find((t) => t.name === "@teacss/transformer-compile-class");

  it("the preset registers the transformer by default", () => {
    expect(findCompile(presetStandard())).toBeTruthy();
  });

  it("`compileClass: false` disables it", () => {
    expect(findCompile(presetStandard({ compileClass: false }))).toBeUndefined();
  });

  it("`compileClass` options flow through the preset (classPrefix)", async () => {
    const transformer = findCompile(presetStandard({ compileClass: { classPrefix: "uno-" } }))!;
    const generator = await makeGen();
    const s = new MagicString('<div class=":css: d:flex">');
    await transformer.transform(s, "x.tsx", { generator, tokens: new Set<string>(), invalidate: () => {} } as unknown as TeacssPluginContext);
    expect(s.toString()).toMatch(/^<div class="uno-[0-9a-z]{6}">$/);
  });
});

describe("transformerCompileClass — markup attribute bodies", () => {
  it("keeps a quoted space inside a structural condition", async () => {
    const { out, shortcuts } = await run(`<div class=":css: p:4@_li[title='x y'] m:2"></div>`, undefined, { generator: await makeGen(), tokens: new Set(), id: "a.html" });
    const name = compiledName(out)!;
    expect(out).toBe(`<div class="${name}"></div>`);
    expect(shortcuts.find((s) => s[0] === name)?.[1]).toBe("p:4@_li[title='x y'] m:2");
  });

  it("leaves Svelte interpolations after the compiled class", async () => {
    for (const kept of ["{active ? 'd:flex' : 'd:none'}", "{cls}"]) {
      const { out, shortcuts } = await run(`<div class=":css: p:4 ${kept} m:2"></div>`, undefined, { generator: await makeGen(), tokens: new Set(), id: "/p/a.svelte" });
      const name = compiledName(out)!;
      expect(out).toBe(`<div class="${name} ${kept}"></div>`);
      expect(shortcuts.find((s) => s[0] === name)?.[1]).toBe("p:4 m:2");
    }
  });

  it("keeps a Svelte word glued to an interpolation whole", async () => {
    for (const [body, kept] of [
      ["d:flex btn-{size} p:4", "btn-{size}"],
      ["d:flex {size}-lg p:4", "{size}-lg"],
      ["d:flex p:{n} m:1", "p:{n}"],
      ["d:flex text-color:{tone}-500 m:1", "text-color:{tone}-500"],
      ["d:flex btn-{a ? 'x y' : 'z'}-lg m:1", "btn-{a ? 'x y' : 'z'}-lg"],
      ["d:flex hover:(bg-color:{tone} p:2) m:1", "hover:(bg-color:{tone} p:2)"],
      ["\n  d:flex\n  btn-{size}\n  m:1\n", "btn-{size}"],
    ]) {
      const { out } = await run(`<div class=":css: ${body}"></div>`, undefined, { generator: await makeGen(), tokens: new Set(), id: "/p/a.svelte" });
      expect(out).toBe(`<div class="${compiledName(out)} ${kept}"></div>`);
    }
  });

  it("keeps the words after an unclosed bracket static in Svelte", async () => {
    for (const [body, kept, compiled] of [
      ["p:4 [x {a} m:1 d:flex", "{a}", "p:4 [x m:1 d:flex"],
      ["p:4 a(b {x} m:1", "{x}", "p:4 a(b m:1"],
      ["p:4 ( [x] btn-{size} m:1", "btn-{size}", "p:4 ( [x] m:1"],
    ]) {
      const generator = await makeGen();
      const { out, shortcuts } = await run(`<div class=":css: ${body}"></div>`, undefined, { generator, tokens: new Set(), id: "/p/a.svelte" });
      const reference = await run(`<div class=":css: ${compiled}"></div>`, undefined, { generator: await makeGen(), tokens: new Set(), id: "/p/a.svelte" });
      expect(out).toBe(reference.out.replace('">', ` ${kept}">`));
      expect(shortcuts).toEqual(reference.shortcuts);
    }
  });

  it("reads past comments, regular expressions and division in a Svelte interpolation", async () => {
    for (const kept of ["{/* } */ a}", "{a // }\n}", "{/}/.test(x) ? 'a' : 'b'}", "{x ? /[/}]/ : y}", "{a / b} {(c) / 2}", "{a++ / 2}", "{b-- / 3}", `{\`$\{'}'}\`}`, `{\`$\{'\`'}\`}`, "{() => { return /}/.test(x); }}"]) {
      const { out, shortcuts } = await run(`<div class=":css: p:4 ${kept} m:1"></div>`, undefined, { generator: await makeGen(), tokens: new Set(), id: "/p/a.svelte" });
      const name = compiledName(out)!;
      expect(out).toBe(`<div class="${name} ${kept}"></div>`);
      expect(shortcuts.find((s) => s[0] === name)?.[1]).toBe("p:4 m:1");
    }
  });
});

describe("transformerCompileClass — host string semantics", () => {
  for (const id of ["/src/test.ts", "/src/test.tsx", "/src/test.js", "/src/test.mjs?direct", "/src/test.jsx", "/src/test.astro"]) {
    it(`decodes quoted JS content before generating CSS (${id})`, async () => {
      const generator = await makeGen();
      const source = String.raw`const classes = ":css: content:[\"hello\"]@::before";`;
      const { out } = await run(source, undefined, { generator, tokens: new Set(), id });
      const css = (await generator.generate(compiledName(out)!, { preflights: false })).css;
      expect(css).toContain('::before{content:"hello";}');
    });
  }

  it("decodes JS escapes exactly once while retaining intentional CSS escapes", async () => {
    const { out, generator } = await run(String.raw`const classes = ":css: content:['\\2192']@::before content:['\u2192']@::after p:\x34";`);
    const css = (await generator.generate(compiledName(out)!, { preflights: false })).css;
    expect(css).toContain(String.raw`::before{content:'\2192';}`);
    expect(css).toContain("::after{content:'→';}");
    expect(css).toContain("padding:calc(var(--spacing) * 4)");
  });

  it("keeps CSS escapes in JSX attributes, including after an expression prop", async () => {
    for (const expression of ["{ fn: () => 1 }", '/* } " */ 1', '/}/.test("}")', "6 / 2", "// }\n1"]) {
      const { out, generator } = await run(`<div data-value={${expression}} className=":css: content:['\\2192']@::before" />`);
      const css = (await generator.generate(compiledName(out)!, { preflights: false })).css;
      expect(css).toContain(String.raw`::before{content:'\2192';}`);
    }
  });

  it("decodes JS expressions inside JSX attributes", async () => {
    const { out, generator } = await run(String.raw`<div className={":css: content:[\"hello\"]@::before"} />`);
    expect((await generator.generate(compiledName(out)!, { preflights: false })).css).toContain('content:"hello"');
  });

  it("decodes a JS assignment after a leading JSX fragment", async () => {
    const { out, generator } = await run(String.raw`<></>; const classes = ":css: content:[\"hello\"]@::before";`);
    expect(out).toBe(`<></>; const classes = "${compiledName(out)}";`);
    expect((await generator.generate(compiledName(out)!, { preflights: false })).css).toContain('::before{content:"hello";}');
  });

  it("keeps HTML attribute escapes but decodes script contents", async () => {
    const generator = await makeGen();
    const { out } = await run(String.raw`<div class=":css: content:['\2192']@::before"></div><script>const s = ":css: content:[\"hello\"]@::before";</script>`, undefined, { generator, tokens: new Set(), id: "index.html" });
    const names = [...out.matchAll(/css-[\w-]+/g)].map((match) => match[0]);
    const css = (await generator.generate(names, { preflights: false })).css;
    expect(css).toContain(String.raw`content:'\2192'`);
    expect(css).toContain('content:"hello"');
  });

  it("retains String.raw CSS escapes", async () => {
    const source = 'const classes = String.raw`:css: content:["\\2192"]@::before`;';
    const { out, generator } = await run(source);
    expect((await generator.generate(compiledName(out)!, { preflights: false })).css).toContain(String.raw`content:"\2192"`);
  });

  it("re-escapes kept unknown classes into their original JS string", async () => {
    const { out } = await run(String.raw`":css: p:4 unknown-\"quoted\""`);
    expect(JSON.parse(out)).toBe(`${compiledName(out)} unknown-"quoted"`);
  });

  it("keeps dynamic templates and invalid JS escapes unchanged", async () => {
    // biome-ignore lint/suspicious/noTemplateCurlyInString: literal JavaScript source under test.
    for (const source of ["const s = `:css: p:4 ${size}`;", "const s = String.raw`:css: p:4 ${size}`;", String.raw`const s = ":css: p:4 bad-\uZZZZ";`]) {
      const { out, tokens } = await run(source, { keepUnknown: false });
      expect(out).toBe(source);
      expect(tokens.size).toBe(0);
    }
  });
});
