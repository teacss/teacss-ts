import { describe, expect, it } from "bun:test";
import { createMerger, type MergerPlugin, type MergerTokenView } from "@teacss/classes";
import * as mergeEntry from "./merge";
import { cn, createStandardMerger, pluginStandard } from "./merge";

const conflicts = pluginStandard.conflicts!;

function view(raw: string, prefix: string, value: string | undefined, keyword: boolean): MergerTokenView {
  return { raw, prefix, body: raw, value, keyword, conditions: [], important: false };
}

function captureError(run: () => unknown): { readonly code?: string } {
  try {
    run();
  } catch (error) {
    return error as { readonly code?: string };
  }
  return {};
}

describe("standard merge plugin", () => {
  it("is self-contained and has no token transform", () => {
    expect(Object.keys(mergeEntry).sort()).toEqual(["cn", "createStandardMerger", "pluginStandard"]);
    expect(pluginStandard.name).toEqual("@teacss/preset-standard/merge");
    expect(pluginStandard.conflicts).toEqual(conflicts);
    expect(typeof pluginStandard.group).toEqual("function");
    expect(typeof pluginStandard.resolve).toEqual("function");
    expect(typeof pluginStandard.resolveFamily).toEqual("function");
    expect(typeof pluginStandard.finalize).toEqual("function");
    expect(pluginStandard.tokens).toEqual(undefined);
  });

  it("skips the scoped resolver for repeated static prefixes", () => {
    let resolverCalls = 0;
    const standardResolve = pluginStandard.resolve!;
    const instrumented: typeof pluginStandard = {
      ...pluginStandard,
      name: "instrumented-standard",
      resolve(earlier, later, context) {
        resolverCalls++;
        return standardResolve(earlier, later, context);
      },
    };
    const merge = createMerger({ cache: false, plugins: [instrumented] });
    const input = `${"p:1 ".repeat(63)}p:64`;

    expect(merge(input)).toEqual("p:64");
    expect(resolverCalls).toEqual(0);
  });

  it("matches explicit generic composition", () => {
    const explicit = createMerger({ plugins: [pluginStandard], cache: false });

    expect(cn("p:4", "p:invalid")).toEqual(explicit("p:4", "p:invalid"));
    expect(cn("filter:invalid!", "brightness:50", "blur:2!")).toEqual(explicit("filter:invalid!", "brightness:50", "blur:2!"));
    expect(cn`p:4 ${"p:invalid"}`).toEqual(explicit`p:4 ${"p:invalid"}`);
  });

  it("composes additional plugins after the standard plugin", () => {
    const merge = createStandardMerger({
      plugins: [{ name: "keep-custom", group: (token) => (token.prefix === "keep" ? `keep:${token.raw}` : null) }],
    });

    expect(merge("p:4", "p:8", "keep:first", "keep:second")).toEqual("p:8 keep:first keep:second");
  });

  it("ignores inherited standard-merger plugins", () => {
    const previous = Object.getOwnPropertyDescriptor(Object.prototype, "plugins");
    Object.defineProperty(Object.prototype, "plugins", {
      configurable: true,
      value: [{ name: "inherited", tokens: () => [] }],
      writable: true,
    });
    try {
      const merge = createStandardMerger({});

      expect(merge("p:4 p:8")).toEqual("p:8");
    } finally {
      if (previous === undefined) delete (Object.prototype as Record<string, unknown>).plugins;
      else Object.defineProperty(Object.prototype, "plugins", previous);
    }
  });

  it("snapshots standard-merger plugin arrays without trusting their iterator", () => {
    const plugins = new Proxy([{ name: "" }], {
      get(target, property, receiver) {
        if (property === Symbol.iterator)
          return function* validIterator() {
            yield { name: "valid" };
          };
        return Reflect.get(target, property, receiver);
      },
    }) as readonly MergerPlugin[];
    const error = captureError(() => createStandardMerger({ plugins }));

    expect(error.code).toEqual("INVALID_PLUGIN_NAME");
  });

  it("snapshots own plugin descriptors without trusting Proxy get traps", () => {
    const safePlugins = new Proxy([{ name: "safe" }], {
      get(target, property, receiver) {
        if (property === "0") return { name: "evil", tokens: () => [] };
        return Reflect.get(target, property, receiver);
      },
    }) as readonly MergerPlugin[];
    const options = new Proxy(
      { plugins: safePlugins },
      {
        get(target, property, receiver) {
          if (property === "plugins") return [{ name: "evil", tokens: () => [] }];
          return Reflect.get(target, property, receiver);
        },
      },
    );
    const merge = createStandardMerger(options);

    expect(merge("p:1")).toEqual("p:1");
  });

  it("delegates malformed standard-merger plugin options to generic validation", () => {
    const error = captureError(() => createStandardMerger({ plugins: {} as unknown as readonly MergerPlugin[] }));

    expect(error.code).toEqual("INVALID_OPTIONS");
  });

  it("rejects a maximum-length plugin array with a stable protocol error", () => {
    const plugins = new Array(0xffff_ffff) as MergerPlugin[];
    const error = captureError(() => createStandardMerger({ plugins }));

    expect(error.code).toEqual("INVALID_OPTIONS");
  });

  it("rejects forged plugin-array lengths with stable protocol errors", () => {
    const pluginsWithLength = (length: number) =>
      new Proxy([] as MergerPlugin[], {
        getOwnPropertyDescriptor(target, property) {
          const descriptor = Reflect.getOwnPropertyDescriptor(target, property);
          if (property === "length" && descriptor && "value" in descriptor) return { ...descriptor, value: length };
          return descriptor;
        },
      });

    expect(captureError(() => createStandardMerger({ plugins: pluginsWithLength(-1) })).code).toEqual("INVALID_OPTIONS");
    expect(captureError(() => createStandardMerger({ plugins: pluginsWithLength(1.5) })).code).toEqual("INVALID_OPTIONS");
    expect(captureError(() => createStandardMerger({ plugins: pluginsWithLength(Number.NaN) })).code).toEqual("INVALID_OPTIONS");
    expect(captureError(() => createStandardMerger({ plugins: pluginsWithLength(Number.POSITIVE_INFINITY) })).code).toEqual("INVALID_OPTIONS");
    expect(captureError(() => createStandardMerger({ plugins: pluginsWithLength(0x1_0000_0000) })).code).toEqual("INVALID_OPTIONS");
  });

  it("composes standard CSS atoms with additional plugin footprints", () => {
    const merge = createMerger({
      plugins: [
        pluginStandard,
        {
          name: "display-alias",
          conflicts: {
            keywords: {},
            overlaps: { "display-alias": "display" },
          },
        },
      ],
    });

    expect(merge("d:block display-alias:grid")).toEqual("display-alias:grid");
    expect(merge("display-alias:grid d:block")).toEqual("d:block");
  });

  it("keeps standard dynamic groups ahead of additional plugins", () => {
    const merge = createStandardMerger({
      plugins: [
        {
          name: "shared-axis",
          group: (token) => (token.prefix === "translate-x" || token.prefix === "custom" ? "shared-axis" : null),
        },
      ],
    });

    expect(merge("translate-x:1", "custom:1")).toEqual("translate-x:1 custom:1");
  });

  it("keeps observable group footprints stable and rejects lookalike prefixes", () => {
    expect(pluginStandard.group?.(view("hstack", "hstack", undefined, true))).toEqual(["@teacss/preset-standard:shortcut:layout"]);
    expect(pluginStandard.group?.(view("space-x:1", "space-x", "1", false))).toEqual(["@teacss/preset-standard:space:x:value"]);
    expect(pluginStandard.group?.(view("translate:1", "translate", "1", false))).toEqual(["@teacss/preset-standard:translate:x", "@teacss/preset-standard:translate:y", "@teacss/preset-standard:translate:z"]);
    expect(pluginStandard.group?.(view("transition-all", "transition-all", undefined, true))).toEqual(["@teacss/preset-standard:shortcut:transition"]);
    expect(pluginStandard.group?.(view("sr-only", "sr-only", undefined, true))).toEqual(["@teacss/preset-standard:shortcut:screen-reader"]);
    expect(pluginStandard.group?.(view("g-to:right", "g-to", "right", false))).toEqual(["@teacss/preset-standard:gradient:g:linear-direction"]);
    expect(pluginStandard.group?.(view("mxxx-x-1-color:red", "mxxx-x-1-color", "red", false))).toEqual(null);
  });

  it("leaves unowned gradient stop pairs to additional resolvers", () => {
    let calls = 0;
    const merge = createStandardMerger({
      plugins: [
        {
          name: "keep-gradient-pair",
          resolve: (earlier, later) => {
            if (!earlier.prefix.includes("g-") || !later.prefix.includes("g-")) return null;
            calls++;
            return "none";
          },
        },
      ],
    });

    expect(merge("g-1-color:red", "g-1-color:blue")).toEqual("g-1-color:red g-1-color:blue");
    expect(calls).toEqual(1);
    calls = 0;
    expect(merge("g-1:red", "g-1-color:blue")).toEqual("g-1-color:blue");
    expect(calls).toEqual(0);
    expect(merge("mask-g-linear-1-angle:45", "mask-g-linear-1-angle:90")).toEqual("mask-g-linear-1-angle:45 mask-g-linear-1-angle:90");
    expect(calls).toEqual(1);
    calls = 0;
    expect(merge("mask-g-conic-1-position:20", "mask-g-conic-1-position:80")).toEqual("mask-g-conic-1-position:20 mask-g-conic-1-position:80");
    expect(calls).toEqual(1);
  });
});

