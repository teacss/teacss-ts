import { describe, expect, it } from "bun:test";
import * as classes from "./index";
import { type ClassProp, type ConflictMeta, createDefiner, createMerger, type VariantProps } from "./index";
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

describe("recipe introspection", () => {
  it("exposes a frozen, non-enumerable config snapshot", () => {
    const button = testDefiner({
      className: "d:inline-flex",
      variants: {
        tone: { neutral: "bg-color:gray-100", accent: "bg-color:blue-500" },
        disabled: { true: "opacity:50", false: "" },
      },
      defaultVariants: { tone: "neutral", disabled: false },
      compoundVariants: [{ tone: "accent", disabled: "true", className: "text-color:white" }],
    });

    expect(button.config.slots).toEqual([]);
    expect(button.config.variants).toEqual({ tone: ["neutral", "accent"], disabled: ["true", "false"] });
    expect(button.config.defaultVariants).toEqual({ tone: "neutral", disabled: "false" });
    expect(button.config.compoundVariantCount).toEqual(1);
    expect(Object.isFrozen(button.config)).toEqual(true);
    expect(Object.isFrozen(button.config.variants)).toEqual(true);
    expect(Object.isFrozen(button.config.variants.tone)).toEqual(true);
    expect(Object.propertyIsEnumerable.call(button, "config")).toEqual(false);
    expect(Object.keys(button)).toEqual([]);
    // Plain-prototype snapshots keep the documented Record typing honest.
    expect(Object.hasOwn(button.config.variants, "tone")).toEqual(true);
    expect(Object.hasOwn(button.config.variants, "tone")).toEqual(true);
  });

  it("reports slot names for multi-element recipes", () => {
    const field = testDefiner({
      className: { root: "d:grid", label: "font-weight:600" },
      variants: { size: { sm: { root: "gap:1" }, lg: { root: "gap:3" } } },
    });

    expect(field.config.slots).toEqual(["root", "label"]);
    expect(field.config.variants).toEqual({ size: ["sm", "lg"] });
    expect(field.config.defaultVariants).toEqual({});
    expect(field.config.compoundVariantCount).toEqual(0);
  });

  it("reflects the merged variant space after extension, and every combination resolves", () => {
    const parent = testDefiner({
      className: "p:2",
      variants: { tone: { neutral: "bg-color:gray-100", accent: "bg-color:blue-500" } },
      defaultVariants: { tone: "neutral" },
    });
    const child = testDefiner({
      extend: parent,
      variants: { size: { sm: "h:8", lg: "h:12" } },
      defaultVariants: { size: "sm" },
    });

    expect(child.config.variants).toEqual({ tone: ["neutral", "accent"], size: ["sm", "lg"] });
    expect(child.config.defaultVariants).toEqual({ tone: "neutral", size: "sm" });

    for (const [axis, options] of Object.entries(child.config.variants)) {
      for (const option of options) {
        expect(typeof (child as (props?: unknown) => string)({ [axis]: option })).toEqual("string");
      }
    }
  });
});

