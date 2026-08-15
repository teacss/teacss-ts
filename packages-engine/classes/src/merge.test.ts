import { describe, expect, it } from "bun:test";
import * as publicMerge from "./index";
import { type ConflictMeta, createMerger, type MergerPlugin, type MergerTokenOccurrence, type MergerTokenView, type ResolveVerdict } from "./index";

const MERGE_OPAQUE = (publicMerge as unknown as { readonly MERGE_OPAQUE: false }).MERGE_OPAQUE;

interface ProtocolErrorView extends Error {
  readonly code: string;
  readonly plugin?: string;
  readonly hook?: "tokens" | "group" | "finalize" | "resolveFamily" | "resolve";
}

function captureError(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  return undefined;
}

function protocolError(run: () => unknown): ProtocolErrorView {
  return captureError(run) as ProtocolErrorView;
}

function forgedLengthArray<Value>(values: Value[], length: unknown): Value[] {
  return new Proxy(values, {
    getOwnPropertyDescriptor(target, property) {
      const descriptor = Reflect.getOwnPropertyDescriptor(target, property);
      if (property === "length" && descriptor !== undefined && "value" in descriptor) {
        return { ...descriptor, value: length };
      }
      return descriptor;
    },
  });
}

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

describe("@teacss/classes public entry", () => {
  it("creates a standalone class merger", () => {
    const merge = createMerger();

    expect(merge("p:4", "p:8")).toEqual("p:8");
  });

  it("exports the allocation-free opaque marker", () => {
    expect(MERGE_OPAQUE).toEqual(false);
  });

  it("exports protocol errors as typed TypeErrors with exact fields", () => {
    const error = protocolError(() => createMerger({ plugins: [{ name: "" }] }));
    const ProtocolErrorClass = (publicMerge as unknown as { readonly MergerProtocolError?: typeof TypeError }).MergerProtocolError;

    expect(typeof ProtocolErrorClass).toEqual("function");
    expect(ProtocolErrorClass !== undefined && error instanceof ProtocolErrorClass).toEqual(true);
    expect(error instanceof TypeError).toEqual(true);
    expect(error.name).toEqual("MergerProtocolError");
    expect(error.code).toEqual("INVALID_PLUGIN_NAME");
    expect(error.message).toEqual("[TeaCSS merge:INVALID_PLUGIN_NAME] plugin at index 0 must have a non-empty name");
    expect(error.plugin).toEqual(undefined);
    expect(error.hook).toEqual(undefined);
  });
});