describe("shape-driven standard merge", () => {
  it("merges invalid and empty declaration values by parsed shape", () => {
    expect(cn("p:4", "p:invalid")).toEqual("p:invalid");
    expect(cn("p:invalid", "p:4")).toEqual("p:4");
    expect(cn("p:4", "p:")).toEqual("p:");
    expect(cn("p-x:4", "p:invalid")).toEqual("p:invalid");
    expect(cn("p:4", "p-x:invalid")).toEqual("p:4 p-x:invalid");
    expect(cn("p:4!", "p:invalid")).toEqual("p:4!");
    expect(cn("p:4@hover", "p:invalid")).toEqual("p:4@hover p:invalid");
    expect(cn("p:4@hover", "p:invalid@hover")).toEqual("p:invalid@hover");
  });

  it("keeps declaration and keyword namespaces separate", () => {
    expect(cn("transition", "transition:foo")).toEqual("transition transition:foo");
    expect(cn("translate", "translate:foo")).toEqual("translate translate:foo");
    expect(cn("filter", "filter:foo")).toEqual("filter filter:foo");
    expect(cn("filter:none", "blur")).toEqual("filter:none blur");
    expect(cn("transform:none", "rotate-x")).toEqual("transform:none rotate-x");
    expect(cn("space-x-reverse", "space-x-reverse:foo")).toEqual("space-x-reverse space-x-reverse:foo");
    expect(cn("mask-g-linear", "mask-g-linear:foo")).toEqual("mask-g-linear mask-g-linear:foo");
    expect(cn("bg-image", "bg-image:none")).toEqual("bg-image bg-image:none");
  });

  it("uses child-spacing reverse and value footprints for every value", () => {
    expect(cn("space-x:1", "space-x:2")).toEqual("space-x:2");
    expect(cn("space-x:1", "space-x:auto")).toEqual("space-x:auto");
    expect(cn("space-x:1", "space-x:")).toEqual("space-x:");
    expect(cn("space-x:1", "space-x-reverse")).toEqual("space-x:1 space-x-reverse");
    expect(cn("space-x-reverse", "space-x-reverse")).toEqual("space-x-reverse");
    expect(cn("space-x:1", "space-x:reverse")).toEqual("space-x:reverse");
    expect(cn("space-x:reverse", "space-x:1")).toEqual("space-x:1");
  });

  it("uses the complete transition shorthand footprint for every value shape", () => {
    expect(cn("transition-duration:100", "transition:full")).toEqual("transition:full");
    expect(cn("transition-delay:100", "transition:all")).toEqual("transition:all");
    expect(cn("transition-delay:100", "transition:foo")).toEqual("transition:foo");
    expect(cn("transition-delay:100", "transition:")).toEqual("transition:");
    expect(cn("transition-behavior:normal", "transition:$value")).toEqual("transition:$value");
    expect(cn("transition:[opacity_200ms]", "transition-delay:100")).toEqual("transition:[opacity_200ms] transition-delay:100");
  });

  it("uses the complete translate root footprint for every value shape", () => {
    expect(cn("translate-x:2", "translate:foo")).toEqual("translate:foo");
    expect(cn("translate-y:2", "translate:foo")).toEqual("translate:foo");
    expect(cn("translate-x:2", "translate:")).toEqual("translate:");
    expect(cn("translate-y:2", "translate:[1_2]")).toEqual("translate:[1_2]");
    expect(cn("translate-z:2", "translate:[1_2]")).toEqual("translate:[1_2]");
    expect(cn("translate-z:2", "translate:[1_2_3]")).toEqual("translate:[1_2_3]");
    expect(cn("translate-z:2", "translate:none")).toEqual("translate:none");
    expect(cn("translate-z:2", "translate:$position")).toEqual("translate:$position");
  });

  it("uses the complete scale root footprint for every value shape", () => {
    expect(cn("scale-x:2", "scale:foo")).toEqual("scale:foo");
    expect(cn("scale-y:2", "scale:")).toEqual("scale:");
    expect(cn("scale-z:2", "scale:foo")).toEqual("scale:foo");
    expect(cn("scale-z:2", "scale:[1_2_3]")).toEqual("scale:[1_2_3]");
    expect(cn("scale-z:2", "scale:none")).toEqual("scale:none");
  });

  it("keeps text-overflow to its single native property footprint", () => {
    expect(cn("overflow-x:hidden", "text-overflow:truncate")).toEqual("overflow-x:hidden text-overflow:truncate");
    expect(cn("white-space:nowrap", "text-overflow:truncate")).toEqual("white-space:nowrap text-overflow:truncate");
    expect(cn("overflow-x:hidden", "text-overflow:foo")).toEqual("overflow-x:hidden text-overflow:foo");
    expect(cn("text-overflow:ellipsis", "text-overflow:")).toEqual("text-overflow:");
  });
});

