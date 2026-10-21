import { expect, it } from "bun:test";
import { resolve } from "node:path";
import { type BundleAsyncOptions, bundleAsync, type CustomAtRules, transform, type VisitorFunction } from "lightningcss";
import { createEasingImportVisitor } from "./easing-imports";

const filename = "/virtual/teacss-boundary/entry.scss";
const imported = "/virtual/teacss-boundary/imported.sass";
const calculated = "cubic-bezier(calc(-1),-2,calc(-1),3)";
const invalid = "cubic-bezier(-1,-2,-1,3)";
const corrected = "cubic-bezier(0, -2, 0, 3)";

it("uses actual compiler output for virtual roots and imports without changing native source maps", async () => {
  const files: Record<string, string> = {
    [filename]: `@import './imported.sass'; /* 中文 😀 */ .root { animation-timing-function: ${calculated}; } .invalid { transition-timing-function: ${invalid}; }`,
    [imported]: `/* café 😀 */ .imported { transition: opacity 1s ${calculated}; } .tail { color: red; }`,
  };
  const reads: string[] = [];
  const options: BundleAsyncOptions<CustomAtRules> = {
    filename,
    sourceMap: true,
    resolver: {
      read(file) {
        reads.push(file);
        return files[file];
      },
      resolve(id, from) {
        return resolve(from, "..", id);
      },
    },
  };
  const baseline = await bundleAsync({ ...options });
  reads.length = 0;
  const actual = await bundleAsync({ ...options, visitor: createEasingImportVisitor({}, true) });
  const css = actual.code.toString();
  expect(css).toContain(`animation-timing-function: ${corrected}`);
  expect(css).toContain(`transition: opacity 1s ${corrected}`);
  expect(css).toContain("transition-timing-function: cubic-bezier(-1, -2, -1, 3)");
  expect([...reads].sort()).toEqual([filename, imported].sort());
  expect(JSON.parse(actual.map!.toString())).toEqual(JSON.parse(baseline.map!.toString()));
});

it("isolates captured compiler output for concurrent bundles sharing one visitor factory", async () => {
  const visitor = createEasingImportVisitor({}, true);
  let arrive!: () => void;
  const bothReading = new Promise<void>((done) => {
    arrive = done;
  });
  let readers = 0;
  const compile = (curve: string) =>
    bundleAsync({
      filename,
      visitor,
      resolver: {
        resolve: (id) => id,
        async read() {
          if (++readers === 2) arrive();
          await bothReading;
          return `.curve { animation-timing-function: ${curve}; }`;
        },
      },
    });
  const [valid, literal] = await Promise.all([compile(calculated), compile(invalid)]);
  expect(valid.code.toString()).toContain(corrected);
  expect(literal.code.toString()).toContain("cubic-bezier(-1, -2, -1, 3)");
  expect(literal.code.toString()).not.toContain(corrected);
});

it("preserves the native user-factory receiver, dependency context and resolver methods", async () => {
  let factoryCalls = 0;
  let readCalls = 0;
  let resolveCalls = 0;
  const resolver = {
    read(file: string) {
      expect(this).toBe(resolver);
      readCalls++;
      return file === filename ? "@import './imported.sass';" : `.curve { animation-timing-function: ${calculated}; }`;
    },
    resolve(id: string, from: string) {
      expect(this).toBe(resolver);
      resolveCalls++;
      return resolve(from, "..", id);
    },
  };
  const user: VisitorFunction<CustomAtRules> = function (this: BundleAsyncOptions<CustomAtRules>, context) {
    factoryCalls++;
    expect(this.filename).toBe(filename);
    expect(this.resolver?.read).toBeFunction();
    context.addDependency({ type: "file", filePath: "/virtual/compiler-input.scss" });
    return {
      Declaration: {
        "animation-timing-function"(declaration) {
          expect(declaration.value).toMatchObject([{ x1: 0, y1: -2, x2: 0, y2: 3 }]);
        },
      },
    };
  };
  const result = await bundleAsync({ filename, resolver, visitor: createEasingImportVisitor({ visitor: user }, true) });
  expect(result.code.toString()).toContain(corrected);
  expect(factoryCalls).toBe(1);
  expect(readCalls).toBe(2);
  expect(resolveCalls).toBe(1);
  expect(result.dependencies).toContainEqual({ type: "file", filePath: "/virtual/compiler-input.scss" });
});

