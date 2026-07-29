import { describe, expect, it } from "bun:test";
import * as classes from "./index";
import { createDefiner } from "./index";
import { toClassString } from "./merge";

const defineRecipe = createDefiner({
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
  it("defines root-only and multi-part recipes", () => {
    const root = defineRecipe({
      parts: {
        root: "p:2",
      },
    });
    const card = defineRecipe({
      parts: {
        root: "d:grid",
        header: "font-weight:700",
      },
    });

    const rootResult = root();
    const cardResult = card();

    expect(Object.getPrototypeOf(rootResult)).toEqual(null);
    expect(Object.keys(rootResult)).toEqual(["root"]);
    expect(Object.keys(cardResult)).toEqual(["root", "header"]);
    expect(rootResult.root()).toEqual("p:2");
    expect(cardResult.root()).toEqual("d:grid");
    expect(cardResult.header()).toEqual("font-weight:700");
  });

  it("binds a custom merger once and calls it once per resolved part", () => {
    const calls: unknown[][] = [];
    const receivers: unknown[] = [];
    const merge = function (this: unknown, ...inputs: unknown[]) {
      receivers.push(this);
      calls.push(inputs);
      return inputs.join("|");
    };
    const defineCustomRecipe = createDefiner({ merge });
    const button = defineCustomRecipe({
      parts: {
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
    const nonString = captureError(() => nonStringDefiner({ parts: { root: "" } })().root());

    expect(missing instanceof Error ? missing.message : undefined).toEqual("[TeaCSS recipe] createDefiner options.merge: required own enumerable field");
    expect(nonCallable instanceof Error ? nonCallable.message : undefined).toEqual("[TeaCSS recipe] createDefiner options.merge: expected a callable merger");
    expect(array instanceof TypeError).toEqual(true);
    expect(customPrototype instanceof TypeError).toEqual(true);
    expect(nonString instanceof Error ? nonString.message : undefined).toEqual("[TeaCSS recipe] part result.root: merger must return a primitive string");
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

    expect(defineCustomRecipe({ parts: { root: "p:2" } })().root()).toEqual("p:2");
  });

  it("propagates merger and participating accessor exceptions unchanged", () => {
    const mergeFailure = new Error("merge failed");
    const getterFailure = new Error("getter failed");
    const defineFailingRecipe = createDefiner({
      merge() {
        throw mergeFailure;
      },
    });
    const result = defineFailingRecipe({ parts: { root: "" } })();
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

  it("requires the closed definition schema and explicit parts.root", () => {
    const missingParts = captureError(() => defineRecipe({} as never));
    const missingRoot = captureError(() => defineRecipe({ parts: { icon: "" } } as never));
    const anatomy = captureError(() => defineRecipe({ parts: { root: "" }, anatomy: undefined } as never));
    const slots = captureError(() => defineRecipe({ parts: { root: "" }, slots: undefined } as never));
    const compoundSlots = captureError(() => defineRecipe({ parts: { root: "" }, compoundSlots: undefined } as never));
    const nullVariants = captureError(() => defineRecipe({ parts: { root: "" }, variants: null } as never));
    const nullDefaults = captureError(() => defineRecipe({ parts: { root: "" }, defaultVariants: null } as never));
    const nullCompounds = captureError(() => defineRecipe({ parts: { root: "" }, compoundVariants: null } as never));

    expect(missingParts instanceof TypeError).toEqual(true);
    expect(missingRoot instanceof TypeError).toEqual(true);
    expect(anatomy instanceof Error ? anatomy.message : undefined).toEqual("[TeaCSS recipe] definition.anatomy: unknown field");
    expect(slots instanceof Error ? slots.message : undefined).toEqual("[TeaCSS recipe] definition.slots: unknown field");
    expect(compoundSlots instanceof Error ? compoundSlots.message : undefined).toEqual("[TeaCSS recipe] definition.compoundSlots: unknown field");
    expect(nullVariants instanceof TypeError).toEqual(true);
    expect(nullDefaults instanceof TypeError).toEqual(true);
    expect(nullCompounds instanceof TypeError).toEqual(true);
  });

  it("accepts omitted or undefined optional definition fields", () => {
    const omitted = defineRecipe({
      parts: {
        root: "",
      },
    });
    const explicit = defineRecipe({
      parts: {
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
    const classPart = captureError(() => defineRecipe({ parts: { root: "", class: "" } } as never));
    const classNamePart = captureError(() => defineRecipe({ parts: { root: "", className: "" } } as never));
    const thenPart = captureError(() => defineRecipe({ parts: { root: "", then: "" } } as never));
    const toJSONPart = captureError(() => defineRecipe({ parts: { root: "", toJSON: "" } } as never));
    const toStringPart = captureError(() => defineRecipe({ parts: { root: "", toString: "" } } as never));
    const valueOfPart = captureError(() => defineRecipe({ parts: { root: "", valueOf: "" } } as never));
    const whitespacePart = captureError(() => defineRecipe({ parts: { root: "", " \t": "" } } as never));
    const whitespaceVariant = captureError(() => defineRecipe({ parts: { root: "" }, variants: { "\n": { yes: {} } } } as never));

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
    const parts = { root: ["base", { retained: true }] };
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
    const recipe = defineRecipe({
      parts,
      variants,
      defaultVariants,
      compoundVariants,
    });

    parts.root[0] = "mutated";
    (parts.root[1] as Record<string, boolean>).retained = false;
    rootChoice.root = "mutated-choice";
    defaultVariants.tone = "danger";
    compound.className.root = "mutated-compound";
    compoundVariants.length = 0;

    expect(recipe().root()).toEqual("base retained tone-primary compound-primary");
  });

  it("rejects a part deleted after key capture without reading its prototype fallback", () => {
    const previousDescriptor = Object.getOwnPropertyDescriptor(Object.prototype, "icon");
    const parts: Record<string, unknown> = {};
    let prototypeReads = 0;
    Object.defineProperty(parts, "root", {
      configurable: true,
      enumerable: true,
      get() {
        Reflect.deleteProperty(parts, "icon");
        return "root";
      },
    });
    Object.defineProperty(parts, "icon", {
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
      error = captureError(() => defineRecipe({ parts } as never));
    } finally {
      if (previousDescriptor === undefined) {
        Reflect.deleteProperty(Object.prototype, "icon");
      } else {
        Object.defineProperty(Object.prototype, "icon", previousDescriptor);
      }
    }

    expect(error instanceof Error ? error.message : undefined).toEqual("[TeaCSS recipe] definition.parts.icon: expected an own enumerable field");
    expect(prototypeReads).toEqual(0);
  });

  it("snapshots a Proxy part descriptor before its trap deletes the property", () => {
    const target = Object.assign(Object.create({ root: "polluted" }), { root: "safe" }) as { root: string };
    let descriptorReads = 0;
    let prototypeReads = 0;
    const parts = new Proxy(target, {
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

    const recipe = defineRecipe({ parts } as never);

    expect(recipe().root()).toEqual("safe");
    expect(prototypeReads).toEqual(0);
  });

  it("accepts null-prototype schema records and prototype-safe names", () => {
    const parts = Object.assign(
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
    const recipe = defineRecipe({
      parts,
      variants,
    });

    expect(Object.keys(recipe())).toEqual(["root", "__proto__", "constructor"]);
    const protoResolver = Reflect.get(recipe({ state: "__proto__" } as never), "__proto__") as () => string;

    expect(protoResolver()).toEqual("proto-base proto-choice");
    expect(recipe({ state: "toString" } as never).constructor()).toEqual("constructor-base string-choice");
  });

  it("applies ordinary object-literal __proto__ semantics without creating phantom schema keys", () => {
    const recipe = defineRecipe({
      parts: {
        root: "root-base",
        __proto__: "not-an-own-part",
      },
    } as never);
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
      const recipe = defineRecipe({
        parts: {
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
      const recipe = defineRecipe({
        parts: {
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
      result = defineRecipe({
        parts: {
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
    const resolveRoot = defineRecipe({
      parts: {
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
      const parent = defineRecipe({
        parts: {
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
      const child = defineRecipe({
        extend: parent,
        parts: {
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
      const recipe = defineRecipe({
        parts: {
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
      const recipe = defineRecipe({
        parts: {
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
    const partsError = captureError(() => defineRecipe({ parts: customParts } as never));
    const choicesError = captureError(() => defineRecipe({ parts: { root: "" }, variants: { tone: customChoices } } as never));
    const compoundsError = captureError(() => defineRecipe({ parts: { root: "" }, compoundVariants: sparseCompounds } as never));
    const conditionError = captureError(() =>
      defineRecipe({
        parts: { root: "" },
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
      defineRecipe({
        parts: { root: "" },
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
    const recipe = defineRecipe({
      parts: { root: "base" },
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

  it("looks up large captured and per-part variant prop snapshots on a linear-time path", () => {
    const count = 32_000;
    const props: Record<string, string> = Object.create(null);
    const variants: Record<string, { enabled: Record<string, never> }> = Object.create(null);
    for (let index = 0; index < count; index++) {
      const name = `variant${index}`;
      props[name] = "enabled";
      variants[name] = { enabled: {} };
    }
    const recipe = defineRecipe({ parts: { root: "" }, variants } as never);
    const startedAt = performance.now();
    const result = recipe(props as never);

    expect(result.root(props as never)).toEqual("");
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  it("rejects empty choices, naked outputs, unknown targets, and invalid defaults", () => {
    const emptyChoices = captureError(() => defineRecipe({ parts: { root: "" }, variants: { tone: {} } } as never));
    const nakedChoice = captureError(() => defineRecipe({ parts: { root: "" }, variants: { tone: { primary: "primary" } } } as never));
    const unknownChoiceTarget = captureError(() => defineRecipe({ parts: { root: "" }, variants: { tone: { primary: { icon: "icon" } } } } as never));
    const unknownDefaultVariant = captureError(() => defineRecipe({ parts: { root: "" }, defaultVariants: { tone: "primary" } } as never));
    const unknownDefaultChoice = captureError(() =>
      defineRecipe({
        parts: { root: "" },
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
    definitionTarget.parts = { root: "root" };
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

    expect(defineRecipe(definition as never)().root()).toEqual("root");
    expect(inheritedReads).toEqual(0);
    expect(hiddenReads).toEqual(0);
    expect(symbolReads).toEqual(0);
  });

  it("uses normal JavaScript key ordering for recipe results", () => {
    const recipe = defineRecipe({
      parts: {
        root: "",
        10: "",
        2: "",
        label: "",
      },
    });

    expect(Object.keys(recipe())).toEqual(["2", "10", "root", "label"]);
  });

  it("resolves the complete selection table and rejects unknown runtime values", () => {
    const recipe = defineRecipe({
      parts: {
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
    const recipe = defineRecipe({
      parts: {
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
    const recipe = defineRecipe({
      parts: {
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

  it("validates compound entries, conditions, and targets", () => {
    const missingClassName = captureError(() => defineRecipe({ parts: { root: "" }, compoundVariants: [{}] } as never));
    const emptyClassName = captureError(() => defineRecipe({ parts: { root: "" }, compoundVariants: [{ className: {} }] } as never));
    const nakedClassName = captureError(() => defineRecipe({ parts: { root: "" }, compoundVariants: [{ className: "p:2" }] } as never));
    const unknownVariant = captureError(() => defineRecipe({ parts: { root: "" }, compoundVariants: [{ tone: "primary", className: { root: "" } }] } as never));
    const undefinedCondition = captureError(() =>
      defineRecipe({
        parts: { root: "" },
        variants: { tone: { primary: {} } },
        compoundVariants: [{ tone: undefined, className: { root: "" } }],
      } as never),
    );
    const emptyCondition = captureError(() =>
      defineRecipe({
        parts: { root: "" },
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
      parts: {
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
    const recipe = defineRecipe({
      parts: {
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
    const recipe = defineRecipe({
      parts: { root: "" },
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

  it("ignores unknown, inherited, hidden, and symbol part props without reading them", () => {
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
    const recipe = defineRecipe({
      parts: { root: "" },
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

  it("observes part props in the specified fixed-key order", () => {
    const events: string[] = [];
    const recipe = defineRecipe({
      parts: { root: "" },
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
      parts: { root: "" },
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
    const recipe = defineRecipe({
      parts: { root: "" },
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
    const recipe = defineRecipe({ parts: { root: "" } });

    expect(captureError(() => defineRecipe(definition as never))).toEqual(prototypeFailure);
    expect(captureError(() => recipe(recipeProps))).toEqual(ownKeysFailure);
    expect(captureError(() => recipe().root(partProps))).toEqual(classNameFailure);
  });

  it("keeps the type-only recipe carrier absent from runtime objects", () => {
    const recipe = defineRecipe({ parts: { root: "" } });

    expect(Object.keys(recipe)).toEqual([]);
    expect(Object.getOwnPropertySymbols(recipe)).toEqual([]);
  });

  it("calls the merger exactly once for successful empty and non-empty parts", () => {
    const calls: unknown[][] = [];
    const defineCustomRecipe = createDefiner({
      merge(...inputs) {
        calls.push(inputs);
        return "";
      },
    });
    const result = defineCustomRecipe({
      parts: {
        root: "",
      },
    })();

    expect(result.root()).toEqual("");
    expect(result.root({ className: undefined })).toEqual("");
    expect(result.root({ className: "" })).toEqual("");
    expect(calls).toEqual([[], [], [""]]);
  });

  it("extends one parent with parent-first unions, defaults, and compounds", () => {
    const parent = defineRecipe({
      parts: {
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
    const child = defineRecipe({
      extend: parent,
      parts: {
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
    const nested = defineRecipe({
      extend: child,
      parts: {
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
    const parent = defineRecipe({
      parts: { root: "" },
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
    const inherited = defineRecipe({
      extend: parent,
      parts: { root: "" },
      defaultVariants: {
        tone: undefined,
      },
    });
    const replaced = defineRecipe({
      extend: parent,
      parts: { root: "" },
      defaultVariants: {
        tone: "danger",
      },
    });
    const disabled = defineRecipe({
      extend: parent,
      parts: { root: "" },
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
    const localParent = defineRecipe({ parts: { root: "" } });
    const customParent = first({ parts: { root: "" } });

    const localError = captureError(() => first({ extend: localParent, parts: { root: "" } }));
    const customError = captureError(() => second({ extend: customParent, parts: { root: "" } }));
    const wrappedError = captureError(() => first({ extend: ((props?: unknown) => customParent(props as never)) as typeof customParent, parts: { root: "" } }));

    expect(localError instanceof Error ? localError.message : undefined).toEqual("[TeaCSS recipe] definition.extend: expected a recipe from this exact definer");
    expect(customError instanceof Error ? customError.message : undefined).toEqual("[TeaCSS recipe] definition.extend: expected a recipe from this exact definer");
    expect(wrappedError instanceof Error ? wrappedError.message : undefined).toEqual("[TeaCSS recipe] definition.extend: expected a recipe from this exact definer");
  });
});