describe("gradient and image footprints", () => {
  it("claims every background, border, and mask gradient root value", () => {
    expect(cn("bg-image:none", "bg-g:linear")).toEqual("bg-g:linear");
    expect(cn("bg-image:none", "bg-g:foo")).toEqual("bg-g:foo");
    expect(cn("bg-image:none", "bg-g:")).toEqual("bg-g:");
    expect(cn("border-image-source:none", "border-g:foo")).toEqual("border-g:foo");
    expect(cn("mask-image:none", "mask-g:foo")).toEqual("mask-g:foo");
  });

  it("makes generic image and generated-gradient sources mutually replacing", () => {
    expect(cn("bg-g:foo", "bg-image:none")).toEqual("bg-image:none");
    expect(cn("mask-g:foo", "mask-image:none")).toEqual("mask-image:none");
    expect(cn("border-g:foo", "border-image-source:none")).toEqual("border-image-source:none");
    expect(cn("border-image-source:none", "border-image:[url(border.png)_30]")).toEqual("border-image:[url(border.png)_30]");
    expect(cn("border-image:[url(border.png)_30]", "border-image-source:none")).toEqual("border-image:[url(border.png)_30] border-image-source:none");
    expect(cn("border-image:[url(border.png)_30]!", "border-image-source:none")).toEqual("border-image:[url(border.png)_30]!");
  });

  it("keeps partial border-image overlaps when only the narrower token is important", () => {
    expect(cn("border-image-source:none!", "border-image:[url(border.png)_30]")).toEqual("border-image-source:none! border-image:[url(border.png)_30]");
    expect(cn("border-image:[url(border.png)_30]", "border-image-source:none!")).toEqual("border-image:[url(border.png)_30] border-image-source:none!");
    expect(cn("border-g:linear!", "border-image:[url(border.png)_30]")).toEqual("border-g:linear! border-image:[url(border.png)_30]");
    expect(cn("border-image:[url(border.png)_30]", "border-g:linear!")).toEqual("border-image:[url(border.png)_30] border-g:linear!");
  });

  it("lets an important border-image shorthand replace only fully covered source tokens", () => {
    expect(cn("border-image-source:none", "border-image:[url(border.png)_30]!")).toEqual("border-image:[url(border.png)_30]!");
    expect(cn("border-image:[url(border.png)_30]!", "border-g:linear")).toEqual("border-image:[url(border.png)_30]! border-g:linear");
  });

  it("keeps different generated mask families and replaces equal families", () => {
    expect(cn("mask-g-linear", "mask-g-radial", "mask-g-conic")).toEqual("mask-g-linear mask-g-radial mask-g-conic");
    expect(cn("mask-g-linear", "mask-g-linear")).toEqual("mask-g-linear");
    expect(cn("mask-image:none", "mask-g-linear")).toEqual("mask-g-linear");
    expect(cn("mask-g-linear", "mask-image:none")).toEqual("mask-image:none");
  });

  it("claims supported gradient components for every value", () => {
    expect(cn("bg-g-to:right", "bg-g-angle:45")).toEqual("bg-g-angle:45");
    expect(cn("bg-g-at:center", "bg-g-at:foo")).toEqual("bg-g-at:foo");
    expect(cn("mask-g-linear-angle:45", "mask-g-linear-to:")).toEqual("mask-g-linear-to:");
    expect(cn("mask-g-radial-shape:circle", "mask-g-radial-shape:foo")).toEqual("mask-g-radial-shape:foo");
    expect(cn("mask-g-conic-from:0", "mask-g-conic-from:foo")).toEqual("mask-g-conic-from:foo");
    expect(cn("mask-g-linear-shape:circle", "mask-g-radial-shape:ellipse")).toEqual("mask-g-linear-shape:circle mask-g-radial-shape:ellipse");
  });

  it("uses reset defaults for every gradient stop root value", () => {
    expect(cn("g-1:red", "g-1:blue")).toEqual("g-1:blue");
    expect(cn("g-1-color:red", "g-1:foo")).toEqual("g-1:foo");
    expect(cn("g-1-position:20", "g-1:")).toEqual("g-1:");
    expect(cn("g-1:none", "g-1-color:blue")).toEqual("g-1-color:blue");
    expect(cn("g-1-color:red", "g-1-position:20")).toEqual("g-1-color:red g-1-position:20");
    expect(cn("mask-g-linear-1-color:red", "mask-g-linear-1:foo")).toEqual("mask-g-linear-1:foo");
    expect(cn("mask-g-conic-1:foo", "mask-g-conic-1-angle:45")).toEqual("mask-g-conic-1-angle:45");
    expect(cn("g-1:red!", "g-1-color:blue")).toEqual("g-1:red! g-1-color:blue");
    expect(cn("g-1:red", "g-1-color:blue!")).toEqual("g-1:red g-1-color:blue!");
  });

  it("classifies explicit mask-edge stops only from prefix shape", () => {
    expect(cn("mask-x-1-color:red", "mask-x-1-color:foo")).toEqual("mask-x-1-color:foo");
    expect(cn("mask-y-9-position:20", "mask-y-9-position:")).toEqual("mask-y-9-position:");
    expect(cn("mask-x-1-color:red", "mask-x-2-color:blue")).toEqual("mask-x-1-color:red mask-x-2-color:blue");
  });
});