describe("creation-time composition", () => {
  it("rejects non-string plugin names without trimming valid names", () => {
    const invalid = protocolError(() => createMerger({ plugins: [{ name: 1 } as unknown as MergerPlugin] }));
    const whitespace = createMerger({ plugins: [{ name: " " }] });

    expect(invalid.code).toEqual("INVALID_PLUGIN_NAME");
    expect(invalid.message).toEqual("[TeaCSS merge:INVALID_PLUGIN_NAME] plugin at index 0 must have a non-empty name");
    expect(whitespace("p:1 p:2")).toEqual("p:2");
  });

  it("rejects duplicate plugin names with exact source fields", () => {
    const error = protocolError(() => createMerger({ plugins: [{ name: "same" }, { name: "same" }] }));

    expect(error.code).toEqual("DUPLICATE_PLUGIN_NAME");
    expect(error.message).toEqual('[TeaCSS merge:DUPLICATE_PLUGIN_NAME] duplicate plugin name "same"');
    expect(error.plugin).toEqual("same");
    expect(error.hook).toEqual(undefined);
  });

  it("rejects invalid top-level keyword atoms", () => {
    const error = protocolError(() =>
      createMerger({
        conflicts: { keywords: { broken: [] }, overlaps: {} },
      }),
    );

    expect(error.code).toEqual("INVALID_STATIC_CONFLICT");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_STATIC_CONFLICT] "<options.conflicts>" keyword "broken" must contain at least one non-empty atom');
    expect(error.plugin).toEqual(undefined);
    expect(error.hook).toEqual(undefined);
  });

  it("rejects invalid plugin declaration atoms with plugin attribution", () => {
    const plugin = {
      name: "shape",
      conflicts: { keywords: {}, overlaps: { broken: "" } },
    } as unknown as MergerPlugin;
    const error = protocolError(() => createMerger({ plugins: [plugin] }));

    expect(error.code).toEqual("INVALID_STATIC_CONFLICT");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_STATIC_CONFLICT] "shape" declaration "broken" must contain at least one non-empty atom');
    expect(error.plugin).toEqual("shape");
  });

  it("rejects a static atom list when any element is invalid", () => {
    const plugin = {
      name: "shape",
      conflicts: { keywords: {}, overlaps: { broken: ["valid", ""] } },
    } as unknown as MergerPlugin;
    const error = protocolError(() => createMerger({ plugins: [plugin] }));

    expect(error.code).toEqual("INVALID_STATIC_CONFLICT");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_STATIC_CONFLICT] "shape" declaration "broken" must contain at least one non-empty atom');
    expect(error.plugin).toEqual("shape");
  });

  it("validates static atom arrays without trusting their iterator", () => {
    const atoms = new Proxy([""], {
      get(target, property, receiver) {
        if (property === Symbol.iterator)
          return function* validIterator() {
            yield "shared";
          };
        return Reflect.get(target, property, receiver);
      },
    });
    const error = protocolError(() =>
      createMerger({
        conflicts: { keywords: {}, overlaps: { broken: atoms } },
      }),
    );

    expect(error.code).toEqual("INVALID_STATIC_CONFLICT");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_STATIC_CONFLICT] "<options.conflicts>" declaration "broken" must contain at least one non-empty atom');
  });

  it("rejects a static atom array with a forged string length", () => {
    const atoms = forgedLengthArray(["shared"], "1");
    const error = protocolError(() =>
      createMerger({
        conflicts: { keywords: {}, overlaps: { broken: atoms } },
      }),
    );

    expect(error.code).toEqual("INVALID_STATIC_CONFLICT");
  });

  it("rejects holes in static atom arrays", () => {
    const atoms = new Array(1) as string[];
    const error = protocolError(() =>
      createMerger({
        conflicts: { keywords: {}, overlaps: { broken: atoms } },
      }),
    );

    expect(error.code).toEqual("INVALID_STATIC_CONFLICT");
  });

  it("deduplicates identical normalized static atom sets", () => {
    const plugin = {
      name: "shape",
      conflicts: { keywords: {}, overlaps: { x: ["right", "left", "right"] } },
    } as unknown as MergerPlugin;
    const merge = createMerger({
      conflicts: { keywords: {}, overlaps: { x: ["left", "right"] } },
      plugins: [plugin],
    });

    expect(merge("x:1", "x:2")).toEqual("x:2");
  });

  it("deduplicates a repeated single static atom", () => {
    const plugin = {
      name: "shape",
      conflicts: { keywords: {}, overlaps: { x: ["shared", "shared"] } },
    } as MergerPlugin;
    const merge = createMerger({
      conflicts: { keywords: {}, overlaps: { x: "shared" } },
      plugins: [plugin],
    });

    expect(merge("x:1", "x:2")).toEqual("x:2");
  });

  it("rejects divergent static atom sets with exact collision provenance", () => {
    const plugin = {
      name: "shape",
      conflicts: { keywords: {}, overlaps: { x: ["other"] } },
    } as unknown as MergerPlugin;
    const error = protocolError(() =>
      createMerger({
        conflicts: { keywords: {}, overlaps: { x: ["base"] } },
        plugins: [plugin],
      }),
    );

    expect(error.code).toEqual("STATIC_CONFLICT_COLLISION");
    expect(error.message).toEqual('[TeaCSS merge:STATIC_CONFLICT_COLLISION] static declaration "x" has conflicting atom sets from "<options.conflicts>" and "shape"');
    expect(error.plugin).toEqual("shape");
    expect(error.hook).toEqual(undefined);
  });

  it("keeps keyword and declaration keys in separate namespaces", () => {
    const plugin = {
      name: "shape",
      conflicts: { keywords: {}, overlaps: { x: "declaration" } },
    } as unknown as MergerPlugin;
    const merge = createMerger({
      conflicts: { keywords: { x: "keyword" }, overlaps: {} },
      plugins: [plugin],
    });

    expect(merge("x", "x:1")).toEqual("x x:1");
  });

  it("composes shared atoms across sources and token namespaces", () => {
    const merge = createMerger({
      conflicts: { keywords: { hidden: "display" }, overlaps: {} },
      plugins: [{ name: "display", conflicts: { keywords: {}, overlaps: { d: "display" } } }],
      cache: false,
    });

    expect(merge("hidden", "d:block")).toEqual("d:block");
    expect(merge("d:block", "hidden")).toEqual("hidden");
  });

  it("snapshots the plugin array and captured hook references", () => {
    const plugin = {
      name: "stable",
      group: (_token: MergerTokenView): string | null => null,
    };
    const plugins: MergerPlugin[] = [plugin];
    const merge = createMerger({ plugins });

    plugin.group = () => "shared";
    plugins.push({ name: "late", tokens: () => [] });

    expect(merge("a:1", "b:2")).toEqual("a:1 b:2");
  });

  it("snapshots plugin arrays without trusting their iterator", () => {
    const plugins = new Proxy([{ name: "" }], {
      get(target, property, receiver) {
        if (property === Symbol.iterator)
          return function* validIterator() {
            yield { name: "valid" };
          };
        return Reflect.get(target, property, receiver);
      },
    }) as readonly MergerPlugin[];
    const error = protocolError(() => createMerger({ plugins }));

    expect(error.code).toEqual("INVALID_PLUGIN_NAME");
  });

  it("snapshots a Proxy plugin-array slot before its descriptor trap deletes it", () => {
    let fallbackReads = 0;
    const plugins = new Proxy([{ name: "stable" }], {
      getOwnPropertyDescriptor(target, property) {
        const descriptor = Reflect.getOwnPropertyDescriptor(target, property);
        if (property === "0") Reflect.deleteProperty(target, property);
        return descriptor;
      },
      get(target, property, receiver) {
        if (property === "0") {
          fallbackReads++;
          return { name: "polluted", tokens: () => ["polluted"] };
        }
        return Reflect.get(target, property, receiver);
      },
    }) as readonly MergerPlugin[];

    const merge = createMerger({ plugins });

    expect(merge("source")).toEqual("source");
    expect(fallbackReads).toEqual(0);
  });

  it("rejects a plugin array with a forged non-numeric length", () => {
    const plugins = forgedLengthArray([{ name: "valid" }], Number.NaN);
    const error = protocolError(() => createMerger({ plugins }));

    expect(error.code).toEqual("INVALID_OPTIONS");
    expect(error.message).toEqual("[TeaCSS merge:INVALID_OPTIONS] options.plugins must be an array with an integer length from 0 through 4294967294");
  });

  it("rejects sparse plugin arrays without reading inherited entries", () => {
    const plugins = new Array(1) as MergerPlugin[];
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    Object.defineProperty(Array.prototype, "0", { configurable: true, value: { name: "inherited" }, writable: true });
    try {
      const error = protocolError(() => createMerger({ plugins }));

      expect(error.code).toEqual("INVALID_PLUGIN_NAME");
    } finally {
      if (previous === undefined) delete (Array.prototype as unknown as Record<string, unknown>)["0"];
      else Object.defineProperty(Array.prototype, "0", previous);
    }
  });

  it("captures plugin fields once in declaration order", () => {
    const reads: string[] = [];
    const capture =
      <Value>(field: string, value: Value) =>
      () => {
        reads.push(field);
        return value;
      };
    const plugin = Object.defineProperties(
      {},
      {
        name: { get: capture("name", "accessors") },
        conflicts: { get: capture("conflicts", undefined) },
        tokens: { get: capture("tokens", (tokens: readonly string[]) => tokens) },
        group: { get: capture("group", () => null) },
        finalize: { get: capture("finalize", () => null) },
        resolveFamily: { get: capture("resolveFamily", () => null) },
        resolve: { get: capture("resolve", () => null) },
      },
    ) as MergerPlugin;
    const merge = createMerger({ plugins: [plugin] });

    expect(reads).toEqual(["name", "conflicts", "tokens", "group", "finalize", "resolveFamily", "resolve"]);
    expect(merge("p:1 p:2")).toEqual("p:2");
    expect(reads).toEqual(["name", "conflicts", "tokens", "group", "finalize", "resolveFamily", "resolve"]);
  });

  it("snapshots a Proxy plugin hook before its descriptor trap deletes it", () => {
    let fallbackReads = 0;
    const plugin = new Proxy(
      {
        name: "stable",
        tokens: () => ["p:2"],
      },
      {
        getOwnPropertyDescriptor(target, property) {
          const descriptor = Reflect.getOwnPropertyDescriptor(target, property);
          if (property === "tokens") Reflect.deleteProperty(target, property);
          return descriptor;
        },
        get(target, property, receiver) {
          if (property === "tokens") {
            fallbackReads++;
            return () => ["polluted"];
          }
          return Reflect.get(target, property, receiver);
        },
      },
    ) as MergerPlugin;

    const merge = createMerger({ cache: false, plugins: [plugin] });

    expect(merge("source")).toEqual("p:2");
    expect(fallbackReads).toEqual(0);
  });

  it("snapshots top-level metadata records and atom arrays", () => {
    const xAtoms = ["shared"];
    const overlaps: Record<string, string[]> = { x: xAtoms, y: ["shared"] };
    const merge = createMerger({ conflicts: { keywords: {}, overlaps } });

    xAtoms[0] = "changed";
    overlaps.y = ["other"];

    expect(merge("x:1", "y:2")).toEqual("y:2");
  });

  it("snapshots plugin metadata records and atom arrays", () => {
    const xAtoms = ["shared"];
    const overlaps: Record<string, string[]> = { x: xAtoms, y: ["shared"] };
    const plugin = { name: "shape", conflicts: { keywords: {}, overlaps } } as unknown as MergerPlugin;
    const merge = createMerger({ plugins: [plugin] });

    xAtoms[0] = "changed";
    overlaps.y = ["other"];

    expect(merge("x:1", "y:2")).toEqual("y:2");
  });

  it("snapshots Proxy conflict-table entries without falling through after descriptor deletion", () => {
    let fallbackReads = 0;
    const overlaps = new Proxy(
      { x: "shared", y: "shared" },
      {
        getOwnPropertyDescriptor(target, property) {
          const descriptor = Reflect.getOwnPropertyDescriptor(target, property);
          if (property === "x") Reflect.deleteProperty(target, property);
          return descriptor;
        },
        get(target, property, receiver) {
          if (property === "x") {
            fallbackReads++;
            return "polluted";
          }
          return Reflect.get(target, property, receiver);
        },
      },
    );

    const merge = createMerger({ conflicts: { keywords: {}, overlaps } });

    expect(merge("x:1", "y:2")).toEqual("y:2");
    expect(fallbackReads).toEqual(0);
  });

  it("rejects malformed options and overlap modes at construction", () => {
    const invalidOptions = protocolError(() => createMerger(null as unknown as Parameters<typeof createMerger>[0]));
    const invalidOverlap = protocolError(() => createMerger({ overlap: "typo" as unknown as "precise" }));
    const invalidPlugins = protocolError(() => createMerger({ plugins: {} as unknown as readonly MergerPlugin[] }));

    expect(invalidOptions.code).toEqual("INVALID_OPTIONS");
    expect(invalidOptions.message).toEqual("[TeaCSS merge:INVALID_OPTIONS] options must be an object");
    expect(invalidOverlap.code).toEqual("INVALID_OPTIONS");
    expect(invalidOverlap.message).toEqual('[TeaCSS merge:INVALID_OPTIONS] options.overlap must be "precise" or "symmetric"');
    expect(invalidPlugins.code).toEqual("INVALID_OPTIONS");
    expect(invalidPlugins.message).toEqual("[TeaCSS merge:INVALID_OPTIONS] options.plugins must be an array");
  });

  it("snapshots a Proxy option before its descriptor trap deletes it", () => {
    let fallbackReads = 0;
    const options = new Proxy(
      { overlap: "precise" as const },
      {
        getOwnPropertyDescriptor(target, property) {
          const descriptor = Reflect.getOwnPropertyDescriptor(target, property);
          if (property === "overlap") Reflect.deleteProperty(target, property);
          return descriptor;
        },
        get(target, property, receiver) {
          if (property === "overlap") {
            fallbackReads++;
            return "invalid";
          }
          return Reflect.get(target, property, receiver);
        },
      },
    );

    const merge = createMerger(options);

    expect(merge("p:1 p:2")).toEqual("p:2");
    expect(fallbackReads).toEqual(0);
  });

  it("ignores inherited option and cache fields", () => {
    const previousOverlap = Object.getOwnPropertyDescriptor(Object.prototype, "overlap");
    const previousMax = Object.getOwnPropertyDescriptor(Object.prototype, "max");
    Object.defineProperty(Object.prototype, "overlap", { configurable: true, value: "symmetric" });
    Object.defineProperty(Object.prototype, "max", { configurable: true, value: 0 });
    try {
      let calls = 0;
      const merge = createMerger({
        conflicts,
        cache: {},
        plugins: [
          {
            name: "count",
            tokens(tokens) {
              calls++;
              return tokens;
            },
          },
        ],
      });

      expect(merge("p:1 px:2")).toEqual("p:1 px:2");
      expect(merge("m:1")).toEqual("m:1");
      expect(merge("m:1")).toEqual("m:1");
      expect(calls).toEqual(2);
    } finally {
      if (previousOverlap === undefined) delete (Object.prototype as Record<string, unknown>).overlap;
      else Object.defineProperty(Object.prototype, "overlap", previousOverlap);
      if (previousMax === undefined) delete (Object.prototype as Record<string, unknown>).max;
      else Object.defineProperty(Object.prototype, "max", previousMax);
    }
  });

  it("rejects malformed conflict metadata at construction", () => {
    const missingKeywords = protocolError(() =>
      createMerger({
        conflicts: { overlaps: {} } as unknown as ConflictMeta,
      }),
    );
    const arrayRecord = protocolError(() =>
      createMerger({
        conflicts: { keywords: [], overlaps: {} } as unknown as ConflictMeta,
      }),
    );

    expect(missingKeywords.code).toEqual("INVALID_CONFLICT_META");
    expect(missingKeywords.message).toEqual('[TeaCSS merge:INVALID_CONFLICT_META] "<options.conflicts>" keywords must be a record');
    expect(arrayRecord.code).toEqual("INVALID_CONFLICT_META");
    expect(arrayRecord.message).toEqual('[TeaCSS merge:INVALID_CONFLICT_META] "<options.conflicts>" keywords must be a record');
  });

  it("rejects non-record conflict tables", () => {
    const error = protocolError(() =>
      createMerger({
        conflicts: { keywords: new Map(), overlaps: {} } as unknown as ConflictMeta,
      }),
    );

    expect(error.code).toEqual("INVALID_CONFLICT_META");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_CONFLICT_META] "<options.conflicts>" keywords must be a record');
  });

  it("rejects non-callable plugin hooks at construction", () => {
    const plugin = { name: "invalid", group: true } as unknown as MergerPlugin;
    const error = protocolError(() => createMerger({ plugins: [plugin] }));

    expect(error.code).toEqual("INVALID_PLUGIN_HOOK");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_PLUGIN_HOOK] plugin "invalid" group must be a function');
    expect(error.plugin).toEqual("invalid");
    expect(error.hook).toEqual("group");
  });

  it("ignores inherited plugin hooks and requires an own name", () => {
    const inheritedName = Object.create({ name: "inherited" }) as MergerPlugin;
    const missingName = protocolError(() => createMerger({ plugins: [inheritedName] }));
    const plugin = Object.assign(Object.create({ group: () => ["polluted"] }), { name: "clean" }) as MergerPlugin;
    const merge = createMerger({ cache: false, plugins: [plugin] });

    expect(missingName.code).toEqual("INVALID_PLUGIN_NAME");
    expect(merge("x:1 y:2")).toEqual("x:1 y:2");
  });

  it("requires resolveFamily to accompany a resolver", () => {
    const plugin = { name: "invalid", resolveFamily: () => null } as MergerPlugin;
    const error = protocolError(() => createMerger({ plugins: [plugin] }));

    expect(error.code).toEqual("INVALID_PLUGIN_HOOK");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_PLUGIN_HOOK] plugin "invalid" resolveFamily requires resolve');
    expect(error.plugin).toEqual("invalid");
    expect(error.hook).toEqual("resolveFamily");
  });
});