describe("recipe composition", () => {
  it("uses a string className field for single-element recipes", () => {
    const button = testDefiner({
      className: "d:inline-flex p:2",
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
    });

    expect(button({ tone: "accent", className: "p:4" })).toEqual("d:inline-flex p:2 bg-color:blue-500 text-color:white p:4");
  });

  it("uses an object className field for multi-element recipes", () => {
    const card = testDefiner({
      className: {
        container: "d:grid",
        header: "font-weight:700",
      },
    });

    const result = card();

    expect(Object.keys(result)).toEqual(["container", "header"]);
    expect(result.container()).toEqual("d:grid");
    expect(result.header()).toEqual("font-weight:700");
  });

  it("allows classKeys as a named class key", () => {
    const recipe = testDefiner({
      className: {
        classKeys: "base",
        label: "label",
      },
      compoundVariants: [
        {
          classKeys: ["classKeys"],
          className: "broadcast",
        },
      ],
    });

    expect(recipe().classKeys()).toEqual("base broadcast");
    expect(recipe().label()).toEqual("label");
  });

  it("extends recipes only through the same className mode", () => {
    const singleParent = testDefiner({
      className: "p:2",
      variants: {
        tone: {
          neutral: "bg-color:gray-100",
        },
      },
    });
    const singleChild = testDefiner({
      extend: singleParent,
      className: "rd:2x",
      variants: {
        tone: {
          accent: "bg-color:blue-500",
        },
      },
    });
    const multiParent = testDefiner({
      className: {
        container: "d:grid",
      },
    });
    const multiChild = testDefiner({
      extend: multiParent,
      className: {
        label: "font-weight:700",
      },
    });

    const singleToMulti = captureError(() => testDefiner({ extend: singleParent, className: { container: "" } } as never));
    const multiToSingle = captureError(() => testDefiner({ extend: multiParent, className: "" } as never));

    expect(singleChild({ tone: "accent" })).toEqual("p:2 rd:2x bg-color:blue-500");
    expect(Object.keys(multiChild())).toEqual(["container", "label"]);
    expect(multiChild().container()).toEqual("d:grid");
    expect(multiChild().label()).toEqual("font-weight:700");
    expect(singleToMulti instanceof Error ? singleToMulti.message : undefined).toEqual("[TeaCSS recipe] definition.className: must be a string when extending a single-element recipe");
    expect(multiToSingle instanceof Error ? multiToSingle.message : undefined).toEqual("[TeaCSS recipe] definition.className: must be a record when extending a multi-element recipe");
  });

  it("inherits single-element classes when an extended recipe omits className", () => {
    const parent = testDefiner({
      className: "parent-base",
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

  it("inherits every named class when a multi-element child omits className", () => {
    const parent = testDefiner({
      className: {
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

  it("preserves the inherited className mode through consecutive omissions", () => {
    const parent = testDefiner({
      className: "parent-base",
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

  it("validates extend before deciding whether an omitted className is allowed", () => {
    const parent = testDefiner({
      className: "parent-base",
    });
    const foreignDefiner = createDefiner({
      merge: (...inputs) => toClassString(inputs),
    });
    const foreignParent = foreignDefiner({
      className: "foreign-base",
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
    const undefinedClassName = captureError(() => testDefiner({ extend: parent, className: undefined } as never));
    const invalidExtend = captureError(() => testDefiner({ extend: null } as never));
    const foreignExtend = captureError(() => testDefiner({ extend: foreignParent } as never));
    const throwingExtend = captureError(() => testDefiner(getterDefinition as never));

    expect(missing instanceof Error ? missing.message : undefined).toEqual("[TeaCSS recipe] definition.className: required own enumerable field");
    expect(undefinedExtend instanceof Error ? undefinedExtend.message : undefined).toEqual("[TeaCSS recipe] definition.className: required own enumerable field");
    expect(undefinedClassName instanceof Error ? undefinedClassName.message : undefined).toEqual("[TeaCSS recipe] definition.className: expected a plain record");
    expect(invalidExtend instanceof Error ? invalidExtend.message : undefined).toEqual("[TeaCSS recipe] definition.extend: expected a recipe from this exact definer");
    expect(foreignExtend instanceof Error ? foreignExtend.message : undefined).toEqual("[TeaCSS recipe] definition.extend: expected a recipe from this exact definer");
    expect(throwingExtend).toEqual(extendFailure);
  });

  it("requires primitive strings for single-element definition outputs", () => {
    const arrayChoice = captureError(() =>
      testDefiner({
        className: "",
        variants: {
          tone: {
            neutral: ["p:2"],
          },
        },
      } as never),
    );
    const mappedCompound = captureError(() =>
      testDefiner({
        className: "",
        compoundVariants: [
          {
            className: { root: "p:2" },
          },
        ],
      } as never),
    );
    const reservedClass = testDefiner({ className: "p:2" });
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
      className: "base",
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

  it("keeps object mode for one or many named classes", () => {
    const badge = testDefiner({
      className: {
        label: "p:2",
      },
    });
    const card = testDefiner({
      className: {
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
      className: {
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
    const nonString = captureError(() => nonStringDefiner({ className: { root: "" } })().root());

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

    expect(defineCustomRecipe({ className: { root: "p:2" } })().root()).toEqual("p:2");
  });

  it("propagates merger and participating accessor exceptions unchanged", () => {
    const mergeFailure = new Error("merge failed");
    const getterFailure = new Error("getter failed");
    const defineFailingRecipe = createDefiner({
      merge() {
        throw mergeFailure;
      },
    });
    const result = defineFailingRecipe({ className: { root: "" } })();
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

  it("requires className for standalone definitions and non-empty named-class maps", () => {
    const missingClassName = captureError(() => testDefiner({} as never));
    const emptyClassName = captureError(() => testDefiner({ className: {} } as never));
    const oldParts = captureError(() => testDefiner({ parts: { root: "" } } as never));
    const withoutRoot = testDefiner({ className: { icon: "inline-size:4x" } });
    const anatomy = captureError(() => testDefiner({ className: { root: "" }, anatomy: undefined } as never));
    const slots = captureError(() => testDefiner({ className: { root: "" }, slots: undefined } as never));
    const compoundSlots = captureError(() => testDefiner({ className: { root: "" }, compoundSlots: undefined } as never));
    const nullVariants = captureError(() => testDefiner({ className: { root: "" }, variants: null } as never));
    const nullDefaults = captureError(() => testDefiner({ className: { root: "" }, defaultVariants: null } as never));
    const nullCompounds = captureError(() => testDefiner({ className: { root: "" }, compoundVariants: null } as never));

    expect(missingClassName instanceof Error ? missingClassName.message : undefined).toEqual("[TeaCSS recipe] definition.className: required own enumerable field");
    expect(emptyClassName instanceof Error ? emptyClassName.message : undefined).toEqual("[TeaCSS recipe] definition.className: expected at least one named class");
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
      className: {
        root: "",
      },
    });
    const explicit = testDefiner({
      className: {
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
    const classPart = captureError(() => testDefiner({ className: { root: "", class: "" } } as never));
    const classNamePart = captureError(() => testDefiner({ className: { root: "", className: "" } } as never));
    const thenPart = captureError(() => testDefiner({ className: { root: "", then: "" } } as never));
    const toJSONPart = captureError(() => testDefiner({ className: { root: "", toJSON: "" } } as never));
    const toStringPart = captureError(() => testDefiner({ className: { root: "", toString: "" } } as never));
    const valueOfPart = captureError(() => testDefiner({ className: { root: "", valueOf: "" } } as never));
    const whitespacePart = captureError(() => testDefiner({ className: { root: "", " \t": "" } } as never));
    const whitespaceVariant = captureError(() => testDefiner({ className: { root: "" }, variants: { "\n": { yes: {} } } } as never));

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
      className: styles,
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

  it("rejects a slot deleted after key capture without reading its prototype fallback", () => {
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
      error = captureError(() => testDefiner({ className: styles } as never));
    } finally {
      if (previousDescriptor === undefined) {
        Reflect.deleteProperty(Object.prototype, "icon");
      } else {
        Object.defineProperty(Object.prototype, "icon", previousDescriptor);
      }
    }

    expect(error instanceof Error ? error.message : undefined).toEqual("[TeaCSS recipe] definition.className.icon: expected an own enumerable field");
    expect(prototypeReads).toEqual(0);
  });

  it("snapshots a Proxy slot descriptor before its trap deletes the property", () => {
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

    const recipe = testDefiner({ className: styles });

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
      className: styles,
      variants,
    }) as unknown as (props?: unknown) => Readonly<Record<string, () => string>>;

    expect(Object.keys(recipe())).toEqual(["root", "__proto__", "constructor"]);
    const protoResolver = Reflect.get(recipe({ state: "__proto__" } as never), "__proto__") as () => string;

    expect(protoResolver()).toEqual("proto-base proto-choice");
    expect(recipe({ state: "toString" } as never).constructor()).toEqual("constructor-base string-choice");
  });

  it("applies ordinary object-literal __proto__ semantics without creating phantom schema keys", () => {
    const recipe = testDefiner({
      className: {
        root: "root-base",
        __proto__: "not-an-own-slot",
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
        className: {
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
        className: {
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
        className: {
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
      className: {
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
        className: {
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
        className: {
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
        className: {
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
        className: {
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
    const customSlots = Object.create({ root: "" });
    const customChoices = Object.create({ yes: {} });
    const sparseCompounds = new Array(1);
    const sparseCondition = new Array(1);
    const slotsError = captureError(() => testDefiner({ className: customSlots } as never));
    const choicesError = captureError(() => testDefiner({ className: { root: "" }, variants: { tone: customChoices } } as never));
    const compoundsError = captureError(() => testDefiner({ className: { root: "" }, compoundVariants: sparseCompounds } as never));
    const conditionError = captureError(() =>
      testDefiner({
        className: { root: "" },
        variants: { tone: { primary: {} } },
        compoundVariants: [{ tone: sparseCondition, className: { root: "" } }],
      } as never),
    );

    expect(slotsError instanceof TypeError).toEqual(true);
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
        className: { root: "" },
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
      className: { root: "base" },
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
    const recipe = testDefiner({ className: { root: "" }, variants } as never) as unknown as (props?: unknown) => { readonly root: (props?: unknown) => string };
    const startedAt = performance.now();
    const result = recipe(props as never);

    expect(result.root(props as never)).toEqual("");
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  it("rejects empty choices, naked outputs, unknown targets, and invalid defaults", () => {
    const emptyChoices = captureError(() => testDefiner({ className: { root: "" }, variants: { tone: {} } } as never));
    const nakedChoice = captureError(() => testDefiner({ className: { root: "" }, variants: { tone: { primary: "primary" } } } as never));
    const unknownChoiceTarget = captureError(() => testDefiner({ className: { root: "" }, variants: { tone: { primary: { icon: "icon" } } } } as never));
    const unknownDefaultVariant = captureError(() => testDefiner({ className: { root: "" }, defaultVariants: { tone: "primary" } } as never));
    const unknownDefaultChoice = captureError(() =>
      testDefiner({
        className: { root: "" },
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
    definitionTarget.className = { root: "root" };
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
      className: {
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
      className: {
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
      className: {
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
      className: {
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

  it("broadcasts a compound className to selected classes and preserves merge order", () => {
    const calls: unknown[][] = [];
    const defineBroadcastRecipe = createDefiner({
      merge(...inputs) {
        calls.push(inputs);
        return inputs.join("|");
      },
    });
    const recipe = defineBroadcastRecipe({
      className: {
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
          classKeys: ["base", "icon"],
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

  it("broadcasts child compounds to inherited classes", () => {
    const parent = testDefiner({
      className: {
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
          classKeys: ["base", "icon"],
          className: "child-compound",
        },
      ],
    });

    expect(child({ tone: "accent" }).base()).toEqual("parent-base parent-base-accent child-compound");
    expect(child({ tone: "accent" }).icon()).toEqual("parent-icon parent-icon-accent child-compound");
    expect(parent({ tone: "accent" }).base()).toEqual("parent-base parent-base-accent");
    expect(parent({ tone: "accent" }).icon()).toEqual("parent-icon parent-icon-accent");
  });

  it("validates broadcast compound class key lists", () => {
    const sparseClassKeys = ["base", "deleted", "icon"];
    delete sparseClassKeys[1];
    const hiddenClassKeys = ["base"];
    Object.defineProperty(hiddenClassKeys, 0, {
      configurable: true,
      enumerable: false,
      value: "base",
      writable: true,
    });

    const empty = captureError(() => testDefiner({ className: { base: "", icon: "" }, compoundVariants: [{ classKeys: [], className: "shared" }] } as never));
    const sparse = captureError(() => testDefiner({ className: { base: "", icon: "" }, compoundVariants: [{ classKeys: sparseClassKeys, className: "shared" }] } as never));
    const hidden = captureError(() => testDefiner({ className: { base: "", icon: "" }, compoundVariants: [{ classKeys: hiddenClassKeys, className: "shared" }] } as never));
    const nonString = captureError(() => testDefiner({ className: { base: "", icon: "" }, compoundVariants: [{ classKeys: [0], className: "shared" }] } as never));
    const unknown = captureError(() => testDefiner({ className: { base: "", icon: "" }, compoundVariants: [{ classKeys: ["missing"], className: "shared" }] } as never));
    const duplicate = captureError(() => testDefiner({ className: { base: "", icon: "" }, compoundVariants: [{ classKeys: ["base", "base"], className: "shared" }] } as never));

    expect(empty instanceof Error ? empty.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].classKeys: expected a non-empty array");
    expect(sparse instanceof Error ? sparse.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].classKeys: expected a dense own-indexed array");
    expect(hidden instanceof Error ? hidden.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].classKeys: expected a dense own-indexed array");
    expect(nonString instanceof Error ? nonString.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].classKeys[0]: expected a declared class name");
    expect(unknown instanceof Error ? unknown.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].classKeys[0]: unknown class target");
    expect(duplicate instanceof Error ? duplicate.message : undefined).toEqual('[TeaCSS recipe] definition.compoundVariants[0].classKeys[1]: duplicate class target "base"');
  });

  it("rejects invalid broadcast compound forms and reserves the classKeys variant name", () => {
    const single = captureError(() => testDefiner({ className: "base", compoundVariants: [{ classKeys: ["base"], className: "shared" }] } as never));
    const mappedClassName = captureError(() =>
      testDefiner({
        className: { base: "", icon: "" },
        compoundVariants: [{ classKeys: ["base", "icon"], className: { base: "mapped" } }],
      } as never),
    );
    const classKeysVariant = captureError(() =>
      testDefiner({
        className: { base: "" },
        variants: {
          classKeys: {
            active: {
              base: "active",
            },
          },
        },
      } as never),
    );

    expect(single instanceof Error ? single.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].classKeys: only valid for multi-element recipes");
    expect(mappedClassName instanceof Error ? mappedClassName.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].className: expected a primitive string when classKeys is present");
    expect(classKeysVariant instanceof Error ? classKeysVariant.message : undefined).toEqual("[TeaCSS recipe] definition.variants.classKeys: reserved variant name");
  });

  it("rejects legacy recipe fields while allowing styles and styleKeys as ordinary variants", () => {
    const recipe = testDefiner({
      className: {
        base: "base",
        icon: "icon",
      },
      variants: {
        styles: {
          active: {
            base: "styles-active",
          },
        },
        styleKeys: {
          shared: {
            icon: "style-keys-shared",
          },
        },
      },
      compoundVariants: [
        {
          styles: "active",
          styleKeys: "shared",
          classKeys: ["base", "icon"],
          className: "compound",
        },
      ],
    });
    const legacyDefinition = captureError(() => testDefiner({ styles: "legacy" } as never));
    const legacySelector = captureError(() =>
      testDefiner({
        className: { base: "" },
        compoundVariants: [{ styleKeys: ["base"], className: "legacy" }],
      } as never),
    );

    expect(recipe({ styles: "active", styleKeys: "shared" }).base()).toEqual("base styles-active compound");
    expect(recipe({ styles: "active", styleKeys: "shared" }).icon()).toEqual("icon style-keys-shared compound");
    expect(legacyDefinition instanceof Error ? legacyDefinition.message : undefined).toEqual("[TeaCSS recipe] definition.styles: unknown field");
    expect(legacySelector instanceof Error ? legacySelector.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].styleKeys: unknown variant condition");
  });

  it("treats parts as a variant condition rather than a broadcast selector", () => {
    const recipe = testDefiner({
      className: {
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
          classKeys: ["base", "icon"],
          className: "shared-compound",
        },
      ],
    });
    const oldSelector = captureError(() =>
      testDefiner({
        className: { base: "", icon: "" },
        compoundVariants: [{ parts: ["base", "icon"], className: "shared" }],
      } as never),
    );

    expect(recipe({ parts: "active" }).base()).toEqual("base base-active shared-compound");
    expect(recipe({ parts: "active" }).icon()).toEqual("icon icon-active shared-compound");
    expect(oldSelector instanceof Error ? oldSelector.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].parts: unknown variant condition");
  });

  it("validates compound entries, conditions, and targets", () => {
    const missingClassName = captureError(() => testDefiner({ className: { root: "" }, compoundVariants: [{}] } as never));
    const emptyClassName = captureError(() => testDefiner({ className: { root: "" }, compoundVariants: [{ className: {} }] } as never));
    const nakedClassName = captureError(() => testDefiner({ className: { root: "" }, compoundVariants: [{ className: "p:2" }] } as never));
    const unknownVariant = captureError(() => testDefiner({ className: { root: "" }, compoundVariants: [{ tone: "primary", className: { root: "" } }] } as never));
    const undefinedCondition = captureError(() =>
      testDefiner({
        className: { root: "" },
        variants: { tone: { primary: {} } },
        compoundVariants: [{ tone: undefined, className: { root: "" } }],
      } as never),
    );
    const emptyCondition = captureError(() =>
      testDefiner({
        className: { root: "" },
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
      className: {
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

  it("applies sparse slot selections locally and re-evaluates target compounds", () => {
    const recipe = testDefiner({
      className: {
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
      className: { root: "" },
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
      className: { root: "" },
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
      className: { root: "" },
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
      className: { root: "" },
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
      className: { root: "" },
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
    const slotProps = Object.defineProperty({}, "className", {
      enumerable: true,
      get() {
        throw classNameFailure;
      },
    });
    const recipe = testDefiner({ className: { root: "" } });

    expect(captureError(() => testDefiner(definition as never))).toEqual(prototypeFailure);
    expect(captureError(() => recipe(recipeProps))).toEqual(ownKeysFailure);
    expect(captureError(() => recipe().root(slotProps))).toEqual(classNameFailure);
  });

  it("keeps the type-only recipe carrier absent from runtime objects", () => {
    const recipe = testDefiner({ className: { root: "" } });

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
      className: {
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
      className: {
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
      className: {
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
      className: {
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
      className: { root: "" },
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
      className: { root: "" },
      defaultVariants: {
        tone: undefined,
      },
    });
    const replaced = testDefiner({
      extend: parent,
      className: { root: "" },
      defaultVariants: {
        tone: "danger",
      },
    });
    const disabled = testDefiner({
      extend: parent,
      className: { root: "" },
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
    const localParent = testDefiner({ className: { root: "" } });
    const customParent = first({ className: { root: "" } });

    const localError = captureError(() => first({ extend: localParent, className: { root: "" } }));
    const customError = captureError(() => second({ extend: customParent, className: { root: "" } }));
    const wrappedError = captureError(() => first({ extend: ((props?: unknown) => customParent(props as never)) as typeof customParent, className: { root: "" } }));

    expect(localError instanceof Error ? localError.message : undefined).toEqual("[TeaCSS recipe] definition.extend: expected a recipe from this exact definer");
    expect(customError instanceof Error ? customError.message : undefined).toEqual("[TeaCSS recipe] definition.extend: expected a recipe from this exact definer");
    expect(wrappedError instanceof Error ? wrappedError.message : undefined).toEqual("[TeaCSS recipe] definition.extend: expected a recipe from this exact definer");
  });
});

// ---------------------------------------------------------------------------
// Type-level contracts, moved from the former recipe.type-test.ts. These
// functions are compiled by `bun run typecheck` and never executed; the
// runtime behavior of every scenario is covered by the tests above.
// ---------------------------------------------------------------------------

const typeTestDefiner = createDefiner({
  merge: () => "",
});

type Equal<Left, Right> = (<Value>() => Value extends Left ? 1 : 2) extends <Value>() => Value extends Right ? 1 : 2 ? ((<Value>() => Value extends Right ? 1 : 2) extends <Value>() => Value extends Left ? 1 : 2 ? true : false) : false;

type Assert<Condition extends true> = Condition;

function assertClassNameModes() {
  const plainSingle = typeTestDefiner({
    className: "p:2",
  });
  const plainSingleProps: VariantProps<typeof plainSingle> = {};

  plainSingle({
    className: ["p:4", { "d:block": true }],
  });
  void plainSingleProps;

  type PlainSingleVariantKeys = Assert<Equal<Extract<keyof VariantProps<typeof plainSingle>, string | number>, never>>;
  void (0 as unknown as PlainSingleVariantKeys);

  // @ts-expect-error VariantProps remain a props object even when no variants are declared.
  const primitivePlainSingleProps: VariantProps<typeof plainSingle> = 42;
  void primitivePlainSingleProps;

  // @ts-expect-error VariantProps excludes the caller className accepted by the recipe call.
  const classNamePlainSingleProps: VariantProps<typeof plainSingle> = { className: "p:4" };
  void classNamePlainSingleProps;

  const single = typeTestDefiner({
    className: "d:inline-flex p:2",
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
  });
  const singleResult = single({
    tone: "accent",
    className: "p:4",
  });

  type SingleResult = Assert<Equal<typeof singleResult, string>>;
  type SingleVariantKeys = Assert<Equal<keyof VariantProps<typeof single>, "tone">>;
  void (0 as unknown as SingleResult);
  void (0 as unknown as SingleVariantKeys);

  const multiElement = typeTestDefiner({
    className: {
      container: "d:grid",
      header: "font-weight:700",
    },
  });
  const multiElementResult = multiElement();

  type MultiElementResultKeys = Assert<Equal<keyof typeof multiElementResult, "container" | "header">>;
  void (0 as unknown as MultiElementResultKeys);

  // @ts-expect-error Multi-element recipe calls keep caller classes on a resolver.
  multiElement({ className: "p:4" });

  // @ts-expect-error The superseded top-level parts field is not a recipe definition field.
  typeTestDefiner({ parts: { root: "" } });

  // @ts-expect-error Top-level arrays are ambiguous and cannot select a className mode.
  typeTestDefiner({ className: ["p:2"] });

  // @ts-expect-error Multi-element className maps require at least one named class.
  typeTestDefiner({ className: {} });

  const singleChild = typeTestDefiner({
    extend: single,
    className: "rd:2x",
    variants: {
      size: {
        small: "p:1",
      },
    },
  });
  const multiChild = typeTestDefiner({
    extend: multiElement,
    className: {
      icon: "inline-size:4x",
    },
  });

  singleChild({ tone: "neutral", size: "small", className: ["p:2", { "d:block": true }] });
  multiChild().container();
  multiChild().icon();

  // @ts-expect-error Single-element parents cannot be extended by object className maps.
  typeTestDefiner({ extend: single, className: { icon: "" } });

  // @ts-expect-error Multi-element parents cannot be extended by string className values.
  typeTestDefiner({ extend: multiElement, className: "" });

  // @ts-expect-error Single-element variant outputs must be primitive strings.
  typeTestDefiner({ className: "", variants: { tone: { neutral: ["p:2"] } } });

  // @ts-expect-error Single-element compound output must be a primitive string.
  typeTestDefiner({ className: "", compoundVariants: [{ className: { root: "p:2" } }] });

  const ambiguousClassName: string | { readonly icon: string } = Math.random() > 0.5 ? "" : { icon: "" };
  // @ts-expect-error Callers must narrow className before selecting a recipe shape.
  typeTestDefiner({ className: ambiguousClassName });
}

function assertCreateDefinerOptions() {
  const defineCustomRecipe = createDefiner({
    merge(...inputs) {
      return inputs.join(" ");
    },
  });

  defineCustomRecipe({
    className: {
      root: "d:block",
    },
  });

  // @ts-expect-error createDefiner requires an options record.
  createDefiner();

  // @ts-expect-error createDefiner requires merge.
  createDefiner({});

  // @ts-expect-error merge must be callable.
  createDefiner({ merge: "not-callable" });

  // @ts-expect-error merger is not a compatibility alias.
  createDefiner({ merger: (...inputs: unknown[]) => inputs.join(" ") });

  // @ts-expect-error Fresh options literals reject unknown fields.
  createDefiner({ merge: () => "", unknown: undefined });

  const callableOptions = Object.assign(() => undefined, { merge: () => "" });
  const arrayOptions = Object.assign([], { merge: () => "" });

  // @ts-expect-error Callable objects cannot masquerade as createDefiner options.
  createDefiner(callableOptions);

  // @ts-expect-error Arrays cannot masquerade as createDefiner options.
  createDefiner(arrayOptions);

  type ExtractedDefinerOptions = Parameters<typeof createDefiner>[0];
  // @ts-expect-error Extracted createDefiner options retain the non-callable record contract.
  const invalidExtractedDefinerOptions: ExtractedDefinerOptions = callableOptions;
  // @ts-expect-error Extracted createDefiner options retain the non-array record contract.
  const invalidExtractedArrayOptions: ExtractedDefinerOptions = arrayOptions;
  void invalidExtractedArrayOptions;
  void invalidExtractedDefinerOptions;
}

function assertNamedInterfaceInputs() {
  interface Flags {
    active: boolean;
    hidden: boolean;
  }
  interface Keywords {
    inset: readonly string[];
    p: string;
  }
  interface Overlaps {
    p: readonly ["px", "py"];
  }
  interface Parts {
    icon: string;
    root: string;
  }
  interface NeutralTargets {
    root: string;
  }
  interface AccentTargets {
    icon: string;
  }
  interface ToneChoices {
    accent: AccentTargets;
    neutral: NeutralTargets;
  }
  interface Variants {
    tone: ToneChoices;
  }
  interface CompoundEntry {
    className: { root: string };
    tone: "neutral";
  }
  interface UnknownTargets {
    missing: string;
    root: string;
  }
  interface OptionalUnknownTargets {
    missing?: undefined;
    root: string;
  }
  interface InvalidToneChoices {
    neutral: UnknownTargets;
  }
  interface OptionalInvalidToneChoices {
    neutral: OptionalUnknownTargets;
  }
  interface InvalidVariants {
    tone: InvalidToneChoices;
  }
  interface OptionalInvalidVariants {
    tone: OptionalInvalidToneChoices;
  }
  interface UnionInvalidToneChoices {
    neutral: { root: string } | { missing: string; root: string };
  }
  interface UnionInvalidVariants {
    tone: UnionInvalidToneChoices;
  }
  interface UnionInvalidValueToneChoices {
    neutral: { root: string } | { icon: symbol; root: string };
  }
  interface UnionInvalidValueVariants {
    tone: UnionInvalidValueToneChoices;
  }
  interface OpenInvalidToneChoices {
    neutral: Record<string, string> & { root: string };
  }
  interface OpenInvalidVariants {
    tone: OpenInvalidToneChoices;
  }
  interface SafeToneChoices {
    neutral: { icon: string } | { root: string };
  }
  interface SafeVariants {
    tone: SafeToneChoices;
  }
  interface InvalidCompoundEntry {
    className: UnknownTargets;
    tone: "neutral";
  }
  interface UnionInvalidCompoundEntry {
    className: { root: string } | { missing: string; root: string };
    tone: "neutral";
  }
  interface UnionInvalidValueCompoundEntry {
    className: { root: string } | { icon: symbol; root: string };
    tone: "neutral";
  }
  interface SafeCompoundEntry {
    className: { icon: string } | { root: string };
    tone: "neutral";
  }

  const flags: Flags = { active: true, hidden: false };
  const conflicts: ConflictMeta<Keywords, Overlaps> = {
    keywords: { inset: ["top", "right"], p: "padding" } as Keywords,
    overlaps: { p: ["px", "py"] } as Overlaps,
  };
  interface InvalidKeywords {
    p: symbol;
  }
  interface InvalidOverlaps {
    p: { nope: true };
  }
  const keywords: Keywords = { inset: ["top", "right"], p: "padding" };
  const overlaps: Overlaps = { p: ["px", "py"] };
  const invalidKeywords: InvalidKeywords = { p: Symbol("invalid") };
  const invalidOverlaps: InvalidOverlaps = { p: { nope: true } };
  // @ts-expect-error ConflictMeta rejects invalid atoms in fresh literals.
  const invalidConflictMeta: ConflictMeta = { keywords: { p: Symbol("invalid") }, overlaps: { p: { nope: true } } };
  // @ts-expect-error Conflict tables must be plain record-shaped objects, not callables.
  const invalidCallableConflictMeta: ConflictMeta<() => number, {}> = { keywords: () => 1, overlaps: {} };
  // @ts-expect-error Conflict tables must be plain record-shaped objects, not arrays.
  const invalidArrayConflictMeta: ConflictMeta<readonly [], {}> = { keywords: [], overlaps: {} };
  // @ts-expect-error createMerger rejects invalid atoms in fresh literals.
  createMerger({ conflicts: { keywords: { p: Symbol("invalid") }, overlaps: { p: { nope: true } } } });
  // @ts-expect-error createMerger rejects callable conflict tables before runtime validation.
  createMerger({ conflicts: { keywords: () => 1, overlaps: {} } });
  // @ts-expect-error createMerger validates every known property of named conflict tables.
  createMerger({ conflicts: { keywords: invalidKeywords, overlaps: { p: "padding" } } });
  // @ts-expect-error Plugin conflict tables reject invalid fresh atoms.
  createMerger({ plugins: [{ conflicts: { keywords: { p: Symbol("invalid") }, overlaps: {} }, name: "invalid-fresh" }] });
  // @ts-expect-error Plugin conflict tables validate every known property of named tables.
  createMerger({ plugins: [{ conflicts: { keywords, overlaps: invalidOverlaps }, name: "invalid-named" }] });
  // @ts-expect-error Fresh merger options reject unknown fields.
  createMerger({ unknown: undefined });
  type ExtractedMergerOptions = NonNullable<Parameters<typeof createMerger>[0]>;
  // @ts-expect-error Extracted public options retain the strict conflict-atom contract.
  const invalidExtractedOptions: ExtractedMergerOptions = { conflicts: { keywords: { p: Symbol("invalid") }, overlaps: { p: { nope: true } } } };
  createMerger({
    conflicts: { keywords, overlaps },
    plugins: [{ conflicts: { keywords, overlaps }, group: (token) => (token.raw === "opaque" ? false : null), name: "named" }],
  });
  const styles: Parts = { icon: "", root: "" };
  const variants: Variants = {
    tone: {
      accent: { icon: "" },
      neutral: { root: "" },
    },
  };
  const compoundVariants: readonly CompoundEntry[] = [{ className: { root: "" }, tone: "neutral" }];
  const recipe = typeTestDefiner({ className: styles, compoundVariants, variants });
  const invalidVariants: InvalidVariants = { tone: { neutral: { missing: "", root: "" } } };
  const optionalInvalidVariants: OptionalInvalidVariants = { tone: { neutral: { missing: undefined, root: "" } } };
  const unionInvalidVariants: UnionInvalidVariants = { tone: { neutral: Math.random() > 0.5 ? { root: "" } : { missing: "", root: "" } } };
  const unionInvalidValueVariants: UnionInvalidValueVariants = { tone: { neutral: Math.random() > 0.5 ? { root: "" } : { icon: Symbol("invalid"), root: "" } } };
  const openInvalidVariants: OpenInvalidVariants = { tone: { neutral: { root: "" } } };
  const safeVariants: SafeVariants = { tone: { neutral: Math.random() > 0.5 ? { root: "" } : { icon: "" } } };
  const invalidCompoundVariants: readonly InvalidCompoundEntry[] = [{ className: { missing: "", root: "" }, tone: "neutral" }];
  const unionInvalidCompoundVariants: readonly UnionInvalidCompoundEntry[] = [{ className: Math.random() > 0.5 ? { root: "" } : { missing: "", root: "" }, tone: "neutral" }];
  const unionInvalidValueCompoundVariants: readonly UnionInvalidValueCompoundEntry[] = [{ className: Math.random() > 0.5 ? { root: "" } : { icon: Symbol("invalid"), root: "" }, tone: "neutral" }];
  const safeCompoundVariants: readonly SafeCompoundEntry[] = [{ className: Math.random() > 0.5 ? { root: "" } : { icon: "" }, tone: "neutral" }];
  const callableParts = Object.assign(() => undefined, { root: "" });
  const arrayParts = Object.assign([], { root: "" });
  const callableVariants = Object.assign(() => undefined, { tone: { neutral: { root: "" } } });
  const callableChoices = Object.assign(() => undefined, { neutral: { root: "" } });
  const variantsWithCallableChoices = { tone: callableChoices };
  const callableTarget = Object.assign(() => undefined, { root: "" });
  const variantsWithCallableTarget = { tone: { neutral: callableTarget } };
  const arrayTarget = Object.assign([], { root: "" });
  const variantsWithArrayTarget = { tone: { neutral: arrayTarget } };
  const compoundsWithCallableTarget = [{ className: callableTarget, tone: "neutral" as const }];
  const callableCompoundEntry = Object.assign(() => undefined, { className: { root: "" }, tone: "neutral" as const });
  const callableDefinition = Object.assign(() => undefined, { className: styles });
  const arrayDefinition = Object.assign([], { className: styles });
  const callableRecipeProps = Object.assign(() => undefined, { tone: "accent" as const });
  const arrayRecipeProps = Object.assign([], { tone: "accent" as const });
  const callablePartProps = Object.assign(() => undefined, { className: "p:2", tone: "neutral" as const });
  const arrayPartProps = Object.assign([], { className: "p:2", tone: "neutral" as const });

  // @ts-expect-error Named choice outputs reject unknown class targets.
  typeTestDefiner({ className: styles, variants: invalidVariants });

  // @ts-expect-error Optional unknown target keys cannot bypass named choice validation.
  typeTestDefiner({ className: styles, variants: optionalInvalidVariants });

  // @ts-expect-error An invalid branch cannot hide behind a safe union branch.
  typeTestDefiner({ className: styles, variants: unionInvalidVariants });

  // @ts-expect-error An invalid value cannot hide behind a safe union branch.
  typeTestDefiner({ className: styles, variants: unionInvalidValueVariants });

  // @ts-expect-error Open choice targets cannot promise that every runtime key is a slot.
  typeTestDefiner({ className: styles, variants: openInvalidVariants });

  // @ts-expect-error Named compound outputs reject unknown class targets.
  typeTestDefiner({ className: styles, compoundVariants: invalidCompoundVariants, variants });

  // @ts-expect-error An invalid compound branch cannot hide behind a safe union branch.
  typeTestDefiner({ className: styles, compoundVariants: unionInvalidCompoundVariants, variants });

  // @ts-expect-error An invalid compound value cannot hide behind a safe union branch.
  typeTestDefiner({ className: styles, compoundVariants: unionInvalidValueCompoundVariants, variants });

  // @ts-expect-error Callable objects cannot masquerade as a className record.
  typeTestDefiner({ className: callableParts });

  // @ts-expect-error Arrays cannot masquerade as a className record.
  typeTestDefiner({ className: arrayParts });

  // @ts-expect-error Callable objects cannot masquerade as a variants record.
  typeTestDefiner({ className: styles, variants: callableVariants });

  // @ts-expect-error Callable objects cannot masquerade as a choice table.
  typeTestDefiner({ className: styles, variants: variantsWithCallableChoices });

  // @ts-expect-error Callable objects cannot masquerade as a choice target.
  typeTestDefiner({ className: styles, variants: variantsWithCallableTarget });

  // @ts-expect-error Arrays cannot masquerade as a choice target.
  typeTestDefiner({ className: styles, variants: variantsWithArrayTarget });

  // @ts-expect-error Callable objects cannot masquerade as a compound target.
  typeTestDefiner({ className: styles, compoundVariants: compoundsWithCallableTarget, variants });

  // @ts-expect-error Callable objects cannot masquerade as a compound entry.
  typeTestDefiner({ className: styles, compoundVariants: [callableCompoundEntry], variants });

  // @ts-expect-error Callable objects cannot masquerade as a complete recipe definition.
  typeTestDefiner(callableDefinition);

  // @ts-expect-error Arrays cannot masquerade as a complete recipe definition.
  typeTestDefiner(arrayDefinition);

  // @ts-expect-error Callable objects cannot masquerade as recipe props.
  recipe(callableRecipeProps);

  // @ts-expect-error Arrays cannot masquerade as recipe props.
  recipe(arrayRecipeProps);

  // @ts-expect-error Callable objects cannot masquerade as style resolver props.
  recipe().root(callablePartProps);

  // @ts-expect-error Arrays cannot masquerade as style resolver props.
  recipe().root(arrayPartProps);

  typeTestDefiner({ className: styles, compoundVariants: safeCompoundVariants, variants: safeVariants });

  createMerger()(flags);
  createMerger({ conflicts })("p:1");
  void invalidArrayConflictMeta;
  void invalidCallableConflictMeta;
  void invalidExtractedOptions;
  void invalidConflictMeta;
  recipe({ tone: "accent" }).icon({ tone: "neutral" });

  type PartKeys = Assert<Equal<keyof ReturnType<typeof recipe>, "icon" | "root">>;
  type Tone = Assert<Equal<VariantProps<typeof recipe>["tone"], "accent" | "neutral" | null | undefined>>;
  void (0 as unknown as PartKeys);
  void (0 as unknown as Tone);
}

function assertClassNamesAndTargets() {
  const rootOnly = typeTestDefiner({
    className: {
      root: undefined,
    },
  });
  const rootOnlyResult = rootOnly();

  type RootOnlyVariantKeys = Assert<Equal<Extract<keyof VariantProps<typeof rootOnly>, string | number>, never>>;
  type RootOnlyResultKeys = Assert<Equal<keyof typeof rootOnlyResult, "root">>;
  type RootOnlyCarrierIsOpaque = Assert<Equal<(typeof rootOnly)[typeof Symbol.unscopables], never>>;
  void (0 as unknown as RootOnlyVariantKeys);
  void (0 as unknown as RootOnlyResultKeys);
  void (0 as unknown as RootOnlyCarrierIsOpaque);

  rootOnly();
  rootOnly({});
  rootOnlyResult.root();
  rootOnlyResult.root({ className: ["p:2", { "d:block": true }] });
  const rootOnlyComponentProps: VariantProps<typeof rootOnly> & ClassProp = {
    className: "p:2",
  };
  void rootOnlyComponentProps;

  // @ts-expect-error Object-mode VariantProps reject primitive values.
  const rootOnlyPrimitiveProps: VariantProps<typeof rootOnly> = 42;
  void rootOnlyPrimitiveProps;

  // @ts-expect-error Object-mode VariantProps reject unknown object fields.
  const rootOnlyUnknownProps: VariantProps<typeof rootOnly> = { tone: "neutral" };
  void rootOnlyUnknownProps;

  // @ts-expect-error Recipe props do not accept caller classes.
  rootOnly({ className: "p:2" });

  // @ts-expect-error This object-mode recipe has no variant selections.
  rootOnly({ tone: undefined });

  const multiElement = typeTestDefiner({
    className: {
      root: "d:flex",
      icon: "inline-size:4x",
      label: "",
      0: "order:0",
    },
    variants: {
      tone: {
        neutral: {
          root: "bg-color:gray-100",
          icon: "color:gray-700",
        },
        accent: {
          root: "bg-color:blue-500",
          label: "color:white",
          0: "order:1",
        },
      },
      compoundOnly: {
        on: {},
      },
    },
    compoundVariants: [
      {
        tone: ["neutral", "accent"],
        compoundOnly: "on",
        className: {
          icon: "opacity:80",
        },
      },
    ],
  });
  const multiElementResult = multiElement({ tone: "accent" });

  type MultiElementResultKeys = Assert<Equal<keyof typeof multiElementResult, "root" | "icon" | "label" | "0">>;
  type MultiElementVariantKeys = Assert<Equal<keyof VariantProps<typeof multiElement>, "tone" | "compoundOnly">>;
  type MultiElementTone = Assert<Equal<VariantProps<typeof multiElement>["tone"], "neutral" | "accent" | null | undefined>>;
  void (0 as unknown as MultiElementResultKeys);
  void (0 as unknown as MultiElementVariantKeys);
  void (0 as unknown as MultiElementTone);

  multiElementResult.root({ compoundOnly: "on" });
  multiElementResult.icon({ tone: "accent", compoundOnly: "on", className: "opacity:50" });
  multiElementResult.label({ tone: null });
  multiElementResult[0]({ tone: "neutral" });

  // @ts-expect-error Recipe result mappings are readonly.
  multiElementResult.root = () => "";

  // @ts-expect-error Style resolver props reject the reserved class alias.
  multiElementResult.root({ class: "p:2" });

  // @ts-expect-error Recipe props reject unknown variants.
  multiElement({ unknown: "value" });

  // @ts-expect-error Style resolver props reject unknown variants.
  multiElementResult.icon({ unknown: "value" });

  // @ts-expect-error Standalone definitions require className.
  typeTestDefiner({});

  // @ts-expect-error Multi-element definitions require at least one named class.
  typeTestDefiner({ className: {} });

  // @ts-expect-error Choice outputs must be class-target maps, not naked classes.
  typeTestDefiner({ className: { root: "" }, variants: { tone: { neutral: "bg-color:gray-100" } } });

  // @ts-expect-error Choice outputs reject unknown class targets.
  typeTestDefiner({ className: { root: "" }, variants: { tone: { neutral: { missing: "p:2" } } } });

  // @ts-expect-error Compound outputs reject unknown class targets.
  typeTestDefiner({ className: { root: "" }, compoundVariants: [{ className: { missing: "p:2" } }] });

  // @ts-expect-error Compound conditions reject unknown variants.
  typeTestDefiner({
    className: { root: "" },
    compoundVariants: [
      {
        unknown: "value",
        className: { root: "p:2" },
      },
    ],
  });

  typeTestDefiner({
    className: { root: "" },
    variants: { tone: { neutral: {} } },
    // @ts-expect-error Compound conditions require a non-empty array when written as OR.
    compoundVariants: [{ tone: [], className: { root: "p:2" } }],
  });

  typeTestDefiner({
    className: { root: "" },
    variants: { tone: { neutral: {} } },
    // @ts-expect-error An own undefined compound condition is invalid.
    compoundVariants: [{ tone: undefined, className: { root: "p:2" } }],
  });

  // @ts-expect-error Compound className requires at least one class target.
  typeTestDefiner({ className: { root: "" }, compoundVariants: [{ className: {} }] });

  const ignoredCompoundSymbol = Symbol("ignored-compound-field");
  typeTestDefiner({
    className: { root: "" },
    variants: {
      1: {
        0: {},
      },
    },
    compoundVariants: [
      {
        1: 0,
        [ignoredCompoundSymbol]: "ignored",
        className: { root: "p:2" },
      },
    ],
  });

  // @ts-expect-error Every variant requires at least one choice.
  typeTestDefiner({ className: { root: "" }, variants: { tone: {} } });
}

function assertCompoundClassKeys() {
  const sharedClassKeys = ["base", "icon"] as const;
  const local = typeTestDefiner({
    className: {
      base: "d:flex",
      icon: "inline-size:4x",
    },
    variants: {
      tone: {
        neutral: {},
        accent: {},
      },
    },
    compoundVariants: [
      {
        tone: "accent",
        classKeys: sharedClassKeys,
        className: "color:blue-700",
      },
    ],
  });

  local({ tone: "accent" }).base();
  local().icon();

  const parent = typeTestDefiner({
    className: {
      base: "d:flex",
      icon: "inline-size:4x",
    },
  });
  const inherited = typeTestDefiner({
    extend: parent,
    compoundVariants: [
      {
        classKeys: ["base", "icon"],
        className: "opacity:80",
      },
    ],
  });
  const extended = typeTestDefiner({
    extend: parent,
    className: {
      label: "font-weight:700",
    },
    compoundVariants: [
      {
        classKeys: ["base", "label"],
        className: "color:blue-700",
      },
    ],
  });

  inherited().base();
  inherited().icon();
  extended().base();
  extended().label();

  // @ts-expect-error Shared compound classKeys must name declared classes.
  typeTestDefiner({ className: { base: "", icon: "" }, compoundVariants: [{ classKeys: ["base", "missing"], className: "p:2" }] });

  // @ts-expect-error Shared compound classKeys require a non-empty tuple.
  typeTestDefiner({ className: { base: "" }, compoundVariants: [{ classKeys: [], className: "p:2" }] });

  // @ts-expect-error Shared compound classKeys must not repeat a class.
  typeTestDefiner({ className: { base: "", icon: "" }, compoundVariants: [{ classKeys: ["base", "base"], className: "p:2" }] });

  // @ts-expect-error Shared compound classKeys must be an array.
  typeTestDefiner({ className: { base: "" }, compoundVariants: [{ classKeys: "base", className: "p:2" }] });

  // @ts-expect-error Shared compound classKeys require one primitive string className.
  typeTestDefiner({ className: { base: "" }, compoundVariants: [{ classKeys: ["base"], className: ["p:2"] }] });

  // @ts-expect-error Shared compound classKeys cannot be combined with a style-target map.
  typeTestDefiner({ className: { base: "" }, compoundVariants: [{ classKeys: ["base"], className: { base: "p:2" } }] });

  // @ts-expect-error A multi-element compound without classKeys still requires a style-target map.
  typeTestDefiner({ className: { base: "" }, compoundVariants: [{ className: "p:2" }] });

  // @ts-expect-error Shared compound classKeys are only available to multi-element recipes.
  typeTestDefiner({ className: "d:flex", compoundVariants: [{ classKeys: ["base"], className: "p:2" }] });

  const optionalClassKeysCompound: { classKeys?: readonly ["base"]; className: string } = {
    className: "p:2",
  };
  // @ts-expect-error Optional classKeys cannot select a stable compound output form.
  typeTestDefiner({ className: { base: "", icon: "" }, compoundVariants: [optionalClassKeysCompound] });

  // @ts-expect-error Legacy compound parts is not a classKeys alias.
  typeTestDefiner({ className: { base: "", icon: "" }, compoundVariants: [{ parts: ["base", "icon"], className: "p:2" }] });

  const partsVariant = typeTestDefiner({
    className: { base: "", icon: "" },
    variants: {
      parts: {
        compact: {
          base: "p:1",
          icon: "p:1",
        },
      },
    },
    compoundVariants: [
      {
        parts: "compact",
        classKeys: ["base", "icon"],
        className: "p:2",
      },
    ],
  });
  partsVariant({ parts: "compact" }).base();

  const releasedVariants = typeTestDefiner({
    className: { base: "", icon: "" },
    variants: {
      styles: {
        active: {
          base: "p:1",
        },
      },
      styleKeys: {
        shared: {
          icon: "p:1",
        },
      },
    },
    compoundVariants: [
      {
        styles: "active",
        styleKeys: "shared",
        classKeys: ["base", "icon"],
        className: "p:2",
      },
    ],
  });
  releasedVariants({ styles: "active", styleKeys: "shared" }).base();

  // @ts-expect-error Legacy top-level styles is not a className alias.
  typeTestDefiner({ styles: "d:flex" });

  // @ts-expect-error Legacy styleKeys is not a broadcast selector.
  typeTestDefiner({ className: { base: "" }, compoundVariants: [{ styleKeys: ["base"], className: "p:2" }] });

  // @ts-expect-error classKeys is reserved as the shared compound target selector.
  typeTestDefiner({ className: { base: "", icon: "" }, variants: { classKeys: { compact: {} } } });
}

function assertRecipeAndPartProps() {
  const recipe = typeTestDefiner({
    className: {
      root: "d:flex",
      icon: "",
    },
    variants: {
      tone: {
        neutral: {
          root: "color:gray-700",
        },
        accent: {
          root: "color:blue-700",
        },
      },
      size: {
        small: {
          icon: "inline-size:3x",
        },
        large: {
          icon: "inline-size:5x",
        },
      },
      compoundOnly: {
        active: {},
      },
    },
    defaultVariants: {
      tone: undefined,
      size: null,
    },
    compoundVariants: [
      {
        tone: "accent",
        compoundOnly: "active",
        className: {
          icon: "opacity:80",
        },
      },
    ],
  });
  const result = recipe({
    tone: undefined,
    size: null,
  });

  const classProp: ClassProp = {
    className: ["p:2", { "d:flex": true }],
  };
  const recipeProps: VariantProps<typeof recipe> = {
    tone: "neutral",
    size: "large",
    compoundOnly: "active",
  };

  recipe(recipeProps);
  recipe.call(undefined, { tone: "neutral" });
  recipe.apply(undefined, [{ tone: "accent" }]);
  result.root({
    ...recipeProps,
    ...classProp,
  });
  result.icon({
    tone: "accent",
    size: "small",
    compoundOnly: "active",
    className: "opacity:50",
  });

  type RecipePropKeys = Assert<Equal<keyof VariantProps<typeof recipe>, "tone" | "size" | "compoundOnly">>;
  type RecipeTone = Assert<Equal<VariantProps<typeof recipe>["tone"], "neutral" | "accent" | null | undefined>>;
  type RecipeSize = Assert<Equal<VariantProps<typeof recipe>["size"], "small" | "large" | null | undefined>>;
  type RecipeParameters = Assert<Equal<Parameters<typeof recipe>, [props?: VariantProps<typeof recipe> | undefined]>>;
  type RecipeReturn = Assert<Equal<ReturnType<typeof recipe>, typeof result>>;
  type ClassPropKeys = Assert<Equal<keyof ClassProp, "className">>;
  void (0 as unknown as RecipePropKeys);
  void (0 as unknown as RecipeTone);
  void (0 as unknown as RecipeSize);
  void (0 as unknown as RecipeParameters);
  void (0 as unknown as RecipeReturn);
  void (0 as unknown as ClassPropKeys);

  // @ts-expect-error ClassProp does not contain the legacy class alias.
  const legacyClassProp: ClassProp = { class: "p:2" };
  void legacyClassProp;

  // @ts-expect-error VariantProps does not contain ClassProp.
  const recipePropsWithClass: VariantProps<typeof recipe> = { className: "p:2" };
  void recipePropsWithClass;

  // @ts-expect-error Recipe calls do not accept ClassProp.
  recipe({ tone: "neutral", className: "p:2" });

  // @ts-expect-error Style resolver calls reject undeclared choices.
  result.root({ tone: "missing" });
}

function assertBooleanSelections() {
  const trueOnly = typeTestDefiner({
    className: {
      root: "",
    },
    variants: {
      active: {
        true: {
          root: "opacity:100",
        },
      },
    },
    defaultVariants: {
      active: false,
    },
    compoundVariants: [
      {
        active: [true, false],
        className: {
          root: "transition:opacity",
        },
      },
    ],
  });
  const falseOnly = typeTestDefiner({
    className: {
      root: "",
    },
    variants: {
      disabled: {
        false: {
          root: "cursor:pointer",
        },
      },
    },
  });
  const bothSides = typeTestDefiner({
    className: {
      root: "",
    },
    variants: {
      selected: {
        true: {
          root: "font-weight:700",
        },
        false: {},
      },
    },
  });
  const nonBoolean = typeTestDefiner({
    className: {
      root: "",
    },
    variants: {
      tone: {
        neutral: {},
      },
    },
  });
  const widenedBoolean: boolean = Math.random() > 0.5;

  trueOnly({ active: true });
  trueOnly({ active: false });
  trueOnly({ active: widenedBoolean });
  trueOnly({ active: "true" });
  trueOnly().root({ active: widenedBoolean });

  falseOnly({ disabled: true });
  falseOnly({ disabled: false });
  falseOnly({ disabled: widenedBoolean });
  falseOnly({ disabled: "false" });

  bothSides({ selected: true });
  bothSides({ selected: false });
  bothSides({ selected: "true" });
  bothSides({ selected: "false" });

  type TrueOnlySelection = Assert<Equal<VariantProps<typeof trueOnly>["active"], "true" | boolean | null | undefined>>;
  type FalseOnlySelection = Assert<Equal<VariantProps<typeof falseOnly>["disabled"], "false" | boolean | null | undefined>>;
  type BothSidesSelection = Assert<Equal<VariantProps<typeof bothSides>["selected"], "true" | "false" | boolean | null | undefined>>;
  void (0 as unknown as TrueOnlySelection);
  void (0 as unknown as FalseOnlySelection);
  void (0 as unknown as BothSidesSelection);

  // @ts-expect-error A true-only variant rejects the undeclared false string.
  trueOnly({ active: "false" });

  // @ts-expect-error A false-only variant rejects the undeclared true string.
  falseOnly({ disabled: "true" });

  // @ts-expect-error A non-boolean-capable variant rejects booleans.
  nonBoolean({ tone: widenedBoolean });
}

function assertNumericAndEmptySelections() {
  const canonicalNumbers = typeTestDefiner({
    className: {
      root: "",
      0: "",
    },
    variants: {
      scale: {
        0: {},
        1: {},
        "-2.5": {},
      },
      1: {
        0: {},
      },
      empty: {
        "": {},
      },
    },
    defaultVariants: {
      scale: 0,
      1: "0",
      empty: "",
    },
  });
  const nonCanonicalNumbers = typeTestDefiner({
    className: {
      root: "",
    },
    variants: {
      leadingZero: {
        "01": {},
      },
      decimalSpelling: {
        "1.0": {},
      },
      negativeZero: {
        "-0": {},
      },
      exponent: {
        "1e3": {},
      },
    },
  });
  const widenedNumber: number = 1;
  const canonicalResult = canonicalNumbers();

  canonicalNumbers({ scale: 0 });
  canonicalNumbers({ scale: 1 });
  canonicalNumbers({ scale: -2.5 });
  canonicalNumbers({ scale: "0" });
  canonicalNumbers({ scale: "1" });
  canonicalNumbers({ scale: "-2.5" });
  canonicalNumbers({ 1: 0 });
  canonicalNumbers({ 1: "0" });
  canonicalNumbers({ empty: "" });
  canonicalNumbers({ empty: null });
  canonicalNumbers({ empty: undefined });
  canonicalNumbers()[0]({ scale: 1, empty: "" });

  nonCanonicalNumbers({ leadingZero: "01" });
  nonCanonicalNumbers({ decimalSpelling: "1.0" });
  nonCanonicalNumbers({ negativeZero: "-0" });
  nonCanonicalNumbers({ exponent: "1e3" });

  type CanonicalPartKeys = Assert<Equal<keyof typeof canonicalResult, "root" | "0">>;
  type CanonicalVariantKeys = Assert<Equal<keyof VariantProps<typeof canonicalNumbers>, "scale" | "1" | "empty">>;
  type CanonicalScale = Assert<Equal<VariantProps<typeof canonicalNumbers>["scale"], "0" | "1" | "-2.5" | 0 | 1 | -2.5 | null | undefined>>;
  type EmptySelection = Assert<Equal<VariantProps<typeof canonicalNumbers>["empty"], "" | null | undefined>>;
  void (0 as unknown as CanonicalPartKeys);
  void (0 as unknown as CanonicalVariantKeys);
  void (0 as unknown as CanonicalScale);
  void (0 as unknown as EmptySelection);

  // @ts-expect-error Widened number is not a declared numeric literal choice.
  canonicalNumbers({ scale: widenedNumber });

  // @ts-expect-error A non-canonical leading-zero key does not add numeric 1.
  nonCanonicalNumbers({ leadingZero: 1 });

  // @ts-expect-error A non-canonical decimal spelling does not add numeric 1.
  nonCanonicalNumbers({ decimalSpelling: 1 });

  // @ts-expect-error A negative-zero key does not add numeric 0.
  nonCanonicalNumbers({ negativeZero: 0 });

  // @ts-expect-error An exponent spelling does not add numeric 1000.
  nonCanonicalNumbers({ exponent: 1000 });

  // @ts-expect-error Unknown numeric choices are rejected.
  canonicalNumbers({ scale: 2 });
}

function assertExtensionInference() {
  const parent = typeTestDefiner({
    className: {
      root: "d:flex",
      icon: "inline-size:4x",
    },
    variants: {
      tone: {
        neutral: {
          root: "color:gray-700",
        },
      },
      active: {
        true: {
          icon: "opacity:100",
        },
      },
    },
  });
  const child = typeTestDefiner({
    extend: parent,
    className: {
      root: "",
      label: "",
    },
    variants: {
      tone: {
        accent: {
          icon: "color:blue-700",
          label: "color:blue-700",
        },
      },
      active: {
        false: {
          root: "opacity:50",
        },
      },
      size: {
        large: {
          root: "p:4",
        },
      },
    },
    defaultVariants: {
      tone: "accent",
      active: false,
      size: "large",
    },
    compoundVariants: [
      {
        tone: ["neutral", "accent"],
        active: true,
        size: "large",
        className: {
          icon: "opacity:80",
          label: "font-weight:700",
        },
      },
    ],
  });
  const nested = typeTestDefiner({
    extend: child,
    className: {
      root: "",
      badge: "",
    },
    variants: {
      emphasis: {
        high: {
          badge: "font-weight:700",
        },
      },
    },
  });

  const parentResult = parent({ tone: "neutral", active: false });
  const childResult = child({ tone: "accent", active: "false", size: "large" });
  const nestedResult = nested({ tone: "neutral", active: "true", size: "large", emphasis: "high" });

  type ParentPartKeys = Assert<Equal<keyof typeof parentResult, "root" | "icon">>;
  type ChildPartKeys = Assert<Equal<keyof typeof childResult, "root" | "icon" | "label">>;
  type NestedPartKeys = Assert<Equal<keyof typeof nestedResult, "root" | "icon" | "label" | "badge">>;
  type ParentVariantKeys = Assert<Equal<keyof VariantProps<typeof parent>, "tone" | "active">>;
  type ChildVariantKeys = Assert<Equal<keyof VariantProps<typeof child>, "tone" | "active" | "size">>;
  type NestedVariantKeys = Assert<Equal<keyof VariantProps<typeof nested>, "tone" | "active" | "size" | "emphasis">>;
  type ParentTone = Assert<Equal<VariantProps<typeof parent>["tone"], "neutral" | null | undefined>>;
  type ChildTone = Assert<Equal<VariantProps<typeof child>["tone"], "neutral" | "accent" | null | undefined>>;
  type ParentActive = Assert<Equal<VariantProps<typeof parent>["active"], "true" | boolean | null | undefined>>;
  type ChildActive = Assert<Equal<VariantProps<typeof child>["active"], "true" | "false" | boolean | null | undefined>>;
  void (0 as unknown as ParentPartKeys);
  void (0 as unknown as ChildPartKeys);
  void (0 as unknown as NestedPartKeys);
  void (0 as unknown as ParentVariantKeys);
  void (0 as unknown as ChildVariantKeys);
  void (0 as unknown as NestedVariantKeys);
  void (0 as unknown as ParentTone);
  void (0 as unknown as ChildTone);
  void (0 as unknown as ParentActive);
  void (0 as unknown as ChildActive);

  childResult.icon({ tone: "neutral", active: false, size: "large", className: "opacity:50" });
  childResult.label({ tone: "accent", active: true, size: null });
  nestedResult.root({ emphasis: "high" });
  nestedResult.badge({ tone: "accent", size: "large" });

  // @ts-expect-error Extending does not add child choices to the parent recipe.
  parent({ tone: "accent" });

  // @ts-expect-error Extending does not add child classes to the parent result.
  parentResult.label();

  typeTestDefiner({
    // @ts-expect-error Arbitrary functions are not valid parents.
    extend: (_props?: { tone?: "neutral" }) => "not-a-recipe",
    className: {
      root: "",
    },
  });
}

function assertExtensionInferenceWithoutClassName() {
  const singleParent = typeTestDefiner({
    className: "d:inline-flex",
    variants: {
      tone: {
        neutral: "color:gray-700",
      },
    },
  });
  const singleChild = typeTestDefiner({
    extend: singleParent,
    variants: {
      tone: {
        accent: "color:blue-700",
      },
      size: {
        compact: "p:1",
      },
    },
    defaultVariants: {
      tone: "neutral",
      size: "compact",
    },
    compoundVariants: [
      {
        tone: "accent",
        size: "compact",
        className: "font-weight:700",
      },
    ],
  });
  const inheritedSingle = typeTestDefiner({
    extend: singleParent,
  });
  const explicitUndefinedClassName = {
    extend: singleParent,
    className: undefined,
  };

  // @ts-expect-error Inherited className may be omitted, but not explicitly set to undefined.
  typeTestDefiner(explicitUndefinedClassName);
  const singleResult = singleChild({
    tone: "neutral",
    size: "compact",
    className: "p:2",
  });
  const inheritedSingleResult = inheritedSingle({
    tone: "neutral",
    className: "p:3",
  });

  type SingleResult = Assert<Equal<typeof singleResult, string>>;
  type InheritedSingleResult = Assert<Equal<typeof inheritedSingleResult, string>>;
  type SingleVariantKeys = Assert<Equal<keyof VariantProps<typeof singleChild>, "tone" | "size">>;
  type SingleTone = Assert<Equal<VariantProps<typeof singleChild>["tone"], "neutral" | "accent" | null | undefined>>;
  type InheritedSingleTone = Assert<Equal<VariantProps<typeof inheritedSingle>["tone"], "neutral" | null | undefined>>;
  void (0 as unknown as SingleResult);
  void (0 as unknown as InheritedSingleResult);
  void (0 as unknown as SingleVariantKeys);
  void (0 as unknown as SingleTone);
  void (0 as unknown as InheritedSingleTone);

  const multiElementParent = typeTestDefiner({
    className: {
      control: "d:flex",
      icon: "inline-size:4x",
    },
    variants: {
      tone: {
        neutral: {
          control: "color:gray-700",
        },
      },
    },
  });
  const multiElementChild = typeTestDefiner({
    extend: multiElementParent,
    variants: {
      tone: {
        accent: {
          icon: "color:blue-700",
        },
      },
      size: {
        compact: {
          control: "p:1",
        },
      },
    },
    defaultVariants: {
      tone: "neutral",
      size: "compact",
    },
    compoundVariants: [
      {
        tone: "accent",
        size: "compact",
        className: {
          control: "font-weight:700",
          icon: "opacity:80",
        },
      },
    ],
  });
  const inheritedMultiElement = typeTestDefiner({
    extend: multiElementParent,
  });
  const variantsOnlyChild = typeTestDefiner({
    extend: multiElementParent,
    variants: {
      density: {
        comfortable: {
          control: "p:3",
        },
      },
    },
  });
  const compoundsOnlyChild = typeTestDefiner({
    extend: multiElementParent,
    compoundVariants: [
      {
        tone: "neutral",
        className: {
          icon: "opacity:80",
        },
      },
    ],
  });
  const defaultsOnlyChild = typeTestDefiner({
    extend: multiElementParent,
    defaultVariants: {
      tone: "neutral",
    },
  });
  const multiElementResult = multiElementChild({
    tone: "neutral",
    size: "compact",
  });
  const inheritedMultiElementResult = inheritedMultiElement({
    tone: "neutral",
  });

  multiElementResult.control({ tone: "accent", size: "compact" });
  multiElementResult.icon({ tone: "neutral", className: "opacity:50" });
  variantsOnlyChild({ tone: "neutral", density: "comfortable" }).control();
  compoundsOnlyChild({ tone: "neutral" }).icon();
  defaultsOnlyChild().control();

  type MultiElementResultKeys = Assert<Equal<keyof typeof multiElementResult, "control" | "icon">>;
  type InheritedMultiElementResultKeys = Assert<Equal<keyof typeof inheritedMultiElementResult, "control" | "icon">>;
  type MultiElementVariantKeys = Assert<Equal<keyof VariantProps<typeof multiElementChild>, "tone" | "size">>;
  type MultiElementTone = Assert<Equal<VariantProps<typeof multiElementChild>["tone"], "neutral" | "accent" | null | undefined>>;
  type InheritedMultiElementTone = Assert<Equal<VariantProps<typeof inheritedMultiElement>["tone"], "neutral" | null | undefined>>;
  void (0 as unknown as MultiElementResultKeys);
  void (0 as unknown as InheritedMultiElementResultKeys);
  void (0 as unknown as MultiElementVariantKeys);
  void (0 as unknown as MultiElementTone);
  void (0 as unknown as InheritedMultiElementTone);

  const standaloneWithoutClassName = {
    variants: {
      tone: {
        neutral: "color:gray-700",
      },
    },
  };

  // @ts-expect-error Standalone definitions still require className.
  typeTestDefiner(standaloneWithoutClassName);

  const otherMultiElementParent = typeTestDefiner({
    className: {
      label: "",
    },
  });
  const unionParent = Math.random() > 0.5 ? multiElementParent : otherMultiElementParent;

  // @ts-expect-error A union-valued parent must be narrowed before inheriting className.
  typeTestDefiner({ extend: unionParent });

  // @ts-expect-error Arbitrary functions remain invalid parents when className is omitted.
  typeTestDefiner({ extend: (_props?: { tone?: "neutral" }) => "not-a-recipe" });
}

function assertStableDefinitionSchemas() {
  const optionalSlots: {
    root: string;
    icon?: string;
  } = {
    root: "",
  };
  const openSlots: Record<string, string> & { root: string } = {
    root: "",
  };
  const numericOpenParts: Record<number, string> & { root: string } = {
    root: "",
  };
  const templateOpenSlots: { root: string } & { [Name: `slot-${string}`]: string } = {
    root: "",
  };
  const unionSlots = (
    Math.random() > 0.5
      ? {
          root: "",
          icon: "",
        }
      : {
          root: "",
          label: "",
        }
  ) as { root: string; icon: string } | { root: string; label: string };
  const optionalVariants: {
    tone?: {
      neutral: {
        root: string;
      };
    };
  } = {
    tone: {
      neutral: {
        root: "",
      },
    },
  };
  const openVariants: Record<string, { neutral: { root: string } }> = {
    tone: {
      neutral: {
        root: "",
      },
    },
  };
  const numericOpenVariants: Record<number, { neutral: { root: string } }> = {};
  const templateOpenVariants: { [Name: `variant-${string}`]: { neutral: { root: string } } } = {};
  const unionVariants = (
    Math.random() > 0.5
      ? {
          tone: {
            neutral: {
              root: "",
            },
          },
        }
      : {
          size: {
            small: {
              root: "",
            },
          },
        }
  ) as { tone: { neutral: { root: string } } } | { size: { small: { root: string } } };
  const optionalChoices: {
    neutral?: {
      root: string;
    };
  } = {
    neutral: {
      root: "",
    },
  };
  const openChoices: Record<string, { root: string }> = {
    neutral: {
      root: "",
    },
  };
  const numericOpenChoices: Record<number, { root: string }> = {};
  const templateOpenChoices: { [Name: `choice-${string}`]: { root: string } } = {
    "choice-neutral": {
      root: "",
    },
  };
  const unionChoices = (
    Math.random() > 0.5
      ? {
          neutral: {
            root: "",
          },
        }
      : {
          accent: {
            root: "",
          },
        }
  ) as { neutral: { root: string } } | { accent: { root: string } };
  const firstParent = typeTestDefiner({
    className: {
      root: "",
      icon: "",
    },
  });
  const secondParent = typeTestDefiner({
    className: {
      root: "",
      label: "",
    },
  });
  const unionParent = Math.random() > 0.5 ? firstParent : secondParent;
  const optionalParent = Math.random() > 0.5 ? firstParent : undefined;

  // @ts-expect-error Optional class keys can promise resolvers absent from the runtime snapshot.
  typeTestDefiner({ className: optionalSlots });

  // @ts-expect-error Open string slot indexes can promise resolvers absent from the runtime snapshot.
  typeTestDefiner({ className: openSlots });

  // @ts-expect-error Open numeric slot indexes can promise resolvers absent from the runtime snapshot.
  typeTestDefiner({ className: numericOpenParts });

  // @ts-expect-error Template slot indexes can promise resolvers absent from the runtime snapshot.
  typeTestDefiner({ className: templateOpenSlots });

  // @ts-expect-error Union-valued slot schemas do not have one stable runtime key set.
  typeTestDefiner({ className: unionSlots });

  // @ts-expect-error Optional variant keys can promise selectors absent from the runtime snapshot.
  typeTestDefiner({ className: { root: "" }, variants: optionalVariants });

  // @ts-expect-error Open variant indexes can promise selectors absent from the runtime snapshot.
  typeTestDefiner({ className: { root: "" }, variants: openVariants });

  // @ts-expect-error Open numeric variant indexes can promise selectors absent from the runtime snapshot.
  typeTestDefiner({ className: { root: "" }, variants: numericOpenVariants });

  // @ts-expect-error Template variant indexes can promise selectors absent from the runtime snapshot.
  typeTestDefiner({ className: { root: "" }, variants: templateOpenVariants });

  // @ts-expect-error Union-valued variant schemas do not have one stable runtime key set.
  typeTestDefiner({ className: { root: "" }, variants: unionVariants });

  // @ts-expect-error Optional choice keys can promise selections absent from the runtime snapshot.
  typeTestDefiner({ className: { root: "" }, variants: { tone: optionalChoices } });

  // @ts-expect-error Open choice indexes can promise selections absent from the runtime snapshot.
  typeTestDefiner({ className: { root: "" }, variants: { tone: openChoices } });

  // @ts-expect-error Open numeric choice indexes can promise selections absent from the runtime snapshot.
  typeTestDefiner({ className: { root: "" }, variants: { tone: numericOpenChoices } });

  // @ts-expect-error Template choice indexes can promise selections absent from the runtime snapshot.
  typeTestDefiner({ className: { root: "" }, variants: { tone: templateOpenChoices } });

  // @ts-expect-error Union-valued choice schemas do not have one stable runtime key set.
  typeTestDefiner({ className: { root: "" }, variants: { tone: unionChoices } });

  // @ts-expect-error A union-valued parent cannot safely promise either parent API.
  typeTestDefiner({ extend: unionParent, className: { root: "" } });

  // @ts-expect-error A conditional parent must be narrowed before extension.
  typeTestDefiner({ extend: optionalParent, className: { root: "" } });

  // @ts-expect-error Ordinary object-literal __proto__ syntax does not create an own class key.
  typeTestDefiner({ className: { root: "", __proto__: "not-an-own-slot" } });

  // @ts-expect-error Ordinary object-literal __proto__ syntax does not create an own variant key.
  typeTestDefiner({ className: { root: "" }, variants: { __proto__: { enabled: {} } } });

  // @ts-expect-error Ordinary object-literal __proto__ syntax does not create an own choice key.
  typeTestDefiner({ className: { root: "" }, variants: { state: { __proto__: { root: "" } } } });
}

function assertReservedAndUnknownFields() {
  // @ts-expect-error Part names must contain a non-whitespace character.
  typeTestDefiner({ className: { root: "", " \t": "" } });

  // @ts-expect-error Variant names must contain a non-whitespace character.
  typeTestDefiner({ className: { root: "" }, variants: { "\n": { compact: {} } } });

  // @ts-expect-error class is a reserved slot name.
  typeTestDefiner({ className: { root: "", class: "" } });

  // @ts-expect-error className is a reserved slot name.
  typeTestDefiner({ className: { root: "", className: "" } });

  // @ts-expect-error then is a reserved slot name.
  typeTestDefiner({ className: { root: "", then: "" } });

  // @ts-expect-error toJSON is a reserved slot name.
  typeTestDefiner({ className: { root: "", toJSON: "" } });

  // @ts-expect-error toString is a reserved slot name.
  typeTestDefiner({ className: { root: "", toString: "" } });

  // @ts-expect-error valueOf is a reserved slot name.
  typeTestDefiner({ className: { root: "", valueOf: "" } });

  // @ts-expect-error class is a reserved variant name.
  typeTestDefiner({ className: { root: "" }, variants: { class: { compact: {} } } });

  // @ts-expect-error className is a reserved variant name.
  typeTestDefiner({ className: { root: "" }, variants: { className: { compact: {} } } });

  // @ts-expect-error Fresh definitions reject unknown fields.
  typeTestDefiner({ className: { root: "" }, unknown: undefined });

  // @ts-expect-error anatomy is superseded and is not accepted.
  typeTestDefiner({ className: { root: "" }, anatomy: undefined });

  // @ts-expect-error slots is superseded and is not accepted.
  typeTestDefiner({ className: { root: "" }, slots: undefined });

  // @ts-expect-error compoundSlots is superseded and is not accepted.
  typeTestDefiner({ className: { root: "" }, compoundSlots: undefined });

  // @ts-expect-error base is not a recipe definition field.
  typeTestDefiner({ className: { root: "" }, base: undefined });

  // @ts-expect-error defaults is not a recipe definition field.
  typeTestDefiner({ className: { root: "" }, defaults: undefined });
}

function assertOpaqueVariantProps() {
  const plainStringFunction = (_props?: { tone?: "neutral" }) => "classes";
  const lookalikeResultFunction = (_props?: { tone?: "neutral" }) => ({
    root: (_slotProps?: { tone?: "neutral"; className?: string }) => "classes",
  });
  type ForgedRecipeState = readonly ["@teacss/classes/recipe-state/v1", "root", { readonly tone: "neutral" }];
  const forgedCarrierFunction = (_marker: "@teacss/classes/recipe-state/v1", _impossible: never): ForgedRecipeState => ["@teacss/classes/recipe-state/v1", "root", { tone: "neutral" }];

  type PlainFunctionProps = Assert<Equal<VariantProps<typeof plainStringFunction>, never>>;
  type LookalikeFunctionProps = Assert<Equal<VariantProps<typeof lookalikeResultFunction>, never>>;
  type ForgedCarrierProps = Assert<Equal<VariantProps<typeof forgedCarrierFunction>, never>>;
  type NonFunctionProps = Assert<Equal<VariantProps<{ readonly tone: "neutral" }>, never>>;
  void (0 as unknown as PlainFunctionProps);
  void (0 as unknown as LookalikeFunctionProps);
  void (0 as unknown as ForgedCarrierProps);
  void (0 as unknown as NonFunctionProps);

  typeTestDefiner({
    // @ts-expect-error A function that copies the legacy carrier signature is not an extendable recipe.
    extend: forgedCarrierFunction,
    className: {
      root: "",
    },
  });
}

function assertSymbolKeysAreExcluded() {
  const slotSymbol = Symbol("slot");
  const variantSymbol = Symbol("variant");
  const choiceSymbol = Symbol("choice");
  const targetSymbol = Symbol("target");
  const defaultSymbol = Symbol("default");
  const recipe = typeTestDefiner({
    className: {
      root: "",
      [slotSymbol]: "",
    },
    variants: {
      tone: {
        primary: {
          root: "",
          [targetSymbol]: "",
        },
        [choiceSymbol]: {
          root: "",
        },
      },
      [variantSymbol]: {
        ignored: {
          root: "",
        },
      },
    },
    defaultVariants: {
      tone: "primary",
      [defaultSymbol]: "ignored",
    },
  });
  const result = recipe();

  type SymbolPartKeys = Assert<Equal<keyof typeof result, "root">>;
  type SymbolVariantKeys = Assert<Equal<keyof VariantProps<typeof recipe>, "tone">>;
  type SymbolChoiceKeys = Assert<Equal<VariantProps<typeof recipe>["tone"], "primary" | null | undefined>>;
  void (0 as unknown as SymbolPartKeys);
  void (0 as unknown as SymbolVariantKeys);
  void (0 as unknown as SymbolChoiceKeys);
}

void assertCreateDefinerOptions;
void assertNamedInterfaceInputs;
void assertClassNamesAndTargets;
void assertCompoundClassKeys;
void assertRecipeAndPartProps;
void assertBooleanSelections;
void assertNumericAndEmptySelections;
void assertExtensionInference;
void assertExtensionInferenceWithoutClassName;
void assertStableDefinitionSchemas;
void assertReservedAndUnknownFields;
void assertOpaqueVariantProps;
void assertClassNameModes;
void assertSymbolKeysAreExcluded;