describe("standard pair resolvers", () => {
  it("makes complete scrollbar colors and composed halves mutually replacing", () => {
    expect(cn("scrollbar-color:invalid", "scrollbar-thumb:black")).toEqual("scrollbar-thumb:black");
    expect(cn("scrollbar-track:white", "scrollbar-color:")).toEqual("scrollbar-color:");
    expect(cn("scrollbar-thumb:black", "scrollbar-track:white")).toEqual("scrollbar-thumb:black scrollbar-track:white");
    expect(cn("scrollbar-color:auto!", "scrollbar-thumb:black")).toEqual("scrollbar-color:auto!");
    expect(cn("scrollbar-color:auto", "scrollbar-thumb:black!")).toEqual("scrollbar-thumb:black!");
    expect(cn("scrollbar-color:auto@hover", "scrollbar-thumb:black")).toEqual("scrollbar-color:auto@hover scrollbar-thumb:black");
    expect(cn("scrollbar-color:auto@hover", "scrollbar-thumb:black@hover")).toEqual("scrollbar-thumb:black@hover");
  });

  it("makes raw filter and component utilities mutually replacing for every value", () => {
    expect(cn("blur:2", "filter:none")).toEqual("filter:none");
    expect(cn("filter:invalid", "blur:2")).toEqual("blur:2");
    expect(cn("filter:none", "grayscale")).toEqual("filter:none grayscale");
    expect(cn("brightness:50", "filter:")).toEqual("filter:");
    expect(cn("filter:none!", "blur:2")).toEqual("filter:none!");
    expect(cn("backdrop-blur:2", "backdrop-filter:invalid")).toEqual("backdrop-filter:invalid");
    expect(cn("backdrop-filter:", "backdrop-opacity:50")).toEqual("backdrop-opacity:50");
  });

  it("keeps composed shadow slots independent and uses box-shadow as the whole-surface barrier", () => {
    expect(cn("shadow:1x", "inset-shadow:1x")).toEqual("shadow:1x inset-shadow:1x");
    expect(cn("shadow:1x", "shadow:invalid")).toEqual("shadow:invalid");
    expect(cn("shadow:1x", "shadow:")).toEqual("shadow:");
    expect(cn("shadow:inherit", "shadow:1x")).toEqual("shadow:1x");
    expect(cn("shadow:1x", "shadow:inherit")).toEqual("shadow:inherit");
    expect(cn("inset-shadow:initial", "inset-shadow:1x")).toEqual("inset-shadow:1x");
    expect(cn("shadow-outline-width:1", "shadow:inherit")).toEqual("shadow-outline-width:1 shadow:inherit");
    expect(cn("shadow:inherit", "inset-shadow:1x")).toEqual("shadow:inherit inset-shadow:1x");
    expect(cn("shadow:inherit!", "inset-shadow:1x")).toEqual("shadow:inherit! inset-shadow:1x");
    expect(cn("shadow:invalid", "inset-shadow-outline-width:1")).toEqual("shadow:invalid inset-shadow-outline-width:1");
    expect(cn("shadow:1x", "box-shadow:inherit")).toEqual("box-shadow:inherit");
    expect(cn("box-shadow:inherit", "shadow:1x")).toEqual("shadow:1x");
  });

  it("makes raw transform and transform-function utilities mutually replacing", () => {
    expect(cn("rotate-x:45", "rotate-y:45", "skew-x:6")).toEqual("rotate-x:45 rotate-y:45 skew-x:6");
    expect(cn("rotate-x:45", "transform:[scale(1.1)]")).toEqual("transform:[scale(1.1)]");
    expect(cn("transform:[scale(1.1)]", "rotate-x:45")).toEqual("rotate-x:45");
    expect(cn("transform:invalid", "rotate-x:45")).toEqual("rotate-x:45");
    expect(cn("skew-y:6", "transform:")).toEqual("transform:");
    expect(cn("transform:[scale(1.1)]!", "rotate-x:45")).toEqual("transform:[scale(1.1)]!");
  });
});