describe("class-value input", () => {
  it("joins strings, arrays, objects, falsy values, and numbers", () => {
    expect(cn("a", ["b", false && "x"], { c: true, d: false })).toEqual("a b c");
    expect(cn("a", null, undefined, 0, "", false, true)).toEqual("a");
    expect(cn(1, "b")).toEqual("1 b");
  });

  it("accepts readonly arrays and tuples", () => {
    const values = ["a", ["b", false] as const] as const;

    expect(cn(values)).toEqual("a b");
  });

  it("snapshots a Proxy class-array slot before its descriptor trap deletes it", () => {
    let fallbackReads = 0;
    const values = new Proxy(["safe"], {
      getOwnPropertyDescriptor(target, property) {
        const descriptor = Reflect.getOwnPropertyDescriptor(target, property);
        if (property === "0") Reflect.deleteProperty(target, property);
        return descriptor;
      },
      get(target, property, receiver) {
        if (property === "0") {
          fallbackReads++;
          return "polluted";
        }
        return Reflect.get(target, property, receiver);
      },
    });

    expect(cn(values)).toEqual("safe");
    expect(fallbackReads).toEqual(0);
  });

  it("ignores inherited values in sparse class arrays", () => {
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    Object.defineProperty(Array.prototype, "0", { configurable: true, value: "inherited" });
    try {
      const values = new Array(1) as string[];

      expect(cn(values)).toEqual("");
    } finally {
      if (previous === undefined) delete (Array.prototype as unknown as Record<string, unknown>)["0"];
      else Object.defineProperty(Array.prototype, "0", previous);
    }
  });

  it("rejects a nested class array with a forged negative length", () => {
    const values = forgedLengthArray(["a"], -1);
    const error = protocolError(() => cn(values));

    expect(error.code).toEqual("INVALID_ARRAY_LENGTH");
    expect(error.message).toEqual("[TeaCSS merge:INVALID_ARRAY_LENGTH] class-value array must have an integer length from 0 through 4294967294");
  });

  it("snapshots a nested class array own length descriptor exactly once", () => {
    let descriptorReads = 0;
    const values = new Proxy(["a"], {
      getOwnPropertyDescriptor(target, property) {
        const descriptor = Reflect.getOwnPropertyDescriptor(target, property);
        if (property === "length") {
          descriptorReads++;
          if (descriptorReads > 1 && descriptor !== undefined && "value" in descriptor) {
            return { ...descriptor, value: 0xffffffff };
          }
        }
        return descriptor;
      },
    });

    expect(cn(values)).toEqual("a");
    expect(descriptorReads).toEqual(1);
  });

  it("does not trust a Proxy get trap for class-array length", () => {
    let lengthGets = 0;
    const values = new Proxy(["a"], {
      get(target, property, receiver) {
        if (property === "length") {
          lengthGets++;
          return 0;
        }
        return Reflect.get(target, property, receiver);
      },
    });

    expect(cn(values)).toEqual("a");
    expect(lengthGets).toEqual(0);
  });

  it("interleaves tagged-template expressions", () => {
    const on = true;
    const off = false;

    expect(cn`p:4 ${on && "p:8"} flex`).toEqual("p:8 flex");
    expect(cn`p:4 ${off && "p:8"} flex`).toEqual("p:4 flex");
  });

  it("concatenates tagged-template literals and expressions exactly", () => {
    expect(cn`p:${4}`).toEqual("p:4");
    expect(cn`p:4@${"hover"}`).toEqual("p:4@hover");
    expect(cn`content:["${"hello"}"]`).toEqual('content:["hello"]');
  });

  it("preserves zero-valued tagged-template expressions", () => {
    expect(cn`p:${0}`).toEqual("p:0");
    expect(cn`z:${0n}`).toEqual("z:0");
  });

  it("falls back to raw text for an undefined cooked template literal", () => {
    expect(cn`\unicode`).toEqual("\\unicode");
  });

  it("does not mistake an ordinary class array with a non-array raw field for a tagged template", () => {
    const classes = Object.assign(["p:4", "m:2"], { raw: false });

    expect(cn(classes)).toEqual("p:4 m:2");
    expect(cn(null, classes)).toEqual("p:4 m:2");
  });

  it("snapshots a Proxy tagged-template cooked slot before descriptor deletion", () => {
    let fallbackReads = 0;
    const target = Object.assign(["p:1"], { raw: ["p:1"] });
    const strings = new Proxy(target, {
      getOwnPropertyDescriptor(current, property) {
        const descriptor = Reflect.getOwnPropertyDescriptor(current, property);
        if (property === "0") Reflect.deleteProperty(current, property);
        return descriptor;
      },
      get(current, property, receiver) {
        if (property === "0") {
          fallbackReads++;
          return "m:1";
        }
        return Reflect.get(current, property, receiver);
      },
    }) as unknown as TemplateStringsArray;

    expect(cn(strings)).toEqual("p:1");
    expect(fallbackReads).toEqual(0);
  });

  it("snapshots a Proxy tagged-template raw array before descriptor deletion", () => {
    let fallbackReads = 0;
    const target = Object.assign([undefined], { raw: ["p:1"] });
    const strings = new Proxy(target, {
      getOwnPropertyDescriptor(current, property) {
        const descriptor = Reflect.getOwnPropertyDescriptor(current, property);
        if (property === "raw") Reflect.deleteProperty(current, property);
        return descriptor;
      },
      get(current, property, receiver) {
        if (property === "raw") {
          fallbackReads++;
          return ["m:1"];
        }
        return Reflect.get(current, property, receiver);
      },
    }) as unknown as TemplateStringsArray;

    expect(cn(strings)).toEqual("p:1");
    expect(fallbackReads).toEqual(0);
  });

  it("snapshots a self-deleting raw accessor once with the tagged array as receiver", () => {
    const prototype = Object.assign(Object.create(Array.prototype), { raw: ["bad0", " inherited"] });
    const strings = [undefined, undefined] as unknown[];
    Object.setPrototypeOf(strings, prototype);
    let getterReceiver: unknown;
    Object.defineProperty(strings, "raw", {
      configurable: true,
      get(this: object) {
        getterReceiver = this;
        Reflect.deleteProperty(this, "raw");
        return ["safe ", ""];
      },
    });

    expect(cn(strings as unknown as TemplateStringsArray, "x")).toEqual("safe x");
    expect(getterReceiver === strings).toEqual(true);
  });

  it("preserves forged tagged-template expression bounds", () => {
    const strings = Object.assign(["a", "", "c"], { raw: ["a", "", "c"] }) as unknown as TemplateStringsArray;

    expect(cn(strings, "b")).toEqual("abc");
    expect(cn(strings, "b", "d", "e", "ignored")).toEqual("abdc");
  });

  it("rejects a forged tagged-template length at the array limit", () => {
    const target = Object.assign(["a"], { raw: ["a"] });
    const strings = forgedLengthArray(target, 0xffffffff) as unknown as TemplateStringsArray;
    const error = protocolError(() => cn(strings));

    expect(error.code).toEqual("INVALID_ARRAY_LENGTH");
    expect(error.message).toEqual("[TeaCSS merge:INVALID_ARRAY_LENGTH] tagged-template strings must have an integer length from 0 through 4294967294");
  });

  it("ignores inherited literal slots in forged tagged-template arrays", () => {
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "1");
    const strings = new Array(2) as string[];
    const raw = new Array(2) as string[];
    strings[0] = "a ";
    raw[0] = "a ";
    Object.defineProperty(strings, "raw", { value: raw });
    Object.defineProperty(Array.prototype, "1", { configurable: true, value: "polluted", writable: true });
    try {
      expect(cn(strings as unknown as TemplateStringsArray, "b")).toEqual("a b");
    } finally {
      if (previous === undefined) delete (Array.prototype as unknown as Record<string, unknown>)["1"];
      else Object.defineProperty(Array.prototype, "1", previous);
    }
  });

  it("isolates condition indexes from Object.prototype storage fields", () => {
    const previousChildren = Object.getOwnPropertyDescriptor(Object.prototype, "children");
    const previousPostings = Object.getOwnPropertyDescriptor(Object.prototype, "postings");
    const previousWinners = Object.getOwnPropertyDescriptor(Object.prototype, "winners");
    const previousDeclarations = Object.getOwnPropertyDescriptor(Object.prototype, "declarations");
    const previousKeywords = Object.getOwnPropertyDescriptor(Object.prototype, "keywords");
    Object.defineProperty(Object.prototype, "children", { configurable: true, value: {} });
    Object.defineProperty(Object.prototype, "postings", { configurable: true, value: {} });
    Object.defineProperty(Object.prototype, "winners", { configurable: true, value: {} });
    Object.defineProperty(Object.prototype, "declarations", { configurable: true, value: {} });
    Object.defineProperty(Object.prototype, "keywords", { configurable: true, value: {} });
    try {
      const direct = createMerger({ cache: false });
      const scoped = createMerger({
        cache: false,
        plugins: [{ name: "scoped", resolveFamily: () => null, resolve: () => null }],
      });
      const indexed = createMerger({
        cache: false,
        plugins: [{ name: "global", resolve: () => null }],
      });

      expect(direct("p:1 p:2")).toEqual("p:2");
      expect(direct("p:1@hover p:2@hover")).toEqual("p:2@hover");
      expect(direct("block block")).toEqual("block");
      expect(scoped("p:1 p:2 p:3 p:4 p:5 p:6 p:7 p:8 p:9 p:10 p:11 p:12 p:13 p:14 p:15 p:16")).toEqual("p:16");
      expect(indexed("a:1 b:1 c:1 d:1 e:1 f:1 g:1 h:1 i:1 j:1 k:1 l:1 m:1 n:1 o:1 p:1")).toEqual("a:1 b:1 c:1 d:1 e:1 f:1 g:1 h:1 i:1 j:1 k:1 l:1 m:1 n:1 o:1 p:1");
    } finally {
      if (previousChildren === undefined) delete (Object.prototype as Record<string, unknown>).children;
      else Object.defineProperty(Object.prototype, "children", previousChildren);
      if (previousPostings === undefined) delete (Object.prototype as Record<string, unknown>).postings;
      else Object.defineProperty(Object.prototype, "postings", previousPostings);
      if (previousWinners === undefined) delete (Object.prototype as Record<string, unknown>).winners;
      else Object.defineProperty(Object.prototype, "winners", previousWinners);
      if (previousDeclarations === undefined) delete (Object.prototype as Record<string, unknown>).declarations;
      else Object.defineProperty(Object.prototype, "declarations", previousDeclarations);
      if (previousKeywords === undefined) delete (Object.prototype as Record<string, unknown>).keywords;
      else Object.defineProperty(Object.prototype, "keywords", previousKeywords);
    }
  });

  it("keeps every internal array isolated from getter-only numeric prototype fields", () => {
    const previousZero = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    const previousOne = Object.getOwnPropertyDescriptor(Array.prototype, "1");
    const indexedInput = "a:1 b:1 c:1 d:1 e:1 f:1 g:1 h:1 i:1 j:1 k:1 l:1 m:1 n:1 o:1 p:1";
    let direct: string | undefined;
    let indexed: string | undefined;
    let error: unknown;
    Object.defineProperty(Array.prototype, "0", {
      configurable: true,
      get() {
        return "prototype-zero";
      },
    });
    Object.defineProperty(Array.prototype, "1", {
      configurable: true,
      get() {
        return "prototype-one";
      },
    });

    try {
      direct = createMerger({ cache: false })("p:1 p:2");
      indexed = createMerger({
        cache: false,
        plugins: [{ name: "global", resolve: () => null }],
      })(indexedInput);
    } catch (caught) {
      error = caught;
    } finally {
      if (previousZero === undefined) Reflect.deleteProperty(Array.prototype, "0");
      else Object.defineProperty(Array.prototype, "0", previousZero);
      if (previousOne === undefined) Reflect.deleteProperty(Array.prototype, "1");
      else Object.defineProperty(Array.prototype, "1", previousOne);
    }

    expect(error).toEqual(undefined);
    expect(direct).toEqual("p:2");
    expect(indexed).toEqual(indexedInput);
  });

  it("handles empty and single inputs", () => {
    expect(cn()).toEqual("");
    expect(cn("flex")).toEqual("flex");
    expect(cn(" \t\n ")).toEqual("");
    expect(cn("\n p:4\t p:8 \r")).toEqual("p:8");
  });

  it("reads only own keys from class dictionaries", () => {
    const dictionary = Object.assign(Object.create({ inherited: true }), { own: true });

    expect(cn(dictionary)).toEqual("own");
  });

  it("does not fall through to inherited dictionary values after an own key is deleted", () => {
    const dictionary = Object.create({ b: true }) as Record<string, unknown>;
    Object.defineProperty(dictionary, "a", {
      enumerable: true,
      get() {
        delete dictionary.b;
        return false;
      },
    });
    Object.defineProperty(dictionary, "b", {
      configurable: true,
      enumerable: true,
      value: false,
    });

    expect(cn(dictionary)).toEqual("");
  });

  it("snapshots a Proxy dictionary descriptor without reading its prototype fallback", () => {
    const target = Object.assign(Object.create({ own: true }), { own: false }) as Record<string, unknown>;
    let descriptorReads = 0;
    let fallbackReads = 0;
    const dictionary = new Proxy(target, {
      getOwnPropertyDescriptor(current, property) {
        const descriptor = Reflect.getOwnPropertyDescriptor(current, property);
        if (property === "own") {
          descriptorReads++;
          if (descriptorReads === 2) Reflect.deleteProperty(current, property);
        }
        return descriptor;
      },
      get(current, property, receiver) {
        if (property === "own") fallbackReads++;
        return Reflect.get(current, property, receiver);
      },
    });

    expect(cn(dictionary)).toEqual("");
    expect(fallbackReads).toEqual(0);
  });
});