it("propagates compiler read failures instead of falling back to on-disk source", async () => {
  await expect(
    bundleAsync({
      filename,
      visitor: createEasingImportVisitor({}, true),
      resolver: {
        resolve: (id) => id,
        async read() {
          throw new Error("Sass compiler sentinel failure");
        },
      },
    }),
  ).rejects.toThrow("Sass compiler sentinel failure");
});

it("fails explicitly when a required native source boundary is unavailable", () => {
  const visitor = createEasingImportVisitor({}, true);
  if (typeof visitor !== "function") throw new Error("Expected a native visitor factory");
  expect(() => visitor.call(undefined, { addDependency() {} })).toThrow("TeaCSS requires the Lightning CSS visitor factory to expose native source input before parsing.");
});

it("captures direct native transform input as well as bundled resolver output", () => {
  const result = transform({
    filename,
    code: Buffer.from(`.curve { animation-timing-function: ${calculated}; } .literal { transition-timing-function: ${invalid}; }`),
    visitor: createEasingImportVisitor({}, true),
  });
  expect(result.code.toString()).toContain(`animation-timing-function: ${corrected}`);
  expect(result.code.toString()).toContain("transition-timing-function: cubic-bezier(-1, -2, -1, 3)");
});

it("rechecks the required source boundary after a user factory changes native options", () => {
  const user: VisitorFunction<CustomAtRules> = function (this: BundleAsyncOptions<CustomAtRules>) {
    delete this.resolver;
    return {};
  };
  expect(() =>
    bundleAsync({
      filename,
      visitor: createEasingImportVisitor({ visitor: user }, true),
      resolver: { read: () => `.curve { animation-timing-function: ${calculated}; }`, resolve: (id) => id },
    }),
  ).toThrow("TeaCSS requires the Lightning CSS visitor factory to expose native source input before parsing.");
});

it("rejects a native visitor call that bypasses its captured source boundary", () => {
  const factory = createEasingImportVisitor({}, true);
  if (typeof factory !== "function") throw new Error("Expected a native visitor factory");
  const source = `.curve { animation-timing-function: ${calculated}; }`;
  const native = { filename, resolver: { read: () => source, resolve: (id: string) => id } };
  const visitor = factory.call(native, { addDependency() {} });
  // A changed host could expose a resolver but parse through another path.
  // Its visitor must reject missing evidence instead of accepting broken CSS.
  expect(() => transform({ filename, code: Buffer.from(source), visitor })).toThrow(`TeaCSS did not capture Lightning CSS input for ${filename}. The native source boundary is incompatible.`);
});

it("uses parser options changed by the user factory when proving compiler-output repairs", () => {
  const user: VisitorFunction<CustomAtRules> = function (this: BundleAsyncOptions<CustomAtRules>) {
    this.errorRecovery = true;
    return {};
  };
  const result = transform({
    filename,
    code: Buffer.from(`.bad { *color: red; } .curve { animation-timing-function: ${calculated}; }`),
    errorRecovery: false,
    visitor: createEasingImportVisitor({ errorRecovery: false, visitor: user }, true),
  });
  expect(result.code.toString()).toContain(corrected);
  expect(result.code.toString()).not.toContain("*color");
  expect(result.warnings).toContainEqual(expect.objectContaining({ type: "UnexpectedToken", message: "Unexpected token Semicolon" }));
});

it("hands a file the caller already guarded only the user's visitor", () => {
  const user: VisitorFunction<CustomAtRules> = function (this: BundleAsyncOptions<CustomAtRules>) {
    expect(this.filename).toBe(filename);
    return { Declaration: { opacity: () => undefined } };
  };
  const native = { filename, code: Buffer.from(`.a { animation-timing-function: ${calculated}; }`) };
  for (const [options, keys] of [
    [{}, []],
    [{ visitor: user }, ["Declaration"]],
  ] as const) {
    const factory = createEasingImportVisitor(options, true, (file) => file === filename);
    if (typeof factory !== "function") throw new Error("Expected a native visitor factory");
    expect(Object.keys(factory.call(native, { addDependency() {} }))).toEqual([...keys]);
  }
  const unguarded = createEasingImportVisitor({}, true, (file) => file !== filename);
  if (typeof unguarded !== "function") throw new Error("Expected a native visitor factory");
  expect(Object.keys(unguarded.call(native, { addDependency() {} }))).toEqual(expect.arrayContaining(["Rule", "RuleExit", "Declaration"]));
});