describe("standard sequence finalizer", () => {
  it("preserves scrollbar halves after an important complete-color barrier is replaced", () => {
    expect(cn("scrollbar-color:auto!", "scrollbar-thumb:black", "scrollbar-track:white!")).toEqual("scrollbar-thumb:black scrollbar-track:white!");
    expect(cn("scrollbar-thumb:black", "scrollbar-color:auto!", "scrollbar-track:white!")).toEqual("scrollbar-track:white!");
    expect(cn("scrollbar-thumb:black!", "scrollbar-track:white", "scrollbar-color:auto")).toEqual("scrollbar-thumb:black! scrollbar-track:white");
    expect(cn("scrollbar-color:auto", "scrollbar-color:auto!", "scrollbar-thumb:black!")).toEqual("scrollbar-thumb:black!");
    expect(cn("scrollbar-color:auto@hover", "scrollbar-thumb:black!@focus")).toEqual("scrollbar-color:auto@hover scrollbar-thumb:black!@focus");
  });

  it("removes an important raw filter barrier when a later important component exists", () => {
    expect(cn("filter:none!", "brightness:50", "blur:2!")).toEqual("brightness:50 blur:2!");
    expect(cn("filter:invalid!", "brightness:50", "blur:2!")).toEqual("brightness:50 blur:2!");
    expect(cn("filter:!", "brightness:50", "blur:2!")).toEqual("brightness:50 blur:2!");
    expect(cn("brightness:20", "filter:invalid!", "brightness:50", "blur:2!")).toEqual("brightness:50 blur:2!");
    expect(cn("backdrop-filter:invalid!", "backdrop-brightness:50", "backdrop-blur:2!")).toEqual("backdrop-brightness:50 backdrop-blur:2!");
    expect(cn("backdrop-filter:none!", "backdrop-grayscale:100!")).toEqual("backdrop-grayscale:100!");
    expect(cn("filter:none!", "grayscale:100!")).toEqual("grayscale:100!");
    expect(cn("filter:none!", "blur!")).toEqual("filter:none! blur!");
    expect(cn("blur:2!", "filter:none!")).toEqual("filter:none!");
  });

  it("preserves filter occurrences after the barrier and respects conditions", () => {
    expect(cn("filter:none!", "blur:2!", "brightness:50")).toEqual("blur:2! brightness:50");
    expect(cn("filter:none!@hover", "brightness:50@hover", "blur:2!@hover")).toEqual("brightness:50@hover blur:2!@hover");
    expect(cn("filter:none!@>li@+p", "blur:2!@+p@>li")).toEqual("filter:none!@>li@+p blur:2!@+p@>li");
    expect(cn("filter:none!", "blur:2", "brightness:50")).toEqual("filter:none!");
  });

  it("isolates finalizer drop arrays from getter-only numeric prototype fields", () => {
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    let result = "";
    try {
      Object.defineProperty(Array.prototype, "0", {
        configurable: true,
        get: () => "polluted",
      });
      result = cn("filter:pollution-probe!", "brightness:51", "blur:3!");
    } finally {
      if (previous === undefined) Reflect.deleteProperty(Array.prototype, "0");
      else Object.defineProperty(Array.prototype, "0", previous);
    }

    expect(result).toEqual("brightness:51 blur:3!");
  });

  it("isolates condition groups from getter-only numeric prototype fields", () => {
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "1");
    let result = "";
    try {
      Object.defineProperty(Array.prototype, "1", {
        configurable: true,
        get: () => "polluted",
      });
      result = cn("filter:pollution-probe!@pollution", "brightness:51@pollution", "blur:3!@pollution");
    } finally {
      if (previous === undefined) Reflect.deleteProperty(Array.prototype, "1");
      else Object.defineProperty(Array.prototype, "1", previous);
    }

    expect(result).toEqual("brightness:51@pollution blur:3!@pollution");
  });

  it("drops duplicate filter barriers by occurrence id", () => {
    expect(cn("filter:none!", "blur:1", "filter:none!", "blur:2!")).toEqual("blur:2!");
  });

  it("removes an important box-shadow barrier for a later important composer", () => {
    expect(cn("box-shadow:inherit!", "inset-shadow:1x", "shadow-outline-width:1!")).toEqual("inset-shadow:1x shadow-outline-width:1!");
    expect(cn("inset-shadow:1x", "box-shadow:initial!", "shadow-outline-width:1!")).toEqual("shadow-outline-width:1!");
    expect(cn("box-shadow:[none]!", "inset-shadow:foo", "box-shadow:$value!")).toEqual("box-shadow:$value!");
    expect(cn("shadow:foo!", "inset-shadow:1x", "shadow-outline-width:1!")).toEqual("shadow:foo! inset-shadow:1x shadow-outline-width:1!");
    expect(cn("box-shadow:inherit!@hover", "shadow-outline-width:1!")).toEqual("box-shadow:inherit!@hover shadow-outline-width:1!");
  });

  it("isolates barrier replacement by ordered conditions", () => {
    expect(cn("filter:none!@hover", "blur:1!@focus", "brightness:2!@hover")).toEqual("blur:1!@focus brightness:2!@hover");
  });

  it("tracks filter, scrollbar, and shadow barriers independently", () => {
    expect(cn("filter:none!", "scrollbar-color:auto!", "box-shadow:inherit!", "blur:1!", "scrollbar-thumb:black!", "shadow-outline-width:1!")).toEqual("blur:1! scrollbar-thumb:black! shadow-outline-width:1!");
  });

  it("drops through the latest superseded barrier without removing later values", () => {
    expect(cn("filter:none!", "brightness:1", "filter:none!", "blur:2!", "contrast:3")).toEqual("blur:2! contrast:3");
  });

  it("preserves composer-only sequences without a superseded barrier", () => {
    expect(cn("blur:1", "brightness:2!", "scrollbar-thumb:black!", "shadow-outline-width:1!")).toEqual("blur:1 brightness:2! scrollbar-thumb:black! shadow-outline-width:1!");
  });

  // An important component already writes the whole native property with
  // `!important`, so an ordinary whole-surface token in the same condition
  // group can never apply. Every family drops it, in either order.
  it("drops an ordinary whole-surface token beaten by an important component", () => {
    expect(cn("blur:2!", "filter:none")).toEqual("blur:2!");
    expect(cn("filter:none", "blur:2!")).toEqual("blur:2!");
    expect(cn("backdrop-blur:1!", "backdrop-filter:none")).toEqual("backdrop-blur:1!");
    expect(cn("backdrop-filter:none", "backdrop-blur:1!")).toEqual("backdrop-blur:1!");
    expect(cn("shadow:1x!", "box-shadow:inherit")).toEqual("shadow:1x!");
    expect(cn("box-shadow:inherit", "shadow:1x!")).toEqual("shadow:1x!");
    expect(cn("scrollbar-thumb:black!", "scrollbar-color:auto")).toEqual("scrollbar-thumb:black!");
  });

  it("keeps the whole-surface token when no component is important", () => {
    expect(cn("blur:2", "filter:none")).toEqual("filter:none");
    expect(cn("backdrop-blur:1", "backdrop-filter:none")).toEqual("backdrop-filter:none");
    expect(cn("shadow:1x", "box-shadow:inherit")).toEqual("box-shadow:inherit");
    expect(cn("scrollbar-thumb:black", "scrollbar-color:auto")).toEqual("scrollbar-color:auto");
  });

  it("keeps the whole-surface token when the important component is conditioned apart", () => {
    expect(cn("blur:2!@hover", "filter:none")).toEqual("blur:2!@hover filter:none");
    expect(cn("backdrop-blur:1!@hover", "backdrop-filter:none")).toEqual("backdrop-blur:1!@hover backdrop-filter:none");
    expect(cn("shadow:1x!@hover", "box-shadow:inherit")).toEqual("shadow:1x!@hover box-shadow:inherit");
    expect(cn("scrollbar-thumb:black!@hover", "scrollbar-color:auto")).toEqual("scrollbar-thumb:black!@hover scrollbar-color:auto");
  });
});