describe("semantic merge — precise (default)", () => {
  it("keeps the later token for the same prefix", () => {
    expect(cn("p:4", "p:8")).toEqual("p:8");
  });

  it("filters class values while preserving surviving input order", () => {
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

  it("reuses wide static footprints without changing precise coverage", () => {
    const merge = createMerger({
      cache: false,
      conflicts: {
        keywords: {},
        overlaps: {
          narrow: "a",
          wide: ["a", "b", "c", "d", "e"],
        },
      },
    });

    expect(merge("narrow:1 wide:2")).toEqual("wide:2");
    expect(merge("wide:1 narrow:2")).toEqual("wide:1 narrow:2");
    expect(merge("wide:1 wide:2")).toEqual("wide:2");
    expect(merge("narrow:1 wide:2")).toEqual("wide:2");
  });

  it("does not split arbitrary values", () => {
    expect(cn("grid-cols:[repeat(3, 1fr)]", "p:4")).toEqual("grid-cols:[repeat(3, 1fr)] p:4");
    expect(cn('content:["hello world"] content:["good bye"]')).toEqual('content:["good bye"]');
  });

  it("ignores CSS block-comment delimiters inside attached literals", () => {
    expect(cn("x:fn(/*)*/@fake)@hover", "x:2@hover")).toEqual("x:2@hover");
    expect(cn("x:[/*]*/@fake]@hover", "x:2@hover")).toEqual("x:2@hover");
  });

  it("does not expand group syntax inside attached literals", () => {
    expect(cn('content:["{a;b}"]')).toEqual('content:["{a;b}"]');
    expect(cn("custom:fn({a;b})")).toEqual("custom:fn({a;b})");
    expect(cn("custom:fn(a\\) {b;c})")).toEqual("custom:fn(a\\) {b;c})");
    expect(cn("custom:fn(a\\( {b;c})")).toEqual("custom:fn(a\\( {b;c})");
    expect(cn('content:["{a;b}"] {p:1;m:2}@hover custom:fn({c;d})')).toEqual('content:["{a;b}"] p:1@hover m:2@hover custom:fn({c;d})');
    expect(cn('{content:["{a;b}"];p:1}@hover')).toEqual('content:["{a;b}"]@hover p:1@hover');
  });

  it("expands a group nested in a group body", () => {
    expect(cn("{p:1;{m:2}@hover}@md")).toEqual("p:1@md m:2@hover@md");
    expect(cn('{p:1;{content:["{a;b}"]}@hover}@md')).toEqual('p:1@md content:["{a;b}"]@hover@md');
  });
});

describe("important cascade", () => {
  it("lets important beat non-important regardless of order", () => {
    expect(cn("p:4!", "p:8")).toEqual("p:4!");
    expect(cn("p:4", "p:8!")).toEqual("p:8!");
  });

  it("keeps partial-overlap tokens when importance differs", () => {
    expect(cn("p:4", "px:8!")).toEqual("p:4 px:8!");
    expect(cn("px:4!", "p:8")).toEqual("px:4! p:8");
    expect(cnSymmetric("p:4", "px:8!")).toEqual("p:4 px:8!");
    expect(cnSymmetric("px:4!", "p:8")).toEqual("px:4! p:8");
  });

  it("drops the non-important token when the important footprint fully covers it", () => {
    expect(cn("px:4", "p:8!")).toEqual("p:8!");
    expect(cn("p:4!", "px:8")).toEqual("p:4!");
    expect(cnSymmetric("px:4", "p:8!")).toEqual("p:8!");
    expect(cnSymmetric("p:4!", "px:8")).toEqual("p:4!");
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

  it("keys direct conflicts by namespace, prefix, and ordered conditions", () => {
    const merge = createMerger({ cache: false });

    expect(merge("tone:warm", "tone:cool")).toEqual("tone:cool");
    expect(merge("tone:warm!", "tone:cool")).toEqual("tone:warm!");
    expect(merge("tone:warm! tone:cool tone:cold!")).toEqual("tone:cold!");
    expect(merge("tone:warm tone:cool! tone:cold")).toEqual("tone:cool!");
    expect(merge("tone:warm@hover", "tone:cool@hover")).toEqual("tone:cool@hover");
    expect(merge("tone:warm@hover", "tone:cool@focus")).toEqual("tone:warm@hover tone:cool@focus");
    expect(merge("tone:warm@hover@md", "tone:cool@md@hover")).toEqual("tone:warm@hover@md tone:cool@md@hover");
    expect(merge("tone", "tone:value")).toEqual("tone tone:value");
  });

  it("promotes a singleton atom when composed metadata shares it", () => {
    const merge = createMerger({
      conflicts: { keywords: {}, overlaps: { edge: "edge" } },
      plugins: [{ name: "box", conflicts: { keywords: {}, overlaps: { box: ["edge", "other"] } } }],
      cache: false,
    });

    expect(merge("edge:1", "edge:2")).toEqual("edge:2");
    expect(merge("edge:1", "box:2")).toEqual("box:2");
    expect(merge("box:1", "edge:2")).toEqual("box:1 edge:2");
    expect(merge("edge:1!", "box:2")).toEqual("edge:1! box:2");
    expect(merge("edge:1@hover", "box:2")).toEqual("edge:1@hover box:2");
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

  it("receives directional coverage and the default verdict", () => {
    const seen: { covers: boolean; earlierCoversLater: boolean; defaultDrop: ResolveVerdict }[] = [];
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
    expect(seen).toEqual([{ covers: true, earlierCoversLater: true, defaultDrop: "earlier" }]);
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

  it("executes hooks for every repeated input when caching is disabled", () => {
    let calls = 0;
    const merge = createMerger({
      cache: false,
      plugins: [
        {
          name: "count",
          tokens(tokens) {
            calls++;
            return tokens;
          },
        },
      ],
    });

    expect(merge("p:1")).toEqual("p:1");
    expect(merge("p:1")).toEqual("p:1");
    expect(calls).toEqual(2);
  });

  it("shares one LRU budget across normal and tagged-template calls", () => {
    let calls = 0;
    const merge = createMerger({
      cache: { max: 2 },
      plugins: [
        {
          name: "count",
          tokens(tokens) {
            calls++;
            return tokens;
          },
        },
      ],
    });
    const firstSite = (value: number) => merge`p:${value}`;
    const secondSite = (value: number) => merge`m:${value}`;

    expect(firstSite(1)).toEqual("p:1");
    expect(secondSite(2)).toEqual("m:2");
    expect(merge("w:3")).toEqual("w:3");
    expect(firstSite(1)).toEqual("p:1");
    expect(calls).toEqual(4);
  });

  it("rejects non-finite and fractional cache bounds", () => {
    const infinite = protocolError(() => createMerger({ cache: { max: Number.POSITIVE_INFINITY } }));
    const fractional = protocolError(() => createMerger({ cache: { max: 1.5 } }));
    const negative = protocolError(() => createMerger({ cache: { max: -1 } }));

    expect(infinite.code).toEqual("INVALID_CACHE_OPTIONS");
    expect(infinite.message).toEqual("[TeaCSS merge:INVALID_CACHE_OPTIONS] options.cache.max must be a finite non-negative integer");
    expect(fractional.code).toEqual("INVALID_CACHE_OPTIONS");
    expect(negative.code).toEqual("INVALID_CACHE_OPTIONS");
  });
});

describe("token transform protocol", () => {
  it("runs a singleton transform before returning its raw token", () => {
    let calls = 0;
    const merge = createMerger({
      cache: false,
      plugins: [
        {
          name: "singleton",
          tokens() {
            calls++;
            return ["p:2@hover"];
          },
        },
      ],
    });

    expect(merge("source")).toEqual("p:2@hover");
    expect(calls).toEqual(1);
  });

  it("receives group-expanded input tokens", () => {
    let seen: readonly string[] = [];
    const merge = createMerger({
      plugins: [
        {
          name: "inspect-expanded",
          tokens(tokens) {
            seen = tokens;
            return tokens;
          },
        },
      ],
    });

    expect(merge("{p:1;m:2}@hover")).toEqual("p:1@hover m:2@hover");
    expect(seen).toEqual(["p:1@hover", "m:2@hover"]);
  });

  it("runs readonly transforms in order and requires separate output elements", () => {
    let secondInput: readonly string[] = [];
    const merge = createMerger({
      plugins: [
        { name: "expand", tokens: () => ["p:1", "m:1"] },
        {
          name: "inspect",
          tokens(tokens) {
            secondInput = tokens;
            return ["p:2", tokens[1]];
          },
        },
      ],
    });

    expect(merge("source")).toEqual("p:2 m:1");
    expect(secondInput).toEqual(["p:1", "m:1"]);
  });

  it("lets an empty transform result delete every token", () => {
    const merge = createMerger({ plugins: [{ name: "delete", tokens: () => [] }] });

    expect(merge("p:1 m:1")).toEqual("");
  });

  it("rejects a non-array transform result", () => {
    const plugin = { name: "invalid", tokens: () => "p:1" } as unknown as MergerPlugin;
    const error = protocolError(() => createMerger({ plugins: [plugin] })("source"));

    expect(error.code).toEqual("INVALID_TOKEN_TRANSFORM_RESULT");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_TOKEN_TRANSFORM_RESULT] plugin "invalid" tokens() must return an array of individual non-empty class tokens');
    expect(error.plugin).toEqual("invalid");
    expect(error.hook).toEqual("tokens");
  });

  it("rejects a non-string transform element", () => {
    const plugin = { name: "invalid", tokens: () => [1] } as unknown as MergerPlugin;
    const error = protocolError(() => createMerger({ plugins: [plugin] })("source"));

    expect(error.code).toEqual("INVALID_TOKEN_TRANSFORM_RESULT");
    expect(error.hook).toEqual("tokens");
  });

  it("rejects an empty transform element", () => {
    const merge = createMerger({ plugins: [{ name: "invalid", tokens: () => [""] }] });
    const error = protocolError(() => merge("source"));

    expect(error.code).toEqual("INVALID_TOKEN_TRANSFORM_RESULT");
    expect(error.hook).toEqual("tokens");
  });

  it("rejects a whitespace-containing transform element without splitting it", () => {
    const merge = createMerger({ plugins: [{ name: "invalid", tokens: () => ["p:1 m:1"] }] });
    const error = protocolError(() => merge("source"));

    expect(error.code).toEqual("INVALID_TOKEN_TRANSFORM_RESULT");
    expect(error.hook).toEqual("tokens");
  });

  it("accepts one transformed token with whitespace inside an attached bracket literal", () => {
    const merge = createMerger({ plugins: [{ name: "literal", tokens: () => ['content:["hello world"]'] }] });

    expect(merge("source")).toEqual('content:["hello world"]');
  });

  it("validates and snapshots transform arrays without trusting their iterator", () => {
    const output = new Proxy(["bad token"], {
      get(target, property, receiver) {
        if (property === Symbol.iterator)
          return function* validIterator() {
            yield "p:1";
          };
        return Reflect.get(target, property, receiver);
      },
    });
    const merge = createMerger({ plugins: [{ name: "iterator", tokens: () => output }] });
    const error = protocolError(() => merge("source"));

    expect(error.code).toEqual("INVALID_TOKEN_TRANSFORM_RESULT");
    expect(error.hook).toEqual("tokens");
  });

  it("snapshots a Proxy transform slot before its descriptor trap deletes it", () => {
    let fallbackReads = 0;
    const output = new Proxy(["p:2"], {
      getOwnPropertyDescriptor(target, property) {
        const descriptor = Reflect.getOwnPropertyDescriptor(target, property);
        if (property === "0") Reflect.deleteProperty(target, property);
        return descriptor;
      },
      get(target, property, receiver) {
        if (property === "0") {
          fallbackReads++;
          return "polluted";
        }
        return Reflect.get(target, property, receiver);
      },
    });
    const merge = createMerger({ cache: false, plugins: [{ name: "snapshot", tokens: () => output }] });

    expect(merge("source")).toEqual("p:2");
    expect(fallbackReads).toEqual(0);
  });

  it("rejects holes in transform arrays", () => {
    const output = new Array(1) as string[];
    const merge = createMerger({ plugins: [{ name: "sparse", tokens: () => output }] });
    const error = protocolError(() => merge("source"));

    expect(error.code).toEqual("INVALID_TOKEN_TRANSFORM_RESULT");
    expect(error.hook).toEqual("tokens");
  });

  it("rejects a transform array with a forged infinite length", () => {
    const output = forgedLengthArray(["p:1"], Number.POSITIVE_INFINITY);
    const merge = createMerger({ plugins: [{ name: "length", tokens: () => output }] });
    const error = protocolError(() => merge("source"));

    expect(error.code).toEqual("INVALID_TOKEN_TRANSFORM_RESULT");
    expect(error.hook).toEqual("tokens");
  });

  it("does not expand a no-whitespace group-like transformed raw", () => {
    const merge = createMerger({ plugins: [{ name: "group-like", tokens: () => ["{p:1;m:2}@hover"] }] });

    expect(merge("source")).toEqual("{p:1;m:2}@hover");
  });

  it("uses the existing parser result for a structurally malformed transformed raw", () => {
    let malformed: MergerTokenView | undefined;
    const merge = createMerger({
      plugins: [
        {
          name: "malformed",
          tokens: () => ["p:1", "p:[unterminated"],
          group(token) {
            if (token.raw === "p:[unterminated") malformed = token;
            return null;
          },
        },
      ],
    });

    expect(merge("source")).toEqual("p:[unterminated");
    expect(malformed).toEqual({
      raw: "p:[unterminated",
      prefix: "p",
      body: "p:[unterminated",
      value: "[unterminated",
      keyword: false,
      conditions: [],
      important: false,
    });
  });

  it("shares one parsed view while duplicate occurrences keep stable ids", () => {
    let firstPreview: MergerTokenView | undefined;
    let secondPreview: MergerTokenView | undefined;
    const classified: MergerTokenView[] = [];
    let occurrences: readonly MergerTokenOccurrence[] = [];
    const plugin = {
      name: "identity",
      tokens(_tokens: readonly string[], { viewToken }: { readonly viewToken: (raw: string) => MergerTokenView }) {
        firstPreview = viewToken("x:2");
        secondPreview = viewToken("x:2");
        return ["x:2", "x:2"];
      },
      group(token: MergerTokenView) {
        classified.push(token);
        return null;
      },
      finalize(tokens: readonly MergerTokenOccurrence[]) {
        occurrences = tokens;
        return null;
      },
    } as MergerPlugin;
    const merge = createMerger({ plugins: [plugin] });

    expect(merge("source")).toEqual("x:2");
    expect(firstPreview === secondPreview).toEqual(true);
    expect(firstPreview === classified[0]).toEqual(true);
    expect(classified[0] === classified[1]).toEqual(true);
    expect(occurrences[0].id).toEqual(0);
    expect(occurrences[1].id).toEqual(1);
    expect(occurrences[0].view === occurrences[1].view).toEqual(true);
    expect(occurrences[0].atoms).toEqual(["@teacss/classes:declaration:x"]);
    expect(occurrences[1].atoms).toEqual(["@teacss/classes:declaration:x"]);
  });
});

describe("classification protocol", () => {
  it("uses the first dynamic group result other than null", () => {
    const calls: string[] = [];
    const merge = createMerger({
      plugins: [
        {
          name: "first",
          group() {
            calls.push("first");
            return null;
          },
        },
        {
          name: "second",
          group() {
            calls.push("second");
            return "shared";
          },
        },
        {
          name: "third",
          group() {
            calls.push("third");
            return "other";
          },
        },
      ],
    });

    expect(merge("a:1", "b:2")).toEqual("b:2");
    expect(calls).toEqual(["first", "second", "first", "second"]);
  });

  it("deduplicates dynamic atoms without changing their order", () => {
    let atoms: readonly string[] = [];
    const merge = createMerger({
      plugins: [
        {
          name: "ordered",
          group: () => ["b", "a", "b"],
          finalize(tokens) {
            atoms = tokens[0].atoms;
            return null;
          },
        },
      ],
    });

    expect(merge("x:1")).toEqual("x:1");
    expect(atoms).toEqual(["b", "a"]);
  });

  it("rejects an empty string group result", () => {
    const merge = createMerger({ plugins: [{ name: "invalid", group: () => "" }] });
    const error = protocolError(() => merge("x:1"));

    expect(error.code).toEqual("INVALID_GROUP_RESULT");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_GROUP_RESULT] plugin "invalid" group() must return null, MERGE_OPAQUE, or at least one non-empty atom');
    expect(error.plugin).toEqual("invalid");
    expect(error.hook).toEqual("group");
  });

  it("rejects an empty array group result", () => {
    const merge = createMerger({ plugins: [{ name: "invalid", group: () => [] }] });
    const error = protocolError(() => merge("x:1"));

    expect(error.code).toEqual("INVALID_GROUP_RESULT");
    expect(error.hook).toEqual("group");
  });

  it("rejects a non-atom group result", () => {
    const plugin = { name: "invalid", group: () => true } as unknown as MergerPlugin;
    const error = protocolError(() => createMerger({ plugins: [plugin] })("x:1"));

    expect(error.code).toEqual("INVALID_GROUP_RESULT");
    expect(error.hook).toEqual("group");
  });

  it("validates group atoms without trusting their iterator", () => {
    const atoms = new Proxy([""], {
      get(target, property, receiver) {
        if (property === Symbol.iterator)
          return function* validIterator() {
            yield "shared";
          };
        return Reflect.get(target, property, receiver);
      },
    });
    const merge = createMerger({ plugins: [{ name: "iterator", group: () => atoms }] });
    const error = protocolError(() => merge("x:1"));

    expect(error.code).toEqual("INVALID_GROUP_RESULT");
    expect(error.hook).toEqual("group");
  });

  it("snapshots a Proxy group atom before its descriptor trap deletes it", () => {
    let fallbackReads = 0;
    const atoms = new Proxy(["shared"], {
      getOwnPropertyDescriptor(target, property) {
        const descriptor = Reflect.getOwnPropertyDescriptor(target, property);
        if (property === "0") Reflect.deleteProperty(target, property);
        return descriptor;
      },
      get(target, property, receiver) {
        if (property === "0") {
          fallbackReads++;
          return "polluted";
        }
        return Reflect.get(target, property, receiver);
      },
    });
    const merge = createMerger({ cache: false, plugins: [{ name: "snapshot", group: () => atoms }] });

    expect(merge("x:1")).toEqual("x:1");
    expect(fallbackReads).toEqual(0);
  });

  it("rejects group atoms with a forged fractional length", () => {
    const atoms = forgedLengthArray(["shared"], 0.5);
    const merge = createMerger({ plugins: [{ name: "length", group: () => atoms }] });
    const error = protocolError(() => merge("x:1"));

    expect(error.code).toEqual("INVALID_GROUP_RESULT");
    expect(error.hook).toEqual("group");
  });

  it("keeps only the last exact opaque occurrence at its original position", () => {
    let finalized: readonly MergerTokenOccurrence[] = [];
    let resolveCalls = 0;
    const plugin = {
      name: "opaque",
      group(token: MergerTokenView) {
        return token.raw === "opaque" ? MERGE_OPAQUE : null;
      },
      finalize(tokens: readonly MergerTokenOccurrence[]) {
        finalized = tokens;
        return null;
      },
      resolve() {
        resolveCalls++;
        return null;
      },
    } as MergerPlugin;
    const merge = createMerger({ plugins: [plugin] });

    expect(merge("opaque p:1 p:2 opaque")).toEqual("p:2 opaque");
    expect(finalized.length).toEqual(2);
    expect(finalized[0].id).toEqual(1);
    expect(finalized[1].id).toEqual(2);
    expect(resolveCalls).toEqual(1);
  });

  it("treats condition and important markers as part of opaque identity", () => {
    const merge = createMerger({ plugins: [{ name: "opaque", group: () => MERGE_OPAQUE }] });

    expect(merge("x x! x@hover x")).toEqual("x! x@hover x");
  });
});

describe("finalizer protocol", () => {
  it("keeps singleton classification and finalization observable", () => {
    let grouped: MergerTokenView | undefined;
    let finalized: readonly MergerTokenOccurrence[] = [];
    const merge = createMerger({
      cache: false,
      plugins: [
        {
          name: "singleton",
          group(token) {
            grouped = token;
            return "shared";
          },
          finalize(tokens) {
            finalized = tokens;
            return [tokens[0].id];
          },
        },
      ],
    });

    expect(merge("p:1")).toEqual("");
    expect(grouped?.raw).toEqual("p:1");
    expect(finalized.length).toEqual(1);
    expect(finalized[0].id).toEqual(0);
    expect(finalized[0].atoms).toEqual(["shared"]);
  });

  it("runs finalizers in order over current non-opaque survivors", () => {
    let firstInput: readonly number[] = [];
    let secondInput: readonly number[] = [];
    const first = {
      name: "first",
      finalize(tokens: readonly MergerTokenOccurrence[]) {
        firstInput = [tokens[0].id, tokens[1].id, tokens[2].id];
        return [tokens[1].id];
      },
    } as MergerPlugin;
    const second = {
      name: "second",
      finalize(tokens: readonly MergerTokenOccurrence[]) {
        secondInput = [tokens[0].id, tokens[1].id];
        return [tokens[0].id];
      },
    } as MergerPlugin;
    const merge = createMerger({ plugins: [first, second] });

    expect(merge("a:1 b:1 c:1")).toEqual("c:1");
    expect(firstInput).toEqual([0, 1, 2]);
    expect(secondInput).toEqual([0, 2]);
  });

  it("treats null and an empty id list as no drops", () => {
    let secondInput: readonly number[] = [];
    const first = { name: "null", finalize: () => null } as MergerPlugin;
    const second = {
      name: "empty",
      finalize(tokens: readonly MergerTokenOccurrence[]) {
        secondInput = [tokens[0].id, tokens[1].id];
        return [];
      },
    } as MergerPlugin;
    const merge = createMerger({ plugins: [first, second] });

    expect(merge("a:1 b:1")).toEqual("a:1 b:1");
    expect(secondInput).toEqual([0, 1]);
  });

  it("rejects an undefined finalizer result", () => {
    const plugin = { name: "invalid", finalize: () => undefined } as unknown as MergerPlugin;
    const error = protocolError(() => createMerger({ plugins: [plugin] })("a:1"));

    expect(error.code).toEqual("INVALID_FINALIZER_RESULT");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_FINALIZER_RESULT] plugin "invalid" finalize() returned invalid occurrence id undefined');
    expect(error.plugin).toEqual("invalid");
    expect(error.hook).toEqual("finalize");
  });

  it("rejects a non-integer occurrence id", () => {
    const plugin = { name: "invalid", finalize: () => [1.5] } as unknown as MergerPlugin;
    const error = protocolError(() => createMerger({ plugins: [plugin] })("a:1"));

    expect(error.code).toEqual("INVALID_FINALIZER_RESULT");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_FINALIZER_RESULT] plugin "invalid" finalize() returned invalid occurrence id 1.5');
    expect(error.plugin).toEqual("invalid");
    expect(error.hook).toEqual("finalize");
  });

  it("distinguishes bigint occurrence ids in diagnostics", () => {
    const plugin = { name: "invalid", finalize: () => [0n] } as unknown as MergerPlugin;
    const error = protocolError(() => createMerger({ plugins: [plugin] })("a:1"));

    expect(error.code).toEqual("INVALID_FINALIZER_RESULT");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_FINALIZER_RESULT] plugin "invalid" finalize() returned invalid occurrence id 0n');
    expect(error.plugin).toEqual("invalid");
    expect(error.hook).toEqual("finalize");
  });

  it("reports a protocol error for a non-coercible occurrence id", () => {
    const invalidId = Object.create(null);
    const plugin = { name: "invalid", finalize: () => [invalidId] } as unknown as MergerPlugin;
    const error = protocolError(() => createMerger({ plugins: [plugin] })("a:1"));

    expect(error.code).toEqual("INVALID_FINALIZER_RESULT");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_FINALIZER_RESULT] plugin "invalid" finalize() returned invalid occurrence id object');
    expect(error.plugin).toEqual("invalid");
    expect(error.hook).toEqual("finalize");
  });

  it("rejects an absent occurrence id", () => {
    const plugin = { name: "invalid", finalize: () => [99] } as unknown as MergerPlugin;
    const error = protocolError(() => createMerger({ plugins: [plugin] })("a:1"));

    expect(error.code).toEqual("INVALID_FINALIZER_RESULT");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_FINALIZER_RESULT] plugin "invalid" finalize() returned invalid occurrence id 99');
  });

  it("rejects a duplicate occurrence id", () => {
    const plugin = { name: "invalid", finalize: () => [0, 0] } as unknown as MergerPlugin;
    const error = protocolError(() => createMerger({ plugins: [plugin] })("a:1"));

    expect(error.code).toEqual("INVALID_FINALIZER_RESULT");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_FINALIZER_RESULT] plugin "invalid" finalize() returned invalid occurrence id 0');
  });

  it("validates finalizer ids without trusting their iterator", () => {
    const ids = new Proxy([99], {
      get(target, property, receiver) {
        if (property === Symbol.iterator) return () => [][Symbol.iterator]();
        return Reflect.get(target, property, receiver);
      },
    });
    const merge = createMerger({ plugins: [{ name: "iterator", finalize: () => ids }] });
    const error = protocolError(() => merge("a:1"));

    expect(error.code).toEqual("INVALID_FINALIZER_RESULT");
    expect(error.hook).toEqual("finalize");
  });

  it("snapshots a Proxy finalizer id before its descriptor trap deletes it", () => {
    let fallbackReads = 0;
    const ids = new Proxy([0], {
      getOwnPropertyDescriptor(target, property) {
        const descriptor = Reflect.getOwnPropertyDescriptor(target, property);
        if (property === "0") Reflect.deleteProperty(target, property);
        return descriptor;
      },
      get(target, property, receiver) {
        if (property === "0") {
          fallbackReads++;
          return 99;
        }
        return Reflect.get(target, property, receiver);
      },
    });
    const merge = createMerger({ cache: false, plugins: [{ name: "snapshot", finalize: () => ids }] });

    expect(merge("a:1 b:1")).toEqual("b:1");
    expect(fallbackReads).toEqual(0);
  });

  it("rejects a finalizer id array with a forged negative length", () => {
    const ids = forgedLengthArray([0], -1);
    const merge = createMerger({ plugins: [{ name: "length", finalize: () => ids }] });
    const error = protocolError(() => merge("a:1"));

    expect(error.code).toEqual("INVALID_FINALIZER_RESULT");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_FINALIZER_RESULT] plugin "length" finalize() result must have an integer length from 0 through 4294967294');
    expect(error.hook).toEqual("finalize");
  });

  it("rejects an id already dropped by an earlier finalizer", () => {
    const first = { name: "first", finalize: () => [0] } as unknown as MergerPlugin;
    const second = { name: "second", finalize: () => [0] } as unknown as MergerPlugin;
    const error = protocolError(() => createMerger({ plugins: [first, second] })("a:1 b:1"));

    expect(error.code).toEqual("INVALID_FINALIZER_RESULT");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_FINALIZER_RESULT] plugin "second" finalize() returned invalid occurrence id 0');
    expect(error.plugin).toEqual("second");
  });

  it("rejects an opaque occurrence id", () => {
    const opaque = { name: "opaque", group: (token: MergerTokenView) => (token.raw === "opaque" ? MERGE_OPAQUE : null) } as MergerPlugin;
    const invalid = { name: "invalid", finalize: () => [0] } as unknown as MergerPlugin;
    const error = protocolError(() => createMerger({ plugins: [opaque, invalid] })("opaque a:1"));

    expect(error.code).toEqual("INVALID_FINALIZER_RESULT");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_FINALIZER_RESULT] plugin "invalid" finalize() returned invalid occurrence id 0');
  });

  it("validates the entire id list before applying any drop or cache entry", () => {
    let attempts = 0;
    const plugin = {
      name: "atomic",
      finalize(tokens: readonly MergerTokenOccurrence[]) {
        attempts++;
        return attempts === 1 ? [tokens[0].id, 99] : null;
      },
    } as MergerPlugin;
    const merge = createMerger({ plugins: [plugin] });

    const firstError = protocolError(() => merge("a:1 b:1"));
    expect(firstError.code).toEqual("INVALID_FINALIZER_RESULT");
    expect(merge("a:1 b:1")).toEqual("a:1 b:1");
    expect(attempts).toEqual(2);
  });
});

