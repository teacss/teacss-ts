import { describe, expect, it } from "bun:test";
import * as classes from "./index";
import { createDefiner } from "./index";
import { toClassString } from "./merge";

const testDefiner = createDefiner({
  merge: (...inputs) => toClassString(inputs),
});

function captureError(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  return undefined;
}

describe("recipe composition", () => {
  it("uses a string styles field for single-element recipes", () => {
    const button = testDefiner({
      styles: "d:inline-flex p:2",
      variants: {
        tone: {
          neutral: "bg-color:gray-100",
          accent: "bg-color:blue-500",
        },
      },
      compoundVariants: [
        {
          tone: "accent",
          className: "text-color:white",
        },
      ],
    } as never) as unknown as (props?: { readonly className?: string; readonly tone?: "accent" | "neutral" }) => string;

    expect(button({ tone: "accent", className: "p:4" })).toEqual("d:inline-flex p:2 bg-color:blue-500 text-color:white p:4");
  });

  it("uses an object styles field for multi-element recipes", () => {
    const card = testDefiner({
      styles: {
        container: "d:grid",
        header: "font-weight:700",
      },
    } as never) as unknown as () => {
      readonly container: () => string;
      readonly header: () => string;
    };

    const result = card();

    expect(Object.keys(result)).toEqual(["container", "header"]);
    expect(result.container()).toEqual("d:grid");
    expect(result.header()).toEqual("font-weight:700");
  });

  it("extends recipes only through the same styles mode", () => {
    const singleParent = testDefiner({
      styles: "p:2",
      variants: {
        tone: {
          neutral: "bg-color:gray-100",
        },
      },
    });
    const singleChild = testDefiner({
      extend: singleParent,
      styles: "rd:2x",
      variants: {
        tone: {
          accent: "bg-color:blue-500",
        },
      },
    });
    const multiParent = testDefiner({
      styles: {
        container: "d:grid",
      },
    });
    const multiChild = testDefiner({
      extend: multiParent,
      styles: {
        label: "font-weight:700",
      },
    });

    const singleToMulti = captureError(() => testDefiner({ extend: singleParent, styles: { container: "" } } as never));
    const multiToSingle = captureError(() => testDefiner({ extend: multiParent, styles: "" } as never));

    expect(singleChild({ tone: "accent" })).toEqual("p:2 rd:2x bg-color:blue-500");
    expect(Object.keys(multiChild())).toEqual(["container", "label"]);
    expect(multiChild().container()).toEqual("d:grid");
    expect(multiChild().label()).toEqual("font-weight:700");
    expect(singleToMulti instanceof Error ? singleToMulti.message : undefined).toEqual("[TeaCSS recipe] definition.styles: must be a string when extending a single-element recipe");
    expect(multiToSingle instanceof Error ? multiToSingle.message : undefined).toEqual("[TeaCSS recipe] definition.styles: must be a record when extending a multi-element recipe");
  });

  it("inherits single-element styles when an extended recipe omits styles", () => {
    const parent = testDefiner({
      styles: "parent-base",
      variants: {
        tone: {
          neutral: "parent-neutral",
          accent: "parent-accent",
        },
      },
    });
    const child = testDefiner({
      extend: parent,
      variants: {
        tone: {
          accent: "child-accent",
        },
      },
      compoundVariants: [
        {
          tone: "accent",
          className: "child-compound",
        },
      ],
    });

    expect(child({ tone: "accent", className: "caller" })).toEqual("parent-base parent-accent child-accent child-compound caller");
    expect(parent({ tone: "accent" })).toEqual("parent-base parent-accent");
  });

  it("inherits every named style when a multi-element child omits styles", () => {
    const parent = testDefiner({
      styles: {
        container: "parent-container",
        icon: "parent-icon",
      },
      variants: {
        size: {
          sm: {
            container: "parent-container-sm",
          },
        },
      },
    });
    const child = testDefiner({
      extend: parent,
      variants: {
        size: {
          sm: {
            icon: "child-icon-sm",
          },
        },
      },
      compoundVariants: [
        {
          size: "sm",
          className: {
            container: "child-container-compound",
          },
        },
      ],
    });

    const result = child({ size: "sm" });

    expect(Object.keys(result)).toEqual(["container", "icon"]);
    expect(result.container()).toEqual("parent-container parent-container-sm child-container-compound");
    expect(result.icon({ className: "caller" })).toEqual("parent-icon child-icon-sm caller");
  });

  it("preserves the inherited styles mode through consecutive omissions", () => {
    const parent = testDefiner({
      styles: "parent-base",
      variants: {
        tone: {
          accent: "parent-accent",
        },
      },
    });
    const child = testDefiner({
      extend: parent,
      variants: {
        tone: {
          accent: "child-accent",
        },
      },
    });
    const grandchild = testDefiner({
      extend: child,
      compoundVariants: [
        {
          tone: "accent",
          className: "grandchild-compound",
        },
      ],
    });

    expect(grandchild({ tone: "accent" })).toEqual("parent-base parent-accent child-accent grandchild-compound");
  });

  it("validates extend before deciding whether omitted styles are allowed", () => {
    const parent = testDefiner({
      styles: "parent-base",
    });
    const foreignDefiner = createDefiner({
      merge: (...inputs) => toClassString(inputs),
    });
    const foreignParent = foreignDefiner({
      styles: "foreign-base",
    });
    const extendFailure = new Error("extend getter failed");
    const getterDefinition = Object.create(null, {
      extend: {
        enumerable: true,
        get() {
          throw extendFailure;
        },
      },
    });

    const missing = captureError(() => testDefiner({} as never));
    const undefinedExtend = captureError(() => testDefiner({ extend: undefined } as never));
    const undefinedStyles = captureError(() => testDefiner({ extend: parent, styles: undefined } as never));
    const invalidExtend = captureError(() => testDefiner({ extend: null } as never));
    const foreignExtend = captureError(() => testDefiner({ extend: foreignParent } as never));
    const throwingExtend = captureError(() => testDefiner(getterDefinition as never));

    expect(missing instanceof Error ? missing.message : undefined).toEqual("[TeaCSS recipe] definition.styles: required own enumerable field");
    expect(undefinedExtend instanceof Error ? undefinedExtend.message : undefined).toEqual("[TeaCSS recipe] definition.styles: required own enumerable field");
    expect(undefinedStyles instanceof Error ? undefinedStyles.message : undefined).toEqual("[TeaCSS recipe] definition.styles: expected a plain record");
    expect(invalidExtend instanceof Error ? invalidExtend.message : undefined).toEqual("[TeaCSS recipe] definition.extend: expected a recipe from this exact definer");
    expect(foreignExtend instanceof Error ? foreignExtend.message : undefined).toEqual("[TeaCSS recipe] definition.extend: expected a recipe from this exact definer");
    expect(throwingExtend).toEqual(extendFailure);
  });

  it("requires primitive strings for single-element definition outputs", () => {
    const arrayChoice = captureError(() =>
      testDefiner({
        styles: "",
        variants: {
          tone: {
            neutral: ["p:2"],
          },
        },
      } as never),
    );
    const mappedCompound = captureError(() =>
      testDefiner({
        styles: "",
        compoundVariants: [
          {
            className: { root: "p:2" },
          },
        ],
      } as never),
    );
    const reservedClass = testDefiner({ styles: "p:2" });
    const classError = captureError(() => reservedClass({ class: "p:4" } as never));

    expect(arrayChoice instanceof Error ? arrayChoice.message : undefined).toEqual("[TeaCSS recipe] definition.variants.tone.neutral: expected a primitive string");
    expect(mappedCompound instanceof Error ? mappedCompound.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].className: expected a primitive string");
    expect(classError instanceof Error ? classError.message : undefined).toEqual("[TeaCSS recipe] recipe props.class: reserved field");
  });

  it("passes single-element fragments to its merger once in documented order", () => {
    const calls: unknown[][] = [];
    const defineOrderedRecipe = createDefiner({
      merge: (...inputs) => {
        calls.push(inputs);
        return inputs.join("|");
      },
    });
    const badge = defineOrderedRecipe({
      styles: "base",
      variants: {
        tone: {
          accent: "variant",
        },
      },
      compoundVariants: [
        {
          tone: "accent",
          className: "compound",
        },
      ],
    });
    const callerClassName = ["caller", { active: true }];

    expect(calls).toEqual([]);
    expect(badge({ tone: "accent", className: callerClassName })).toEqual("base|variant|compound|caller,[object Object]");
    expect(calls).toEqual([["base", "variant", "compound", callerClassName]]);
  });

  it("keeps object mode for one or many named styles", () => {
    const badge = testDefiner({
      styles: {
        label: "p:2",
      },
    });
    const card = testDefiner({
      styles: {
        container: "d:grid",
        header: "font-weight:700",
      },
    });

    const badgeResult = badge();
    const cardResult = card();

    expect(Object.getPrototypeOf(badgeResult)).toEqual(null);
    expect(Object.keys(badgeResult)).toEqual(["label"]);
    expect(Object.keys(cardResult)).toEqual(["container", "header"]);
    expect(badgeResult.label()).toEqual("p:2");
    expect(cardResult.container()).toEqual("d:grid");
    expect(cardResult.header()).toEqual("font-weight:700");
  });

  it("binds a custom merger once and calls it once per resolved style", () => {
    const calls: unknown[][] = [];
    const receivers: unknown[] = [];
    const merge = function (this: unknown, ...inputs: unknown[]) {
      receivers.push(this);
      calls.push(inputs);
      return inputs.join("|");
    };
    const defineCustomRecipe = createDefiner({ merge });
    const button = defineCustomRecipe({
      styles: {
        root: ["p:2", { "d:flex": true }],
        icon: "",
      },
    });

    const result = button();

    expect(calls).toEqual([]);
    expect(result.root({ className: ["p:4", { caller: true }] })).toEqual("p:2 d:flex|p:4,[object Object]");
    expect(result.icon()).toEqual("");
    expect(calls).toEqual([["p:2 d:flex", ["p:4", { caller: true }]], []]);
    expect(receivers).toEqual([undefined, undefined]);
  });

  it("validates createDefiner options before reading merge", () => {
    let mergeReads = 0;
    const options = {
      unknown: undefined,
      get merge() {
        mergeReads++;
        return () => "";
      },
    };

    const error = captureError(() => createDefiner(options as never));

    expect(error instanceof TypeError).toEqual(true);
    expect(error instanceof Error ? error.message.startsWith("[TeaCSS recipe] createDefiner options:") : false).toEqual(true);
    expect(mergeReads).toEqual(0);
  });

  it("rejects the superseded merger option", () => {
    let mergerReads = 0;
    const options = {
      get merger() {
        mergerReads++;
        return () => "";
      },
    };

    const error = captureError(() => createDefiner(options as never));

    expect(error instanceof TypeError).toEqual(true);
    expect(error instanceof Error ? error.message.startsWith("[TeaCSS recipe] createDefiner options:") : false).toEqual(true);
    expect(mergerReads).toEqual(0);
  });

  it("exposes the recipe factory without an integration-owned definer", () => {
    expect("defineRecipe" in classes).toEqual(false);
    expect("defineVariants" in classes).toEqual(false);
    expect("recipe" in classes).toEqual(false);
    expect("dr" in classes).toEqual(false);
    expect("createRecipeDefiner" in classes).toEqual(false);
  });

  it("validates createDefiner records and callable merger results", () => {
    const missing = captureError(() => createDefiner({} as never));
    const nonCallable = captureError(() => createDefiner({ merge: "no" } as never));
    const array = captureError(() => createDefiner([] as never));
    const customPrototype = captureError(() => createDefiner(Object.create({ merge: () => "" }) as never));
    const nonStringDefiner = createDefiner({ merge: () => 42 as never });
    const nonString = captureError(() => nonStringDefiner({ styles: { root: "" } })().root());

    expect(missing instanceof Error ? missing.message : undefined).toEqual("[TeaCSS recipe] createDefiner options.merge: required own enumerable field");
    expect(nonCallable instanceof Error ? nonCallable.message : undefined).toEqual("[TeaCSS recipe] createDefiner options.merge: expected a callable merger");
    expect(array instanceof TypeError).toEqual(true);
    expect(customPrototype instanceof TypeError).toEqual(true);
    expect(nonString instanceof Error ? nonString.message : undefined).toEqual("[TeaCSS recipe] style result.root: merger must return a primitive string");
  });

  it("ignores inherited, non-enumerable, and symbol createDefiner options", () => {
    const symbol = Symbol("ignored");
    const options = Object.create(null) as Record<PropertyKey, unknown>;
    Object.defineProperty(options, "ignored", {
      get() {
        throw new Error("non-enumerable option was read");
      },
    });
    Object.defineProperty(options, symbol, {
      enumerable: true,
      get() {
        throw new Error("symbol option was read");
      },
    });
    options.merge = (...inputs: unknown[]) => inputs.join(" ");

    const defineCustomRecipe = createDefiner(options as never);

    expect(defineCustomRecipe({ styles: { root: "p:2" } })().root()).toEqual("p:2");
  });

  it("propagates merger and participating accessor exceptions unchanged", () => {
    const mergeFailure = new Error("merge failed");
    const getterFailure = new Error("getter failed");
    const defineFailingRecipe = createDefiner({
      merge() {
        throw mergeFailure;
      },
    });
    const result = defineFailingRecipe({ styles: { root: "" } })();
    const options = Object.create(null, {
      merge: {
        enumerable: true,
        get() {
          throw getterFailure;
        },
      },
    });

    expect(captureError(() => result.root())).toEqual(mergeFailure);
    expect(captureError(() => createDefiner(options))).toEqual(getterFailure);
  });

  it("requires styles for standalone definitions and non-empty object styles", () => {
    const missingStyles = captureError(() => testDefiner({} as never));
    const emptyStyles = captureError(() => testDefiner({ styles: {} } as never));
    const oldParts = captureError(() => testDefiner({ parts: { root: "" } } as never));
    const withoutRoot = testDefiner({ styles: { icon: "inline-size:4x" } });
    const anatomy = captureError(() => testDefiner({ styles: { root: "" }, anatomy: undefined } as never));
    const slots = captureError(() => testDefiner({ styles: { root: "" }, slots: undefined } as never));
    const compoundSlots = captureError(() => testDefiner({ styles: { root: "" }, compoundSlots: undefined } as never));
    const nullVariants = captureError(() => testDefiner({ styles: { root: "" }, variants: null } as never));
    const nullDefaults = captureError(() => testDefiner({ styles: { root: "" }, defaultVariants: null } as never));
    const nullCompounds = captureError(() => testDefiner({ styles: { root: "" }, compoundVariants: null } as never));

    expect(missingStyles instanceof Error ? missingStyles.message : undefined).toEqual("[TeaCSS recipe] definition.styles: required own enumerable field");
    expect(emptyStyles instanceof Error ? emptyStyles.message : undefined).toEqual("[TeaCSS recipe] definition.styles: expected at least one named style");
    expect(oldParts instanceof Error ? oldParts.message : undefined).toEqual("[TeaCSS recipe] definition.parts: unknown field");
    expect(withoutRoot().icon()).toEqual("inline-size:4x");
    expect(anatomy instanceof Error ? anatomy.message : undefined).toEqual("[TeaCSS recipe] definition.anatomy: unknown field");
    expect(slots instanceof Error ? slots.message : undefined).toEqual("[TeaCSS recipe] definition.slots: unknown field");
    expect(compoundSlots instanceof Error ? compoundSlots.message : undefined).toEqual("[TeaCSS recipe] definition.compoundSlots: unknown field");
    expect(nullVariants instanceof TypeError).toEqual(true);
    expect(nullDefaults instanceof TypeError).toEqual(true);
    expect(nullCompounds instanceof TypeError).toEqual(true);
  });

  it("accepts omitted or undefined optional definition fields", () => {
    const omitted = testDefiner({
      styles: {
        root: "",
      },
    });
    const explicit = testDefiner({
      styles: {
        root: "",
      },
      variants: undefined,
      defaultVariants: undefined,
      compoundVariants: undefined,
      extend: undefined,
    });

    expect(omitted().root()).toEqual("");
    expect(explicit().root()).toEqual("");
  });

  it("rejects reserved and whitespace schema names", () => {
    const classPart = captureError(() => testDefiner({ styles: { root: "", class: "" } } as never));
    const classNamePart = captureError(() => testDefiner({ styles: { root: "", className: "" } } as never));
    const thenPart = captureError(() => testDefiner({ styles: { root: "", then: "" } } as never));
    const toJSONPart = captureError(() => testDefiner({ styles: { root: "", toJSON: "" } } as never));
    const toStringPart = captureError(() => testDefiner({ styles: { root: "", toString: "" } } as never));
    const valueOfPart = captureError(() => testDefiner({ styles: { root: "", valueOf: "" } } as never));
    const whitespacePart = captureError(() => testDefiner({ styles: { root: "", " \t": "" } } as never));
    const whitespaceVariant = captureError(() => testDefiner({ styles: { root: "" }, variants: { "\n": { yes: {} } } } as never));

    expect(classPart instanceof TypeError).toEqual(true);
    expect(classNamePart instanceof TypeError).toEqual(true);
    expect(thenPart instanceof TypeError).toEqual(true);
    expect(toJSONPart instanceof TypeError).toEqual(true);
    expect(toStringPart instanceof TypeError).toEqual(true);
    expect(valueOfPart instanceof TypeError).toEqual(true);
    expect(whitespacePart instanceof TypeError).toEqual(true);
    expect(whitespaceVariant instanceof TypeError).toEqual(true);
  });

  it("snapshots all definition records, arrays, and class values", () => {
    const styles = { root: ["base", { retained: true }] };
    const rootChoice = { root: "tone-primary" };
    const variants = {
      tone: {
        primary: rootChoice,
        danger: {
          root: "tone-danger",
        },
      },
    };
    const defaultVariants: { tone: "primary" | "danger" } = { tone: "primary" };
    const compound = {
      tone: "primary" as const,
      className: {
        root: "compound-primary",
      },
    };
    const compoundVariants = [compound];
    const recipe = testDefiner({
      styles,
      variants,
      defaultVariants,
      compoundVariants,
    });

    styles.root[0] = "mutated";
    (styles.root[1] as Record<string, boolean>).retained = false;
    rootChoice.root = "mutated-choice";
    defaultVariants.tone = "danger";
    compound.className.root = "mutated-compound";
    compoundVariants.length = 0;

    expect(recipe().root()).toEqual("base retained tone-primary compound-primary");
  });

  it("rejects a part deleted after key capture without reading its prototype fallback", () => {
    const previousDescriptor = Object.getOwnPropertyDescriptor(Object.prototype, "icon");
    const styles: Record<string, unknown> = {};
    let prototypeReads = 0;
    Object.defineProperty(styles, "root", {
      configurable: true,
      enumerable: true,
      get() {
        Reflect.deleteProperty(styles, "icon");
        return "root";
      },
    });
    Object.defineProperty(styles, "icon", {
      configurable: true,
      enumerable: true,
      value: "icon",
    });
    Object.defineProperty(Object.prototype, "icon", {
      configurable: true,
      get() {
        prototypeReads++;
        return "polluted";
      },
    });

    let error: unknown;
    try {
      error = captureError(() => testDefiner({ styles } as never));
    } finally {
      if (previousDescriptor === undefined) {
        Reflect.deleteProperty(Object.prototype, "icon");
      } else {
        Object.defineProperty(Object.prototype, "icon", previousDescriptor);
      }
    }

    expect(error instanceof Error ? error.message : undefined).toEqual("[TeaCSS recipe] definition.styles.icon: expected an own enumerable field");
    expect(prototypeReads).toEqual(0);
  });

  it("snapshots a Proxy part descriptor before its trap deletes the property", () => {
    const target = Object.assign(Object.create({ root: "polluted" }), { root: "safe" }) as { root: string };
    let descriptorReads = 0;
    let prototypeReads = 0;
    const styles = new Proxy(target, {
      getPrototypeOf() {
        return Object.prototype;
      },
      getOwnPropertyDescriptor(current, property) {
        const descriptor = Reflect.getOwnPropertyDescriptor(current, property);
        if (property === "root") {
          descriptorReads++;
          if (descriptorReads === 2) Reflect.deleteProperty(current, property);
        }
        return descriptor;
      },
      get(current, property, receiver) {
        if (property === "root") prototypeReads++;
        return Reflect.get(current, property, receiver);
      },
    });

    const recipe = testDefiner({ styles });

    expect(recipe().root()).toEqual("safe");
    expect(prototypeReads).toEqual(0);
  });

  it("accepts null-prototype schema records and prototype-safe names", () => {
    const styles = Object.assign(
      Object.create(null),
      Object.fromEntries([
        ["root", "root-base"],
        ["__proto__", "proto-base"],
        ["constructor", "constructor-base"],
      ]),
    );
    const choices = Object.assign(
      Object.create(null),
      Object.fromEntries([
        ["__proto__", Object.assign(Object.create(null), Object.fromEntries([["__proto__", "proto-choice"]]))],
        ["toString", Object.assign(Object.create(null), { constructor: "string-choice" })],
      ]),
    );
    const variants = Object.assign(Object.create(null), {
      state: choices,
    });
    const recipe = testDefiner({
      styles,
      variants,
    }) as unknown as (props?: unknown) => Readonly<Record<string, () => string>>;

    expect(Object.keys(recipe())).toEqual(["root", "__proto__", "constructor"]);
    const protoResolver = Reflect.get(recipe({ state: "__proto__" } as never), "__proto__") as () => string;

    expect(protoResolver()).toEqual("proto-base proto-choice");
    expect(recipe({ state: "toString" } as never).constructor()).toEqual("constructor-base string-choice");
  });

  it("applies ordinary object-literal __proto__ semantics without creating phantom schema keys", () => {
    const recipe = testDefiner({
      styles: {
        root: "root-base",
        __proto__: "not-an-own-part",
      },
    } as never) as unknown as () => { readonly root: () => string };
    const result = recipe();

    expect(Object.keys(result)).toEqual(["root"]);
    expect(Object.hasOwn(result, "__proto__")).toEqual(false);
    expect(result.root()).toEqual("root-base");
  });

  it("does not inherit default selections from numeric Array.prototype properties", () => {
    const previousDescriptor = Object.getOwnPropertyDescriptor(Array.prototype, "1");
    let resolveRoot = () => "";
    Object.defineProperty(Array.prototype, "1", {
      configurable: true,
      value: "on",
      writable: true,
    });

    try {
      const recipe = testDefiner({
        styles: {
          root: "base",
        },
        variants: {
          first: {
            off: {},
          },
          selected: {
            on: {
              root: "selected-without-input",
            },
          },
        },
      });
      resolveRoot = recipe().root;
    } finally {
      if (previousDescriptor === undefined) {
        Reflect.deleteProperty(Array.prototype, "1");
      } else {
        Object.defineProperty(Array.prototype, "1", previousDescriptor);
      }
    }

    expect(resolveRoot()).toEqual("base");
  });

  it("does not inherit variant fragments from numeric Array.prototype properties", () => {
    const previousDescriptor = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    let resolveRoot = () => "";
    Object.defineProperty(Array.prototype, "0", {
      configurable: true,
      value: ["prototype-fragment"],
      writable: true,
    });

    try {
      const recipe = testDefiner({
        styles: {
          root: "",
        },
        variants: {
          tone: {
            active: {
              root: "declared-fragment",
            },
          },
        },
      });
      resolveRoot = recipe({ tone: "active" }).root;
    } finally {
      if (previousDescriptor === undefined) {
        Reflect.deleteProperty(Array.prototype, "0");
      } else {
        Object.defineProperty(Array.prototype, "0", previousDescriptor);
      }
    }

    expect(resolveRoot()).toEqual("declared-fragment");
  });

  it("does not let numeric Array.prototype accessors replace root resolvers", () => {
    const previousDescriptor = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    let result: Record<string, () => string> = Object.create(null);
    Object.defineProperty(Array.prototype, "0", {
      configurable: true,
      get() {
        return "prototype-root";
      },
      set() {},
    });

    try {
      result = testDefiner({
        styles: {
          root: "base",
        },
      })() as Record<string, () => string>;
    } finally {
      if (previousDescriptor === undefined) {
        Reflect.deleteProperty(Array.prototype, "0");
      } else {
        Object.defineProperty(Array.prototype, "0", previousDescriptor);
      }
    }

    expect(Object.keys(result)).toEqual(["root"]);
    expect(result.root?.()).toEqual("base");
  });

  it("does not let numeric Array.prototype accessors replace class fragments", () => {
    const previousDescriptor = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    const resolveRoot = testDefiner({
      styles: {
        root: "base",
      },
    })().root;
    let output: string | undefined;
    Object.defineProperty(Array.prototype, "0", {
      configurable: true,
      get() {
        return "prototype-fragment";
      },
      set() {},
    });

    try {
      output = resolveRoot();
    } finally {
      if (previousDescriptor === undefined) {
        Reflect.deleteProperty(Array.prototype, "0");
      } else {
        Object.defineProperty(Array.prototype, "0", previousDescriptor);
      }
    }

    expect(output).toEqual("base");
  });

  it("keeps extended recipe vectors isolated from numeric Array.prototype accessors", () => {
    const previousZeroDescriptor = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    const previousOneDescriptor = Object.getOwnPropertyDescriptor(Array.prototype, "1");
    let keys: string[] = [];
    let defaultRoot = "";
    let overriddenRoot = "";
    let icon = "";
    Object.defineProperty(Array.prototype, "0", {
      configurable: true,
      get() {
        return "prototype-zero";
      },
      set() {},
    });
    Object.defineProperty(Array.prototype, "1", {
      configurable: true,
      get() {
        return "prototype-one";
      },
      set() {},
    });

    try {
      const parent = testDefiner({
        styles: {
          root: "parent",
          icon: "icon",
        },
        variants: {
          tone: {
            off: {
              root: "parent-off",
            },
            on: {
              root: "parent-on",
              icon: "icon-on",
            },
          },
          emphasis: {
            low: {
              root: "parent-low",
            },
            high: {
              root: "parent-high",
            },
          },
        },
        defaultVariants: {
          tone: "on",
          emphasis: "low",
        },
        compoundVariants: [
          {
            tone: "on",
            emphasis: ["low", "high"],
            className: {
              root: "parent-compound",
            },
          },
        ],
      });
      const child = testDefiner({
        extend: parent,
        styles: {
          root: "child",
          label: "label",
        },
        variants: {
          tone: {
            off: {
              root: "child-off",
              label: "label-off",
            },
          },
        },
        compoundVariants: [
          {
            tone: "off",
            emphasis: "high",
            className: {
              root: "child-compound",
            },
          },
        ],
      });
      const result = child();

      keys = Object.keys(result);
      defaultRoot = result.root();
      overriddenRoot = result.root({
        tone: "off",
        emphasis: "high",
        className: "caller",
      });
      icon = result.icon();
    } finally {
      if (previousZeroDescriptor === undefined) {
        Reflect.deleteProperty(Array.prototype, "0");
      } else {
        Object.defineProperty(Array.prototype, "0", previousZeroDescriptor);
      }
      if (previousOneDescriptor === undefined) {
        Reflect.deleteProperty(Array.prototype, "1");
      } else {
        Object.defineProperty(Array.prototype, "1", previousOneDescriptor);
      }
    }

    expect(keys).toEqual(["root", "icon", "label"]);
    expect(defaultRoot).toEqual("parent child parent-on parent-low parent-compound");
    expect(overriddenRoot).toEqual("parent child parent-off child-off parent-high child-compound caller");
    expect(icon).toEqual("icon icon-on");
  });

  it("survives getter-only numeric Array.prototype pollution across internal vectors", () => {
    const previousZero = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    const previousOne = Object.getOwnPropertyDescriptor(Array.prototype, "1");
    let root: string | undefined;
    let icon: string | undefined;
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
      const recipe = testDefiner({
        styles: {
          root: "base",
          icon: "icon",
        },
        variants: {
          tone: {
            on: {
              root: "tone-on",
            },
          },
          size: {
            large: {
              root: "size-large",
            },
          },
        },
        compoundVariants: [
          {
            tone: "on",
            size: "large",
            className: {
              root: "compound",
            },
          },
        ],
      });
      const result = recipe({ tone: "on" });
      root = result.root({ size: "large", className: "caller" });
      icon = result.icon();
    } catch (caught) {
      error = caught;
    } finally {
      if (previousZero === undefined) Reflect.deleteProperty(Array.prototype, "0");
      else Object.defineProperty(Array.prototype, "0", previousZero);
      if (previousOne === undefined) Reflect.deleteProperty(Array.prototype, "1");
      else Object.defineProperty(Array.prototype, "1", previousOne);
    }

    expect(error).toEqual(undefined);
    expect(root).toEqual("base tone-on size-large compound caller");
    expect(icon).toEqual("icon");
  });

  it("keeps overflow recipe vectors isolated from numeric Array.prototype accessors", () => {
    const previousDescriptor = Object.getOwnPropertyDescriptor(Array.prototype, "8");
    let output = "";
    Object.defineProperty(Array.prototype, "8", {
      configurable: true,
      get() {
        return "prototype-eight";
      },
      set() {},
    });

    try {
      const recipe = testDefiner({
        styles: {
          root: "base",
        },
        variants: {
          v0: {
            on: {
              root: "v0",
            },
          },
          v1: {
            on: {
              root: "v1",
            },
          },
          v2: {
            on: {
              root: "v2",
            },
          },
          v3: {
            on: {
              root: "v3",
            },
          },
          v4: {
            on: {
              root: "v4",
            },
          },
          v5: {
            on: {
              root: "v5",
            },
          },
          v6: {
            on: {
              root: "v6",
            },
          },
          v7: {
            on: {
              root: "v7",
            },
          },
          v8: {
            on: {
              root: "v8",
            },
          },
        },
        defaultVariants: {
          v0: "on",
          v1: "on",
          v2: "on",
          v3: "on",
          v4: "on",
          v5: "on",
          v6: "on",
          v7: "on",
        },
        compoundVariants: [
          {
            v8: "on",
            className: {
              root: "compound",
            },
          },
        ],
      });

      output = recipe().root({
        v8: "on",
        className: "caller",
      });
    } finally {
      if (previousDescriptor === undefined) {
        Reflect.deleteProperty(Array.prototype, "8");
      } else {
        Object.defineProperty(Array.prototype, "8", previousDescriptor);
      }
    }

    expect(output).toEqual("base v0 v1 v2 v3 v4 v5 v6 v7 v8 compound caller");
  });

  it("rejects non-plain schema records and sparse schema arrays", () => {
    const customParts = Object.create({ root: "" });
    const customChoices = Object.create({ yes: {} });
    const sparseCompounds = new Array(1);
    const sparseCondition = new Array(1);
    const partsError = captureError(() => testDefiner({ styles: customParts } as never));
    const choicesError = captureError(() => testDefiner({ styles: { root: "" }, variants: { tone: customChoices } } as never));
    const compoundsError = captureError(() => testDefiner({ styles: { root: "" }, compoundVariants: sparseCompounds } as never));
    const conditionError = captureError(() =>
      testDefiner({
        styles: { root: "" },
        variants: { tone: { primary: {} } },
        compoundVariants: [{ tone: sparseCondition, className: { root: "" } }],
      } as never),
    );

    expect(partsError instanceof TypeError).toEqual(true);
    expect(choicesError instanceof TypeError).toEqual(true);
    expect(compoundsError instanceof TypeError).toEqual(true);
    expect(conditionError instanceof TypeError).toEqual(true);
  });

  it("does not trust a Proxy get trap for condition-array length", () => {
    let lengthReads = 0;
    const emptyCondition = new Proxy([], {
      get(target, property, receiver) {
        if (property === "length") {
          lengthReads++;
          return lengthReads === 1 ? 1 : 0;
        }
        return Reflect.get(target, property, receiver);
      },
    });
    const error = captureError(() =>
      testDefiner({
        styles: { root: "" },
        variants: { tone: { primary: {} } },
        compoundVariants: [{ tone: emptyCondition, className: { root: "" } }],
      } as never),
    );

    expect(error instanceof TypeError).toEqual(true);
    expect(lengthReads).toEqual(0);
  });

  it("snapshots dense Proxy condition arrays in numeric index order", () => {
    const condition = new Proxy(["primary", "secondary"] as const, {
      ownKeys() {
        return ["1", "0", "length"];
      },
    });
    const recipe = testDefiner({
      styles: { root: "base" },
      variants: {
        tone: {
          primary: { root: "primary" },
          secondary: { root: "secondary" },
        },
      },
      compoundVariants: [{ tone: condition, className: { root: "compound" } }],
    });

    expect(recipe({ tone: "primary" }).root()).toEqual("base primary compound");
    expect(recipe({ tone: "secondary" }).root()).toEqual("base secondary compound");
  });

  it("looks up large captured and per-style variant prop snapshots on a linear-time path", () => {
    const count = 32_000;
    const props: Record<string, string> = Object.create(null);
    const variants: Record<string, { enabled: Record<string, never> }> = Object.create(null);
    for (let index = 0; index < count; index++) {
      const name = `variant${index}`;
      props[name] = "enabled";
      variants[name] = { enabled: {} };
    }
    const recipe = testDefiner({ styles: { root: "" }, variants } as never) as unknown as (props?: unknown) => { readonly root: (props?: unknown) => string };
    const startedAt = performance.now();
    const result = recipe(props as never);

    expect(result.root(props as never)).toEqual("");
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  it("rejects empty choices, naked outputs, unknown targets, and invalid defaults", () => {
    const emptyChoices = captureError(() => testDefiner({ styles: { root: "" }, variants: { tone: {} } } as never));
    const nakedChoice = captureError(() => testDefiner({ styles: { root: "" }, variants: { tone: { primary: "primary" } } } as never));
    const unknownChoiceTarget = captureError(() => testDefiner({ styles: { root: "" }, variants: { tone: { primary: { icon: "icon" } } } } as never));
    const unknownDefaultVariant = captureError(() => testDefiner({ styles: { root: "" }, defaultVariants: { tone: "primary" } } as never));
    const unknownDefaultChoice = captureError(() =>
      testDefiner({
        styles: { root: "" },
        variants: { tone: { primary: {} } },
        defaultVariants: { tone: "danger" },
      } as never),
    );

    expect(emptyChoices instanceof TypeError).toEqual(true);
    expect(nakedChoice instanceof TypeError).toEqual(true);
    expect(unknownChoiceTarget instanceof TypeError).toEqual(true);
    expect(unknownDefaultVariant instanceof TypeError).toEqual(true);
    expect(unknownDefaultChoice instanceof TypeError).toEqual(true);
  });

  it("ignores inherited, hidden, and symbol definition fields without reading them", () => {
    let inheritedReads = 0;
    let hiddenReads = 0;
    let symbolReads = 0;
    const symbol = Symbol("ignored");
    const prototype = Object.defineProperty({}, "anatomy", {
      enumerable: true,
      get() {
        inheritedReads++;
        return null;
      },
    });
    const definitionTarget = Object.create(prototype) as Record<PropertyKey, unknown>;
    definitionTarget.styles = { root: "root" };
    Object.defineProperty(definitionTarget, "slots", {
      get() {
        hiddenReads++;
        return null;
      },
    });
    Object.defineProperty(definitionTarget, symbol, {
      enumerable: true,
      get() {
        symbolReads++;
        return null;
      },
    });
    const definition = new Proxy(definitionTarget, {
      getPrototypeOf() {
        return Object.prototype;
      },
    });

    const recipe = testDefiner(definition as never) as unknown as () => { readonly root: () => string };
    expect(recipe().root()).toEqual("root");
    expect(inheritedReads).toEqual(0);
    expect(hiddenReads).toEqual(0);
    expect(symbolReads).toEqual(0);
  });

  it("uses normal JavaScript key ordering for recipe results", () => {
    const recipe = testDefiner({
      styles: {
        root: "",
        10: "",
        2: "",
        label: "",
      },
    });

    expect(Object.keys(recipe())).toEqual(["2", "10", "root", "label"]);
  });

  it("resolves the complete selection table and rejects unknown runtime values", () => {
    const recipe = testDefiner({
      styles: {
        root: "base",
      },
      variants: {
        size: {
          "": { root: "empty" },
          small: { root: "small" },
          large: { root: "large" },
        },
        active: {
          true: { root: "active" },
        },
        count: {
          0: { root: "zero" },
        },
      },
      defaultVariants: {
        size: "small",
      },
      compoundVariants: [
        { active: false, className: { root: "inactive-compound" } },
        { active: null, className: { root: "disabled-compound" } },
      ],
    });

    expect(recipe().root()).toEqual("base small");
    expect(recipe({ size: undefined }).root()).toEqual("base small");
    expect(recipe({ size: "large" }).root()).toEqual("base large");
    expect(recipe({ size: null }).root()).toEqual("base");
    expect(recipe({ size: "" }).root()).toEqual("base empty");
    expect(recipe({ active: false }).root()).toEqual("base small inactive-compound");
    expect(recipe({ active: true }).root()).toEqual("base small active");
    expect(recipe({ active: null }).root()).toEqual("base small disabled-compound");
    expect(recipe({ count: 0 }).root()).toEqual("base small zero");
    expect(captureError(() => recipe({ active: "false" } as never)) instanceof TypeError).toEqual(true);
    expect(captureError(() => recipe({ size: false } as never)) instanceof TypeError).toEqual(true);
    expect(captureError(() => recipe({ size: "missing" } as never)) instanceof TypeError).toEqual(true);
    expect(captureError(() => recipe({ count: Number.NaN } as never)) instanceof TypeError).toEqual(true);
    expect(captureError(() => recipe({ count: 1n } as never)) instanceof TypeError).toEqual(true);
    expect(captureError(() => recipe({ count: Symbol("0") } as never)) instanceof TypeError).toEqual(true);
    expect(captureError(() => recipe({ count: {} } as never)) instanceof TypeError).toEqual(true);
  });

  it("canonicalizes boolean and numeric selections for compounds", () => {
    const recipe = testDefiner({
      styles: {
        root: "",
      },
      variants: {
        selected: {
          true: { root: "selected" },
          false: { root: "unselected" },
        },
        count: {
          0: { root: "count-zero" },
          1: { root: "count-one" },
        },
      },
      compoundVariants: [
        { selected: "true", count: "0", className: { root: "string-compound" } },
        { selected: [false], count: [1], className: { root: "literal-compound" } },
      ],
    });

    expect(recipe({ selected: true, count: 0 }).root()).toEqual("selected count-zero string-compound");
    expect(recipe({ selected: "false", count: "1" }).root()).toEqual("unselected count-one literal-compound");
  });

  it("distinguishes unselected, disabled, and branchless boolean states", () => {
    const recipe = testDefiner({
      styles: {
        root: "",
      },
      variants: {
        visible: {
          true: {
            root: "visible",
          },
        },
      },
      compoundVariants: [
        { visible: true, className: { root: "true-compound" } },
        { visible: false, className: { root: "false-compound" } },
        { visible: null, className: { root: "null-compound" } },
      ],
    });

    expect(recipe().root()).toEqual("");
    expect(recipe({ visible: true }).root()).toEqual("visible true-compound");
    expect(recipe({ visible: false }).root()).toEqual("false-compound");
    expect(recipe({ visible: null }).root()).toEqual("null-compound");
  });

  it("broadcasts a compound className to selected styles and preserves merge order", () => {
    const calls: unknown[][] = [];
    const defineBroadcastRecipe = createDefiner({
      merge(...inputs) {
        calls.push(inputs);
        return inputs.join("|");
      },
    });
    const recipe = defineBroadcastRecipe({
      styles: {
        base: "base",
        icon: "icon",
        label: "label",
      },
      variants: {
        tone: {
          neutral: {
            base: "base-neutral",
            icon: "icon-neutral",
            label: "label-neutral",
          },
          accent: {
            base: "base-accent",
            icon: "icon-accent",
            label: "label-accent",
          },
        },
      },
      compoundVariants: [
        {
          tone: "accent",
          styleKeys: ["base", "icon"],
          className: "shared-compound",
        },
        {
          tone: "accent",
          className: {
            base: "base-compound",
          },
        },
      ],
    });
    const result = recipe({ tone: "neutral" });
    const callerClassName = ["caller", { active: true }];

    expect(result.base({ tone: "accent", className: callerClassName })).toEqual("base|base-accent|shared-compound|base-compound|caller,[object Object]");
    expect(result.icon({ tone: "accent" })).toEqual("icon|icon-accent|shared-compound");
    expect(result.label({ tone: "accent" })).toEqual("label|label-accent");
    expect(calls).toEqual([
      ["base", "base-accent", "shared-compound", "base-compound", callerClassName],
      ["icon", "icon-accent", "shared-compound"],
      ["label", "label-accent"],
    ]);
  });

  it("broadcasts child compounds to inherited styles", () => {
    const parent = testDefiner({
      styles: {
        base: "parent-base",
        icon: "parent-icon",
      },
      variants: {
        tone: {
          accent: {
            base: "parent-base-accent",
            icon: "parent-icon-accent",
          },
        },
      },
    });
    const child = testDefiner({
      extend: parent,
      compoundVariants: [
        {
          tone: "accent",
          styleKeys: ["base", "icon"],
          className: "child-compound",
        },
      ],
    });

    expect(child({ tone: "accent" }).base()).toEqual("parent-base parent-base-accent child-compound");
    expect(child({ tone: "accent" }).icon()).toEqual("parent-icon parent-icon-accent child-compound");
    expect(parent({ tone: "accent" }).base()).toEqual("parent-base parent-base-accent");
    expect(parent({ tone: "accent" }).icon()).toEqual("parent-icon parent-icon-accent");
  });

  it("validates broadcast compound style key lists", () => {
    const sparseStyleKeys = ["base", "deleted", "icon"];
    delete sparseStyleKeys[1];
    const hiddenStyleKeys = ["base"];
    Object.defineProperty(hiddenStyleKeys, 0, {
      configurable: true,
      enumerable: false,
      value: "base",
      writable: true,
    });

    const empty = captureError(() => testDefiner({ styles: { base: "", icon: "" }, compoundVariants: [{ styleKeys: [], className: "shared" }] } as never));
    const sparse = captureError(() => testDefiner({ styles: { base: "", icon: "" }, compoundVariants: [{ styleKeys: sparseStyleKeys, className: "shared" }] } as never));
    const hidden = captureError(() => testDefiner({ styles: { base: "", icon: "" }, compoundVariants: [{ styleKeys: hiddenStyleKeys, className: "shared" }] } as never));
    const nonString = captureError(() => testDefiner({ styles: { base: "", icon: "" }, compoundVariants: [{ styleKeys: [0], className: "shared" }] } as never));
    const unknown = captureError(() => testDefiner({ styles: { base: "", icon: "" }, compoundVariants: [{ styleKeys: ["missing"], className: "shared" }] } as never));
    const duplicate = captureError(() => testDefiner({ styles: { base: "", icon: "" }, compoundVariants: [{ styleKeys: ["base", "base"], className: "shared" }] } as never));

    expect(empty instanceof Error ? empty.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].styleKeys: expected a non-empty array");
    expect(sparse instanceof Error ? sparse.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].styleKeys: expected a dense own-indexed array");
    expect(hidden instanceof Error ? hidden.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].styleKeys: expected a dense own-indexed array");
    expect(nonString instanceof Error ? nonString.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].styleKeys[0]: expected a declared style name");
    expect(unknown instanceof Error ? unknown.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].styleKeys[0]: unknown style target");
    expect(duplicate instanceof Error ? duplicate.message : undefined).toEqual('[TeaCSS recipe] definition.compoundVariants[0].styleKeys[1]: duplicate style target "base"');
  });

  it("rejects invalid broadcast compound forms and reserves the styleKeys variant name", () => {
    const single = captureError(() => testDefiner({ styles: "base", compoundVariants: [{ styleKeys: ["base"], className: "shared" }] } as never));
    const mappedClassName = captureError(() =>
      testDefiner({
        styles: { base: "", icon: "" },
        compoundVariants: [{ styleKeys: ["base", "icon"], className: { base: "mapped" } }],
      } as never),
    );
    const styleKeysVariant = captureError(() =>
      testDefiner({
        styles: { base: "" },
        variants: {
          styleKeys: {
            active: {
              base: "active",
            },
          },
        },
      } as never),
    );

    expect(single instanceof Error ? single.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].styleKeys: only valid for multi-element recipes");
    expect(mappedClassName instanceof Error ? mappedClassName.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].className: expected a primitive string when styleKeys is present");
    expect(styleKeysVariant instanceof Error ? styleKeysVariant.message : undefined).toEqual("[TeaCSS recipe] definition.variants.styleKeys: reserved variant name");
  });

  it("treats parts as a variant condition rather than a broadcast selector", () => {
    const recipe = testDefiner({
      styles: {
        base: "base",
        icon: "icon",
      },
      variants: {
        parts: {
          active: {
            base: "base-active",
            icon: "icon-active",
          },
        },
      },
      compoundVariants: [
        {
          parts: "active",
          styleKeys: ["base", "icon"],
          className: "shared-compound",
        },
      ],
    });
    const oldSelector = captureError(() =>
      testDefiner({
        styles: { base: "", icon: "" },
        compoundVariants: [{ parts: ["base", "icon"], className: "shared" }],
      } as never),
    );

    expect(recipe({ parts: "active" }).base()).toEqual("base base-active shared-compound");
    expect(recipe({ parts: "active" }).icon()).toEqual("icon icon-active shared-compound");
    expect(oldSelector instanceof Error ? oldSelector.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].parts: unknown variant condition");
  });

  it("validates compound entries, conditions, and targets", () => {
    const missingClassName = captureError(() => testDefiner({ styles: { root: "" }, compoundVariants: [{}] } as never));
    const emptyClassName = captureError(() => testDefiner({ styles: { root: "" }, compoundVariants: [{ className: {} }] } as never));
    const nakedClassName = captureError(() => testDefiner({ styles: { root: "" }, compoundVariants: [{ className: "p:2" }] } as never));
    const unknownVariant = captureError(() => testDefiner({ styles: { root: "" }, compoundVariants: [{ tone: "primary", className: { root: "" } }] } as never));
    const undefinedCondition = captureError(() =>
      testDefiner({
        styles: { root: "" },
        variants: { tone: { primary: {} } },
        compoundVariants: [{ tone: undefined, className: { root: "" } }],
      } as never),
    );
    const emptyCondition = captureError(() =>
      testDefiner({
        styles: { root: "" },
        variants: { tone: { primary: {} } },
        compoundVariants: [{ tone: [], className: { root: "" } }],
      } as never),
    );

    expect(missingClassName instanceof TypeError).toEqual(true);
    expect(emptyClassName instanceof TypeError).toEqual(true);
    expect(nakedClassName instanceof TypeError).toEqual(true);
    expect(unknownVariant instanceof TypeError).toEqual(true);
    expect(undefinedCondition instanceof TypeError).toEqual(true);
    expect(emptyCondition instanceof TypeError).toEqual(true);
  });

  it("orders base, variants, compounds, and caller className per target", () => {
    const calls: unknown[][] = [];
    const defineCustomRecipe = createDefiner({
      merge(...inputs) {
        calls.push(inputs);
        return inputs.join(" ");
      },
    });
    const recipe = defineCustomRecipe({
      styles: {
        root: "root-base",
        icon: "icon-base",
      },
      variants: {
        tone: {
          primary: {
            root: "root-variant",
            icon: "icon-variant",
          },
        },
      },
      compoundVariants: [
        {
          tone: "primary",
          className: {
            root: "root-compound",
            icon: "icon-compound",
          },
        },
      ],
    });
    const result = recipe({ tone: "primary" });

    expect(result.root({ className: ["root-caller", { active: true }] })).toEqual("root-base root-variant root-compound root-caller,[object Object]");
    expect(result.icon()).toEqual("icon-base icon-variant icon-compound");
    expect(calls).toEqual([
      ["root-base", "root-variant", "root-compound", ["root-caller", { active: true }]],
      ["icon-base", "icon-variant", "icon-compound"],
    ]);
  });

  it("applies sparse part selections locally and re-evaluates target compounds", () => {
    const recipe = testDefiner({
      styles: {
        root: "root",
        icon: "icon",
      },
      variants: {
        tone: {
          neutral: {
            root: "root-neutral",
          },
          accent: {
            root: "root-accent",
          },
        },
        active: {
          true: {},
        },
      },
      defaultVariants: {
        tone: "neutral",
      },
      compoundVariants: [
        {
          tone: "accent",
          active: true,
          className: {
            root: "root-compound",
            icon: "icon-compound",
          },
        },
      ],
    });
    const result = recipe({ active: true });

    expect(result.root()).toEqual("root root-neutral");
    expect(result.root({ tone: "accent", className: "root-caller" })).toEqual("root root-accent root-compound root-caller");
    expect(result.root({ tone: undefined })).toEqual("root root-neutral");
    expect(result.root({ tone: null })).toEqual("root");
    expect(result.icon({ tone: "accent" })).toEqual("icon icon-compound");
    expect(result.icon()).toEqual("icon");
    expect(result.root()).toEqual("root root-neutral");
  });

  it("captures recipe props and ignores unknown, inherited, hidden, and symbol values", () => {
    let unknownReads = 0;
    let inheritedReads = 0;
    let hiddenReads = 0;
    let symbolReads = 0;
    const symbol = Symbol("tone");
    const prototype = Object.defineProperty({}, "tone", {
      enumerable: true,
      get() {
        inheritedReads++;
        return "danger";
      },
    });
    const props = Object.create(prototype) as Record<PropertyKey, unknown>;
    Object.defineProperty(props, "tone", {
      configurable: true,
      enumerable: true,
      writable: true,
      value: "primary",
    });
    Object.defineProperty(props, "unknown", {
      enumerable: true,
      get() {
        unknownReads++;
        return "ignored";
      },
    });
    Object.defineProperty(props, "hidden", {
      get() {
        hiddenReads++;
        return "ignored";
      },
    });
    Object.defineProperty(props, symbol, {
      enumerable: true,
      get() {
        symbolReads++;
        return "ignored";
      },
    });
    const recipe = testDefiner({
      styles: { root: "" },
      variants: {
        tone: {
          primary: { root: "primary" },
          danger: { root: "danger" },
        },
      },
    });
    const result = recipe(props as never);
    props.tone = "danger";

    expect(result.root()).toEqual("primary");
    expect(unknownReads).toEqual(0);
    expect(inheritedReads).toEqual(0);
    expect(hiddenReads).toEqual(0);
    expect(symbolReads).toEqual(0);
  });

  it("ignores unknown, inherited, hidden, and symbol style resolver props without reading them", () => {
    let unknownReads = 0;
    let inheritedReads = 0;
    let hiddenReads = 0;
    let symbolReads = 0;
    const symbol = Symbol("ignored");
    const prototype = Object.defineProperty({}, "tone", {
      enumerable: true,
      get() {
        inheritedReads++;
        return "danger";
      },
    });
    const props = Object.create(prototype) as Record<PropertyKey, unknown>;
    Object.defineProperty(props, "unknown", {
      enumerable: true,
      get() {
        unknownReads++;
        return "ignored";
      },
    });
    Object.defineProperty(props, "hidden", {
      get() {
        hiddenReads++;
        return "ignored";
      },
    });
    Object.defineProperty(props, symbol, {
      enumerable: true,
      get() {
        symbolReads++;
        return "ignored";
      },
    });
    const recipe = testDefiner({
      styles: { root: "" },
      variants: {
        tone: {
          primary: { root: "primary" },
          danger: { root: "danger" },
        },
      },
      defaultVariants: {
        tone: "primary",
      },
    });

    expect(recipe().root(props as never)).toEqual("primary");
    expect(unknownReads).toEqual(0);
    expect(inheritedReads).toEqual(0);
    expect(hiddenReads).toEqual(0);
    expect(symbolReads).toEqual(0);
  });

  it("observes style resolver props in the specified fixed-key order", () => {
    const events: string[] = [];
    const recipe = testDefiner({
      styles: { root: "" },
      variants: {
        tone: {
          primary: { root: "primary" },
          danger: { root: "danger" },
        },
        size: {
          small: { root: "small" },
          large: { root: "large" },
        },
      },
    });
    const props = {
      get tone() {
        events.push("tone");
        Object.defineProperty(this, "added", {
          enumerable: true,
          get() {
            events.push("added");
            return "ignored";
          },
        });
        Object.defineProperty(this, "size", {
          enumerable: true,
          configurable: true,
          value: "large",
        });
        return "primary";
      },
      get size() {
        events.push("size-original");
        return "small";
      },
      get className() {
        events.push("className");
        return "caller";
      },
    };

    expect(recipe().root(props as never)).toEqual("primary large caller");
    expect(events).toEqual(["tone", "className"]);
  });

  it("rejects class and invalid selections before reading values or merging", () => {
    let selectionReads = 0;
    let classNameReads = 0;
    let mergeCalls = 0;
    const defineCustomRecipe = createDefiner({
      merge() {
        mergeCalls++;
        return "";
      },
    });
    const recipe = defineCustomRecipe({
      styles: { root: "" },
      variants: {
        tone: {
          primary: {},
        },
      },
    });
    const classProps = {
      get class() {
        throw new Error("class value was read");
      },
      get tone() {
        selectionReads++;
        return "primary";
      },
    };
    const invalidProps = {
      get tone() {
        selectionReads++;
        return "missing";
      },
      get className() {
        classNameReads++;
        return "caller";
      },
    };

    expect(captureError(() => recipe().root(classProps as never)) instanceof TypeError).toEqual(true);
    expect(captureError(() => recipe().root(invalidProps as never)) instanceof TypeError).toEqual(true);
    expect(selectionReads).toEqual(1);
    expect(classNameReads).toEqual(0);
    expect(mergeCalls).toEqual(0);
  });

  it("rejects recipe class fields before reading declared selections", () => {
    let toneReads = 0;
    const recipe = testDefiner({
      styles: { root: "" },
      variants: {
        tone: {
          primary: {},
        },
      },
    });
    const props = {
      get className() {
        throw new Error("className value was read");
      },
      get tone() {
        toneReads++;
        return "primary";
      },
    };

    expect(captureError(() => recipe(props as never)) instanceof TypeError).toEqual(true);
    expect(toneReads).toEqual(0);
  });

  it("propagates schema, props, and className proxy or accessor exceptions unchanged", () => {
    const prototypeFailure = new Error("prototype failed");
    const ownKeysFailure = new Error("ownKeys failed");
    const classNameFailure = new Error("className failed");
    const definition = new Proxy(
      {},
      {
        getPrototypeOf() {
          throw prototypeFailure;
        },
      },
    );
    const recipeProps = new Proxy(
      {},
      {
        ownKeys() {
          throw ownKeysFailure;
        },
      },
    );
    const partProps = Object.defineProperty({}, "className", {
      enumerable: true,
      get() {
        throw classNameFailure;
      },
    });
    const recipe = testDefiner({ styles: { root: "" } });

    expect(captureError(() => testDefiner(definition as never))).toEqual(prototypeFailure);
    expect(captureError(() => recipe(recipeProps))).toEqual(ownKeysFailure);
    expect(captureError(() => recipe().root(partProps))).toEqual(classNameFailure);
  });

  it("keeps the type-only recipe carrier absent from runtime objects", () => {
    const recipe = testDefiner({ styles: { root: "" } });

    expect(Object.keys(recipe)).toEqual([]);
    expect(Object.getOwnPropertySymbols(recipe)).toEqual([]);
  });

  it("calls the merger exactly once for successful empty and non-empty styles", () => {
    const calls: unknown[][] = [];
    const defineCustomRecipe = createDefiner({
      merge(...inputs) {
        calls.push(inputs);
        return "";
      },
    });
    const result = defineCustomRecipe({
      styles: {
        root: "",
      },
    })();

    expect(result.root()).toEqual("");
    expect(result.root({ className: undefined })).toEqual("");
    expect(result.root({ className: "" })).toEqual("");
    expect(calls).toEqual([[], [], [""]]);
  });

  it("extends one parent with parent-first unions, defaults, and compounds", () => {
    const parent = testDefiner({
      styles: {
        root: "parent-root p:1",
        icon: "parent-icon",
      },
      variants: {
        tone: {
          neutral: {
            root: "parent-neutral",
          },
          accent: {
            root: "parent-accent p:2",
          },
        },
        active: {
          true: {
            icon: "parent-active",
          },
        },
      },
      defaultVariants: {
        tone: "neutral",
        active: false,
      },
      compoundVariants: [
        {
          tone: "accent",
          className: {
            root: "parent-compound",
          },
        },
      ],
    });
    const child = testDefiner({
      extend: parent,
      styles: {
        root: "child-root p:3",
        label: "child-label",
      },
      variants: {
        tone: {
          accent: {
            root: "child-accent",
            label: "child-label-accent",
          },
        },
        active: {
          false: {
            icon: "child-inactive",
          },
        },
      },
      defaultVariants: {
        tone: "accent",
      },
      compoundVariants: [
        {
          active: false,
          className: {
            root: "child-compound",
          },
        },
      ],
    });
    const nested = testDefiner({
      extend: child,
      styles: {
        root: "nested-root",
      },
    });

    expect(child().root()).toEqual("parent-root p:1 child-root p:3 parent-accent p:2 child-accent parent-compound child-compound");
    expect(child().icon()).toEqual("parent-icon child-inactive");
    expect(child().label()).toEqual("child-label child-label-accent");
    expect(nested().root()).toEqual("parent-root p:1 child-root p:3 nested-root parent-accent p:2 child-accent parent-compound child-compound");
    expect(parent().root()).toEqual("parent-root p:1 parent-neutral");
    expect(parent().icon()).toEqual("parent-icon");
  });

  it("allows child defaults to inherit, replace, or disable parent defaults", () => {
    const parent = testDefiner({
      styles: { root: "" },
      variants: {
        tone: {
          primary: { root: "primary" },
          danger: { root: "danger" },
        },
      },
      defaultVariants: {
        tone: "primary",
      },
    });
    const inherited = testDefiner({
      extend: parent,
      styles: { root: "" },
      defaultVariants: {
        tone: undefined,
      },
    });
    const replaced = testDefiner({
      extend: parent,
      styles: { root: "" },
      defaultVariants: {
        tone: "danger",
      },
    });
    const disabled = testDefiner({
      extend: parent,
      styles: { root: "" },
      defaultVariants: {
        tone: null,
      },
    });

    expect(inherited().root()).toEqual("primary");
    expect(replaced().root()).toEqual("danger");
    expect(disabled().root()).toEqual("");
  });

  it("rejects extension across exact definer identities", () => {
    const merge = (...inputs: unknown[]) => inputs.join(" ");
    const first = createDefiner({ merge });
    const second = createDefiner({ merge });
    const localParent = testDefiner({ styles: { root: "" } });
    const customParent = first({ styles: { root: "" } });

    const localError = captureError(() => first({ extend: localParent, styles: { root: "" } }));
    const customError = captureError(() => second({ extend: customParent, styles: { root: "" } }));
    const wrappedError = captureError(() => first({ extend: ((props?: unknown) => customParent(props as never)) as typeof customParent, styles: { root: "" } }));

    expect(localError instanceof Error ? localError.message : undefined).toEqual("[TeaCSS recipe] definition.extend: expected a recipe from this exact definer");
    expect(customError instanceof Error ? customError.message : undefined).toEqual("[TeaCSS recipe] definition.extend: expected a recipe from this exact definer");
    expect(wrappedError instanceof Error ? wrappedError.message : undefined).toEqual("[TeaCSS recipe] definition.extend: expected a recipe from this exact definer");
  });
});