describe("element reset profile family", () => {
  it("merges reset only with reset under normal importance and condition rules", () => {
    expect(cn("reset-list", "reset-heading")).toEqual("reset-heading");
    expect(cn("reset-list!", "reset-heading")).toEqual("reset-list!");
    expect(cn("reset-list@hover", "reset-heading")).toEqual("reset-list@hover reset-heading");
    expect(cn("reset-list@hover", "reset-heading@hover")).toEqual("reset-heading@hover");
    expect(cn("reset-button", "reset-select")).toEqual("reset-select");
  });

  it("never removes or is removed by another prefix", () => {
    expect(cn("d:block", "reset-list")).toEqual("d:block reset-list");
    expect(cn("reset-list", "d:block")).toEqual("reset-list d:block");
    expect(cn("p:4!", "reset-list")).toEqual("p:4! reset-list");
    expect(cn("reset-list!", "p:4")).toEqual("reset-list! p:4");
    expect(cn("reset-button", "d:block")).toEqual("reset-button d:block");
  });
});

describe("theme variant family", () => {
  it("keeps one theme class per element under normal importance and condition rules", () => {
    expect(cn("theme-ocean", "theme-forest")).toEqual("theme-forest");
    expect(cn("theme-ocean!", "theme-forest")).toEqual("theme-ocean!");
    expect(cn("theme-ocean@md", "theme-forest")).toEqual("theme-ocean@md theme-forest");
    expect(cn("theme-ocean@md", "theme-forest@md")).toEqual("theme-forest@md");
  });

  it("never removes or is removed by another prefix", () => {
    expect(cn("d:block", "theme-ocean")).toEqual("d:block theme-ocean");
    expect(cn("theme-ocean", "d:block")).toEqual("theme-ocean d:block");
    expect(cn("theme-ocean", "reset-list")).toEqual("theme-ocean reset-list");
    expect(cn("p:4!", "theme-ocean")).toEqual("p:4! theme-ocean");
  });
});