describe("shape-driven pair resolution", () => {
  it("merges unsupported and empty values by structural footprints", () => {
    expect(cn("p:4", "p:invalid")).toEqual("p:invalid");
    expect(cn("p:invalid", "p:4")).toEqual("p:4");
    expect(cn("p:4", "p:")).toEqual("p:");
    expect(cn("px:4", "p:invalid")).toEqual("p:invalid");
    expect(cn("p:4", "px:invalid")).toEqual("p:4 px:invalid");
    expect(cn("p:4!", "p:invalid")).toEqual("p:4!");
    expect(cn("p:4@hover", "p:invalid")).toEqual("p:4@hover p:invalid");
    expect(cn("p:4@hover", "p:invalid@hover")).toEqual("p:invalid@hover");
  });

  it("requires an important token to cover the token it removes", () => {
    expect(cn("p:4", "px:8!")).toEqual("p:4 px:8!");
    expect(cn("px:4!", "p:8")).toEqual("px:4! p:8");
  });

  it("reports both real coverage directions independently from important ranking", () => {
    let seen: { readonly covers: boolean; readonly earlierCoversLater: boolean; readonly defaultDrop: ResolveVerdict } | undefined;
    const merge = createMerger({
      conflicts,
      plugins: [
        {
          name: "inspect-important",
          resolve(_earlier, _later, context) {
            seen = context;
            return null;
          },
        },
      ],
    });

    expect(merge("p:4", "px:8!")).toEqual("p:4 px:8!");
    expect(seen).toEqual({ covers: false, earlierCoversLater: true, defaultDrop: "none" });
  });

  it("keeps resolver coverage real in symmetric mode", () => {
    let seen: { readonly covers: boolean; readonly earlierCoversLater: boolean; readonly defaultDrop: ResolveVerdict } | undefined;
    const merge = createMerger({
      conflicts,
      overlap: "symmetric",
      plugins: [
        {
          name: "inspect-symmetric",
          resolve(_earlier, _later, context) {
            seen = context;
            return null;
          },
        },
      ],
    });

    expect(merge("p:4", "px:8")).toEqual("px:8");
    expect(seen).toEqual({ covers: false, earlierCoversLater: true, defaultDrop: "earlier" });
  });

  it("applies precise and symmetric coverage to dynamic footprints", () => {
    const plugin = {
      name: "dynamic",
      group(token: MergerTokenView) {
        if (token.prefix === "broad") return ["x", "y"];
        if (token.prefix === "narrow") return ["x"];
        return null;
      },
    } as MergerPlugin;
    const precise = createMerger({ plugins: [plugin] });
    const symmetric = createMerger({ overlap: "symmetric", plugins: [plugin] });

    expect(precise("broad:1", "narrow:2")).toEqual("broad:1 narrow:2");
    expect(precise("narrow:1", "broad:2")).toEqual("broad:2");
    expect(symmetric("broad:1", "narrow:2")).toEqual("narrow:2");
    expect(symmetric("narrow:1", "broad:2")).toEqual("broad:2");
  });

  it("keeps dynamic and reserved singleton identities on the linear path", () => {
    const plugin = {
      name: "singleton-identities",
      group(token: MergerTokenView) {
        if (token.prefix === "alias") return "@teacss/classes:declaration:x";
        if (token.prefix === "shared-a" || token.prefix === "shared-b") return "shared";
        return null;
      },
    } as MergerPlugin;
    const precise = createMerger({ plugins: [plugin], cache: false });
    const symmetric = createMerger({ overlap: "symmetric", plugins: [plugin], cache: false });

    expect(precise("x:1", "alias:2")).toEqual("alias:2");
    expect(precise("alias:1", "x:2")).toEqual("x:2");
    expect(precise("x:0 alias:1 x:2 alias:3 x:4 alias:5 x:6 alias:7 x:8 alias:9 x:10 alias:11 x:12 alias:13 x:14 alias:15")).toEqual("alias:15");
    expect(precise("shared-a:1!", "shared-b:2")).toEqual("shared-a:1!");
    expect(precise("shared-a:1@hover", "shared-b:2@focus")).toEqual("shared-a:1@hover shared-b:2@focus");
    expect(precise("shared-a:0! shared-b:1 shared-a:2! a:0 b:0 c:0 d:0 e:0 f:0 g:0 h:0 i:0 j:0 k:0 l:0 m:0")).toEqual("shared-a:2! a:0 b:0 c:0 d:0 e:0 f:0 g:0 h:0 i:0 j:0 k:0 l:0 m:0");
    expect(precise("shared-a:0@hover@md shared-b:1@md@hover shared-a:2@hover@md shared-b:3@md@hover a:0 b:0 c:0 d:0 e:0 f:0 g:0 h:0 i:0 j:0 k:0 l:0")).toEqual("shared-a:2@hover@md shared-b:3@md@hover a:0 b:0 c:0 d:0 e:0 f:0 g:0 h:0 i:0 j:0 k:0 l:0");
    expect(symmetric("shared-a:1", "shared-b:2")).toEqual("shared-b:2");
  });

  it("resolves singleton winners after finalizer drops", () => {
    const merge = createMerger({
      cache: false,
      plugins: [{ name: "drop-first", finalize: (tokens) => (tokens.length === 16 ? [tokens[0].id] : null) }],
    });

    expect(merge("x:0 x:1 x:2 x:3 x:4 x:5 x:6 x:7 x:8 x:9 x:10 x:11 x:12 x:13 x:14 x:15")).toEqual("x:15");
  });

  it("rejects an invalid resolver verdict", () => {
    const plugin = { name: "invalid", resolve: () => "invalid" } as unknown as MergerPlugin;
    const error = protocolError(() => createMerger({ plugins: [plugin] })("p:1 p:2"));

    expect(error.code).toEqual("INVALID_RESOLVE_RESULT");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_RESOLVE_RESULT] plugin "invalid" resolve() must return null, "earlier", "later", or "none"');
    expect(error.plugin).toEqual("invalid");
    expect(error.hook).toEqual("resolve");
  });

  it("uses the first resolver verdict other than null", () => {
    const calls: string[] = [];
    const merge = createMerger({
      plugins: [
        {
          name: "first",
          resolve() {
            calls.push("first");
            return null;
          },
        },
        {
          name: "second",
          resolve() {
            calls.push("second");
            return "none";
          },
        },
        {
          name: "third",
          resolve() {
            calls.push("third");
            return "earlier";
          },
        },
      ],
    });

    expect(merge("p:1 p:2")).toEqual("p:1 p:2");
    expect(calls).toEqual(["first", "second"]);
  });

  it("scopes resolvers to equal non-null families cached per occurrence", () => {
    const familyCalls: string[] = [];
    const resolveCalls: string[] = [];
    const merge = createMerger({
      plugins: [
        {
          name: "scoped",
          resolveFamily(token) {
            familyCalls.push(token.raw);
            return token.prefix === "x" || token.prefix === "alias" ? "x-family" : null;
          },
          resolve(earlier, later) {
            resolveCalls.push(`${earlier.raw}>${later.raw}`);
            return "none";
          },
        },
      ],
    });

    expect(merge("x:1 x:2 p:1 p:2 alias:3")).toEqual("x:1 x:2 p:2 alias:3");
    expect(familyCalls).toEqual(["x:1", "x:2", "p:1", "p:2", "alias:3"]);
    expect(resolveCalls).toEqual(["x:1>x:2"]);
  });

  it("rejects an invalid resolver family result", () => {
    const plugin = {
      name: "invalid",
      resolveFamily: () => "",
      resolve: () => null,
    } as unknown as MergerPlugin;
    const error = protocolError(() => createMerger({ plugins: [plugin] })("p:1"));

    expect(error.code).toEqual("INVALID_RESOLVE_FAMILY_RESULT");
    expect(error.message).toEqual('[TeaCSS merge:INVALID_RESOLVE_FAMILY_RESULT] plugin "invalid" resolveFamily() must return null or a non-empty string');
    expect(error.plugin).toEqual("invalid");
    expect(error.hook).toEqual("resolveFamily");
  });

  it("keeps dropped occurrences in the remaining pair traversal", () => {
    const merge = createMerger({
      plugins: [
        {
          name: "traversal",
          group: () => "shared",
          resolve(earlier, later) {
            if (earlier.raw === "a" && later.raw === "b") return "later";
            if (earlier.raw === "b" && later.raw === "c") return "later";
            return "none";
          },
        },
      ],
    });

    expect(merge("a b c")).toEqual("a");
  });

  it("keeps intersecting pair traversal in occurrence order", () => {
    const calls: string[] = [];
    const merge = createMerger({
      plugins: [
        {
          name: "ordered-traversal",
          group(token) {
            if (token.prefix === "a" || token.prefix === "e") return ["x", "y"];
            if (token.prefix === "b" || token.prefix === "d") return "x";
            if (token.prefix === "c") return "y";
            return null;
          },
          resolve(earlier, later) {
            calls.push(`${earlier.raw}>${later.raw}`);
            return "none";
          },
        },
      ],
    });

    const input = "a:1 b:1@hover c:1 d:1@hover e:1 f0 f1 f2 f3 f4 f5 f6 f7 f8 f9 f10";

    expect(merge(input)).toEqual(input);
    expect(calls).toEqual(["a:1>c:1", "a:1>e:1", "b:1@hover>d:1@hover", "c:1>e:1"]);
  });

  it("keeps pair order when dense wide footprints fall back to a direct scan", () => {
    const calls: string[] = [];
    const merge = createMerger({
      plugins: [
        {
          name: "wide-fallback",
          group: () => ["a", "b", "c", "d", "e"],
          resolve(earlier, later) {
            calls.push(`${earlier.raw}>${later.raw}`);
            return "none";
          },
        },
      ],
    });
    const input = "a b c d e f g h i j k l m n o p";

    expect(merge(input)).toEqual(input);
    expect(calls.length).toEqual(120);
    expect(calls.slice(0, 4)).toEqual(["a>b", "a>c", "a>d", "a>e"]);
    expect(calls[14]).toEqual("a>p");
    expect(calls[15]).toEqual("b>c");
    expect(calls[28]).toEqual("b>p");
    expect(calls[29]).toEqual("c>d");
    expect(calls[119]).toEqual("o>p");
  });

  it("keeps an earlier dropped occurrence in pair traversal", () => {
    const calls: string[] = [];
    const merge = createMerger({
      plugins: [
        {
          name: "earlier-dropped-traversal",
          group: (token) => (token.raw === "a" || token.raw === "b" || token.raw === "c" ? "shared" : null),
          resolve(earlier, later) {
            calls.push(`${earlier.raw}>${later.raw}`);
            if (earlier.raw === "a" && later.raw === "b") return "earlier";
            if (earlier.raw === "a" && later.raw === "c") return "later";
            return "none";
          },
        },
      ],
    });

    expect(merge("a b c f0 f1 f2 f3 f4 f5 f6 f7 f8 f9 f10 f11 f12")).toEqual("b f0 f1 f2 f3 f4 f5 f6 f7 f8 f9 f10 f11 f12");
    expect(calls).toEqual(["a>b", "a>c", "b>c"]);
  });

  it("excludes occurrences dropped by finalizers from pair traversal", () => {
    const calls: string[] = [];
    const merge = createMerger({
      plugins: [
        {
          name: "finalized-traversal",
          group: (token) => (token.raw === "a" || token.raw === "b" || token.raw === "c" ? "shared" : null),
          finalize: () => [1],
          resolve(earlier, later) {
            calls.push(`${earlier.raw}>${later.raw}`);
            return "none";
          },
        },
      ],
    });

    expect(merge("a b c f0 f1 f2 f3 f4 f5 f6 f7 f8 f9 f10 f11 f12 f13")).toEqual("a c f0 f1 f2 f3 f4 f5 f6 f7 f8 f9 f10 f11 f12 f13");
    expect(calls).toEqual(["a>c"]);
  });
});

describe("hook invocation and failure atomicity", () => {
  it("invokes every captured hook with undefined this", () => {
    const seen: unknown[] = [];
    const plugin = {
      name: "this-void",
      tokens(this: unknown, tokens: readonly string[]) {
        seen.push(this);
        return tokens;
      },
      group(this: unknown) {
        seen.push(this);
        return null;
      },
      finalize(this: unknown) {
        seen.push(this);
        return null;
      },
      resolveFamily(this: unknown) {
        seen.push(this);
        return "shared";
      },
      resolve(this: unknown) {
        seen.push(this);
        return null;
      },
    } as MergerPlugin;
    const merge = createMerger({ plugins: [plugin] });

    expect(merge("p:1 p:2")).toEqual("p:2");
    expect(seen).toEqual([undefined, undefined, undefined, undefined, undefined, undefined, undefined]);
  });

  it("propagates a tokens hook exception by identity", () => {
    const sentinel = new Error("tokens");
    const merge = createMerger({
      plugins: [
        {
          name: "throw",
          tokens: () => {
            throw sentinel;
          },
        },
      ],
    });

    expect(captureError(() => merge("p:1")) === sentinel).toEqual(true);
  });

  it("propagates a group hook exception by identity", () => {
    const sentinel = new Error("group");
    const merge = createMerger({
      plugins: [
        {
          name: "throw",
          group: () => {
            throw sentinel;
          },
        },
      ],
    });

    expect(captureError(() => merge("p:1")) === sentinel).toEqual(true);
  });

  it("propagates a finalizer hook exception by identity", () => {
    const sentinel = new Error("finalize");
    const plugin = {
      name: "throw",
      finalize: () => {
        throw sentinel;
      },
    } as MergerPlugin;
    const merge = createMerger({ plugins: [plugin] });

    expect(captureError(() => merge("p:1")) === sentinel).toEqual(true);
  });

  it("propagates a resolver hook exception by identity", () => {
    const sentinel = new Error("resolve");
    const merge = createMerger({
      plugins: [
        {
          name: "throw",
          resolve: () => {
            throw sentinel;
          },
        },
      ],
    });

    expect(captureError(() => merge("p:1 p:2")) === sentinel).toEqual(true);
  });

  it("propagates a resolver-family hook exception by identity", () => {
    const sentinel = new Error("resolveFamily");
    const merge = createMerger({
      plugins: [
        {
          name: "throw",
          resolveFamily: () => {
            throw sentinel;
          },
          resolve: () => null,
        },
      ],
    });

    expect(captureError(() => merge("p:1")) === sentinel).toEqual(true);
  });

  it("does not cache a failed normal invocation", () => {
    const sentinel = new Error("once");
    let calls = 0;
    const merge = createMerger({
      plugins: [
        {
          name: "once",
          tokens() {
            calls++;
            if (calls === 1) throw sentinel;
            return ["ok"];
          },
        },
      ],
    });

    expect(captureError(() => merge("source")) === sentinel).toEqual(true);
    expect(merge("source")).toEqual("ok");
    expect(calls).toEqual(2);
  });

  it("does not cache a failed tagged-template invocation", () => {
    let calls = 0;
    const merge = createMerger({
      plugins: [
        {
          name: "once",
          tokens() {
            calls++;
            if (calls === 1) return ["bad token"];
            return ["ok"];
          },
        },
      ],
    });
    const render = () => merge`source`;

    expect(protocolError(render).code).toEqual("INVALID_TOKEN_TRANSFORM_RESULT");
    expect(render()).toEqual("ok");
    expect(calls).toEqual(2);
  });

  it("preserves bounded input LRU behavior", () => {
    let calls = 0;
    const merge = createMerger({
      cache: { max: 1 },
      plugins: [
        {
          name: "count",
          tokens(tokens) {
            calls++;
            return tokens;
          },
        },
      ],
    });

    expect(merge("a")).toEqual("a");
    expect(merge("a")).toEqual("a");
    expect(merge("b")).toEqual("b");
    expect(merge("a")).toEqual("a");
    expect(calls).toEqual(3);
  });
});
