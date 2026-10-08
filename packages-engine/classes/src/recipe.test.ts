import { describe, expect, it } from "bun:test";
import * as classes from "./index";
import { cn, mergePrepared, prepareFragment } from "./merge";
import { createRecipeRuntime, recipe as testReciper } from "./recipe";

function captureError(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  return undefined;
}

describe("animation composition recipe overrides", () => {
  it("preserves composition across animation variants and caller overrides", () => {
    const animated = testReciper({
      defaults: "animation-composition:add",
      variants: { motion: { spin: "animation:spin", bounce: "animation:bounce" } },
    });

    expect(animated({ motion: "spin" })).toBe("animation-composition:add animation:spin");
    expect(animated({ motion: "spin", className: "animation:bounce" })).toBe("animation-composition:add animation:bounce");
    expect(animated({ motion: "spin", className: "animation-composition:accumulate" })).toBe("animation:spin animation-composition:accumulate");
  });

  it("keeps independent animation properties in prepared slots and extension", () => {
    const parent = testReciper({ defaults: { root: "animation-composition:add!@hover" } });
    const child = testReciper({ extend: parent, defaults: { root: "animation:spin!@hover" } });

    expect(child().root()).toBe("animation-composition:add!@hover animation:spin!@hover");
    expect(child().root({ className: "animation-composition:accumulate!@hover" })).toBe("animation:spin!@hover animation-composition:accumulate!@hover");
  });
});

describe("paired sizing recipe overrides", () => {
  for (const [combined, first, second] of [
    ["dimensions", "w", "h"],
    ["min-dimensions", "min-w", "min-h"],
    ["max-dimensions", "max-w", "max-h"],
    ["size", "inline-size", "block-size"],
    ["min-size", "min-inline-size", "min-block-size"],
    ["max-size", "max-inline-size", "max-block-size"],
  ]) {
    it(`combines ${combined} coverage across extension, variants, compounds, and caller`, () => {
      const parent = testReciper({ defaults: `${combined}:4x`, variants: { wide: { true: `${first}:8` } } });
      const child = testReciper({ extend: parent, compoundVariants: [{ wide: true, className: `${second}:10` }] });
      expect(parent({ wide: true })).toBe(`${combined}:4x ${first}:8`);
      expect(child({ wide: true })).toBe(`${first}:8 ${second}:10`);
      expect(child({ wide: true, className: `${combined}:6x` })).toBe(`${combined}:6x`);

      const slots = testReciper({ defaults: { root: `${first}:8! ${combined}:4x` }, variants: { tall: { true: { root: `${second}:10` } } } });
      expect(slots({ tall: true }).root()).toBe(`${first}:8! ${second}:10`);
      expect(slots({ tall: true }).root({ className: `${combined}:6x!` })).toBe(`${combined}:6x!`);

      const arbitrary = testReciper({ defaults: `${combined}:[calc(100%_-_2rem)]`, variants: { wide: { true: `${first}:$width` } } });
      expect(arbitrary({ wide: true, className: `${second}:$height` })).toBe(`${first}:$width ${second}:$height`);
    });
  }
});

describe("recipe introspection", () => {
  it("exposes a frozen, non-enumerable config snapshot", () => {
    const button = testReciper({
      defaults: "d:inline-flex",
      variants: {
        tone: { neutral: "bg-color:gray-100", accent: "bg-color:blue-500" },
        disabled: { true: "opacity:50", false: "" },
      },
      defaultVariants: { tone: "neutral", disabled: false },
      compoundVariants: [{ tone: "accent", disabled: "true", className: "text-color:white" }],
    });

    expect(button.config.anatomy).toEqual([]);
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
  });

  it("reports slot names for multi-element recipes", () => {
    const field = testReciper({
      defaults: { root: "d:grid", label: "font-weight:600" },
      variants: { size: { sm: { root: "gap:1" }, lg: { root: "gap:3" } } },
    });

    expect(field.config.anatomy).toEqual(["root", "label"]);
    expect(field.config.variants).toEqual({ size: ["sm", "lg"] });
    expect(field.config.defaultVariants).toEqual({});
    expect(field.config.compoundVariantCount).toEqual(0);
  });

  it("reflects the merged variant space after extension, and every combination resolves", () => {
    const parent = testReciper({
      defaults: "p:2",
      variants: { tone: { neutral: "bg-color:gray-100", accent: "bg-color:blue-500" } },
      defaultVariants: { tone: "neutral" },
    });
    const child = testReciper({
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
  it("uses a string defaults field for single-element recipes", () => {
    const button = testReciper({
      defaults: "d:inline-flex p:2",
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

    expect(button({ tone: "accent", className: "p:4" })).toEqual("d:inline-flex bg-color:blue-500 text-color:white p:4");
  });

  it("uses an object defaults field for multi-element recipes", () => {
    const card = testReciper({
      defaults: {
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
    const recipe = testReciper({
      defaults: {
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

  it("allows defaults as a slot and variant name without confusing definition defaults", () => {
    const single = testReciper({
      defaults: "p:1",
      variants: { defaults: { active: "p:2" } },
      defaultVariants: { defaults: "active" },
      compoundVariants: [{ defaults: "active", className: "d:flex" }],
    });
    const multi = testReciper({
      defaults: { defaults: "p:1", label: "d:block" },
      variants: { defaults: { active: { defaults: "p:2" } } },
      defaultVariants: { defaults: "active" },
      compoundVariants: [{ defaults: "active", className: { defaults: "d:flex" } }],
    });

    expect(single()).toEqual("p:2 d:flex");
    expect(single({ defaults: null, className: "p:3" })).toEqual("p:3");
    expect(multi().defaults()).toEqual("p:2 d:flex");
    expect(multi().defaults({ defaults: null, className: "p:3" })).toEqual("p:3");
    expect(multi().label()).toEqual("d:block");
  });

  it("extends recipes only through the same defaults mode", () => {
    const singleParent = testReciper({
      defaults: "p:2",
      variants: {
        tone: {
          neutral: "bg-color:gray-100",
        },
      },
    });
    const singleChild = testReciper({
      extend: singleParent,
      defaults: "rd:2x",
      variants: {
        tone: {
          accent: "bg-color:blue-500",
        },
      },
    });
    const multiParent = testReciper({
      defaults: {
        container: "d:grid",
      },
    });
    const multiChild = testReciper({
      extend: multiParent,
      defaults: {
        label: "font-weight:700",
      },
    });

    const singleToMulti = captureError(() => testReciper({ extend: singleParent, defaults: { container: "" } } as never));
    const multiToSingle = captureError(() => testReciper({ extend: multiParent, defaults: "" } as never));

    expect(singleChild({ tone: "accent" })).toEqual("p:2 rd:2x bg-color:blue-500");
    expect(Object.keys(multiChild())).toEqual(["container", "label"]);
    expect(multiChild().container()).toEqual("d:grid");
    expect(multiChild().label()).toEqual("font-weight:700");
    expect(singleToMulti instanceof Error ? singleToMulti.message : undefined).toEqual("[TeaCSS recipe] definition.defaults: must be a string when extending a single-element recipe");
    expect(multiToSingle instanceof Error ? multiToSingle.message : undefined).toEqual("[TeaCSS recipe] definition.defaults: must be a record when extending a multi-element recipe");
  });

  it("inherits single-element classes when an extended recipe omits defaults", () => {
    const parent = testReciper({
      defaults: "parent-base",
      variants: {
        tone: {
          neutral: "parent-neutral",
          accent: "parent-accent",
        },
      },
    });
    const child = testReciper({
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

  it("inherits every named class when a multi-element child omits defaults", () => {
    const parent = testReciper({
      defaults: {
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
    const child = testReciper({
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

  it("preserves the inherited defaults mode through consecutive omissions", () => {
    const parent = testReciper({
      defaults: "parent-base",
      variants: {
        tone: {
          accent: "parent-accent",
        },
      },
    });
    const child = testReciper({
      extend: parent,
      variants: {
        tone: {
          accent: "child-accent",
        },
      },
    });
    const grandchild = testReciper({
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

  it("validates extend before deciding whether omitted defaults are allowed", () => {
    const parent = testReciper({
      defaults: "parent-base",
    });
    const foreignParent = Object.assign(() => "foreign-base", { config: parent.config });
    const extendFailure = new Error("extend getter failed");
    const getterDefinition = Object.create(null, {
      extend: {
        enumerable: true,
        get() {
          throw extendFailure;
        },
      },
    });

    const missing = captureError(() => testReciper({} as never));
    const undefinedExtend = captureError(() => testReciper({ extend: undefined } as never));
    const undefinedDefaults = captureError(() => testReciper({ extend: parent, defaults: undefined } as never));
    const invalidExtend = captureError(() => testReciper({ extend: null } as never));
    const foreignExtend = captureError(() => testReciper({ extend: foreignParent } as never));
    const throwingExtend = captureError(() => testReciper(getterDefinition as never));

    expect(missing instanceof Error ? missing.message : undefined).toEqual("[TeaCSS recipe] definition.defaults: required own enumerable field");
    expect(undefinedExtend instanceof Error ? undefinedExtend.message : undefined).toEqual("[TeaCSS recipe] definition.defaults: required own enumerable field");
    expect(undefinedDefaults instanceof Error ? undefinedDefaults.message : undefined).toEqual("[TeaCSS recipe] definition.defaults: expected a plain record");
    expect(invalidExtend instanceof Error ? invalidExtend.message : undefined).toEqual("[TeaCSS recipe] definition.extend: expected a recipe from this exact reciper");
    expect(foreignExtend instanceof Error ? foreignExtend.message : undefined).toEqual("[TeaCSS recipe] definition.extend: expected a recipe from this exact reciper");
    expect(throwingExtend).toEqual(extendFailure);
  });

  it("requires primitive strings for single-element definition outputs", () => {
    const arrayChoice = captureError(() =>
      testReciper({
        defaults: "",
        variants: {
          tone: {
            neutral: ["p:2"],
          },
        },
      } as never),
    );
    const mappedCompound = captureError(() =>
      testReciper({
        defaults: "",
        compoundVariants: [
          {
            className: { root: "p:2" },
          },
        ],
      } as never),
    );
    const reservedClass = testReciper({ defaults: "p:2" });
    const classError = captureError(() => reservedClass({ class: "p:4" } as never));

    expect(arrayChoice instanceof Error ? arrayChoice.message : undefined).toEqual("[TeaCSS recipe] definition.variants.tone.neutral: expected a primitive string");
    expect(mappedCompound instanceof Error ? mappedCompound.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].className: expected a primitive string");
    expect(classError instanceof Error ? classError.message : undefined).toEqual("[TeaCSS recipe] recipe props.class: reserved field");
  });

  it("merges single-element fragments together in documented order", () => {
    const defineOrderedRecipe = testReciper;
    const badge = defineOrderedRecipe({
      defaults: "base",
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

    expect(badge({ tone: "accent", className: callerClassName })).toEqual("base variant compound caller active");
  });

  it("keeps object mode for one or many named classes", () => {
    const badge = testReciper({
      defaults: {
        label: "p:2",
      },
    });
    const card = testReciper({
      defaults: {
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

  it("uses the fixed merger for each style and normalizes caller arrays", () => {
    const button = testReciper({ defaults: { root: ["p:2", { "d:flex": true }], icon: "" } });
    const result = button();
    expect(result.root({ className: ["p:4", { caller: true }] })).toEqual("d:flex p:4 caller");
    expect(result.icon()).toEqual("");
  });

  it("exposes a fixed recipe and removes the injection factory", () => {
    expect("defineRecipe" in classes).toEqual(false);
    expect("defineVariants" in classes).toEqual(false);
    expect(classes.recipe).toBe(testReciper);
    expect("createReciper" in classes).toEqual(false);
    expect("dr" in classes).toEqual(false);
    expect("createRecipeDefiner" in classes).toEqual(false);
  });

  it("requires defaults for standalone definitions and non-empty named-class maps", () => {
    const missingDefaults = captureError(() => testReciper({} as never));
    const emptyDefaults = captureError(() => testReciper({ defaults: {} } as never));
    const oldParts = captureError(() => testReciper({ parts: { root: "" } } as never));
    const withoutRoot = testReciper({ defaults: { icon: "inline-size:4x" } });
    const anatomy = captureError(() => testReciper({ defaults: { root: "" }, anatomy: undefined } as never));
    const slots = captureError(() => testReciper({ defaults: { root: "" }, slots: undefined } as never));
    const compoundSlots = captureError(() => testReciper({ defaults: { root: "" }, compoundSlots: undefined } as never));
    const nullVariants = captureError(() => testReciper({ defaults: { root: "" }, variants: null } as never));
    const nullDefaults = captureError(() => testReciper({ defaults: { root: "" }, defaultVariants: null } as never));
    const nullCompounds = captureError(() => testReciper({ defaults: { root: "" }, compoundVariants: null } as never));

    expect(missingDefaults instanceof Error ? missingDefaults.message : undefined).toEqual("[TeaCSS recipe] definition.defaults: required own enumerable field");
    expect(emptyDefaults instanceof Error ? emptyDefaults.message : undefined).toEqual("[TeaCSS recipe] definition.defaults: expected at least one named class");
    expect(oldParts instanceof Error ? oldParts.message : undefined).toEqual("[TeaCSS recipe] definition.parts: unknown field");
    expect(withoutRoot().icon()).toEqual("inline-size:4x");
    expect(anatomy instanceof Error ? anatomy.message : undefined).toEqual("[TeaCSS recipe] definition.anatomy: unknown field");
    expect(slots instanceof Error ? slots.message : undefined).toEqual("[TeaCSS recipe] definition.slots: unknown field");
    expect(compoundSlots instanceof Error ? compoundSlots.message : undefined).toEqual("[TeaCSS recipe] definition.compoundSlots: unknown field");
    expect(nullVariants instanceof TypeError).toEqual(true);
    expect(nullDefaults instanceof TypeError).toEqual(true);
    expect(nullCompounds instanceof TypeError).toEqual(true);
  });

  it("rejects legacy top-level className before reading definition values", () => {
    const parent = testReciper({ defaults: "p:1" });
    for (const definition of [
      { className: "p:2" },
      { className: { root: "p:2" } },
      { extend: parent, className: "p:2" },
      {
        get defaults() {
          throw new Error("defaults must not be read");
        },
        get className() {
          throw new Error("className must not be read");
        },
      },
    ]) {
      const error = captureError(() => testReciper(definition as never));
      expect(error instanceof TypeError).toEqual(true);
      expect(error instanceof Error ? error.message : undefined).toEqual("[TeaCSS recipe] definition.className: unknown field");
    }
  });

  it("snapshots an own enumerable defaults getter once and propagates its exceptions", () => {
    let reads = 0;
    const recipe = testReciper({
      get defaults() {
        reads++;
        return { root: `p:${reads}` };
      },
    });
    expect(recipe().root()).toEqual("p:1");
    expect(recipe().root({ className: "p:3" })).toEqual("p:3");
    expect(reads).toEqual(1);

    const failure = new Error("defaults getter failed");
    expect(
      captureError(() =>
        testReciper({
          get defaults(): string {
            throw failure;
          },
        }),
      ),
    ).toBe(failure);
  });

  it("requires own enumerable defaults without reading hidden or inherited values", () => {
    const hidden = Object.defineProperty({}, "defaults", {
      get() {
        throw new Error("hidden defaults must not be read");
      },
    });
    const inherited = new Proxy(Object.create({ defaults: "p:1" }), {
      getPrototypeOf() {
        return Object.prototype;
      },
      get() {
        throw new Error("inherited defaults must not be read");
      },
    });
    for (const definition of [hidden, inherited]) {
      const error = captureError(() => testReciper(definition as never));
      expect(error instanceof Error ? error.message : undefined).toEqual("[TeaCSS recipe] definition.defaults: required own enumerable field");
    }
  });

  it("accepts omitted or undefined optional definition fields", () => {
    const omitted = testReciper({
      defaults: {
        root: "",
      },
    });
    const explicit = testReciper({
      defaults: {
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
    const classPart = captureError(() => testReciper({ defaults: { root: "", class: "" } } as never));
    const classNamePart = captureError(() => testReciper({ defaults: { root: "", className: "" } } as never));
    const thenPart = captureError(() => testReciper({ defaults: { root: "", then: "" } } as never));
    const toJSONPart = captureError(() => testReciper({ defaults: { root: "", toJSON: "" } } as never));
    const toStringPart = captureError(() => testReciper({ defaults: { root: "", toString: "" } } as never));
    const valueOfPart = captureError(() => testReciper({ defaults: { root: "", valueOf: "" } } as never));
    const whitespacePart = captureError(() => testReciper({ defaults: { root: "", " \t": "" } } as never));
    const whitespaceVariant = captureError(() => testReciper({ defaults: { root: "" }, variants: { "\n": { yes: {} } } } as never));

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
    const recipe = testReciper({
      defaults: styles,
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
      error = captureError(() => testReciper({ defaults: styles } as never));
    } finally {
      if (previousDescriptor === undefined) {
        Reflect.deleteProperty(Object.prototype, "icon");
      } else {
        Object.defineProperty(Object.prototype, "icon", previousDescriptor);
      }
    }

    expect(error instanceof Error ? error.message : undefined).toEqual("[TeaCSS recipe] definition.defaults.icon: expected an own enumerable field");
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

    const recipe = testReciper({ defaults: styles });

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
    const recipe = testReciper({
      defaults: styles,
      variants,
    }) as unknown as (props?: unknown) => Readonly<Record<string, () => string>>;

    expect(Object.keys(recipe())).toEqual(["root", "__proto__", "constructor"]);
    const protoResolver = Reflect.get(recipe({ state: "__proto__" } as never), "__proto__") as () => string;

    expect(protoResolver()).toEqual("proto-base proto-choice");
    expect(recipe({ state: "toString" } as never).constructor()).toEqual("constructor-base string-choice");
  });

  it("applies ordinary object-literal __proto__ semantics without creating phantom schema keys", () => {
    const recipe = testReciper({
      defaults: {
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
      const recipe = testReciper({
        defaults: {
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
      const recipe = testReciper({
        defaults: {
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
      result = testReciper({
        defaults: {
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
    const resolveRoot = testReciper({
      defaults: {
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
      const parent = testReciper({
        defaults: {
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
      const child = testReciper({
        extend: parent,
        defaults: {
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
      const recipe = testReciper({
        defaults: {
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
      const recipe = testReciper({
        defaults: {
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
    const slotsError = captureError(() => testReciper({ defaults: customSlots } as never));
    const choicesError = captureError(() => testReciper({ defaults: { root: "" }, variants: { tone: customChoices } } as never));
    const compoundsError = captureError(() => testReciper({ defaults: { root: "" }, compoundVariants: sparseCompounds } as never));
    const conditionError = captureError(() =>
      testReciper({
        defaults: { root: "" },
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
      testReciper({
        defaults: { root: "" },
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
    const recipe = testReciper({
      defaults: { root: "base" },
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
    const recipe = testReciper({ defaults: { root: "" }, variants } as never) as unknown as (props?: unknown) => { readonly root: (props?: unknown) => string };
    const startedAt = performance.now();
    const result = recipe(props as never);

    expect(result.root(props as never)).toEqual("");
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  it("rejects empty choices, naked outputs, unknown targets, and invalid default selections", () => {
    const emptyChoices = captureError(() => testReciper({ defaults: { root: "" }, variants: { tone: {} } } as never));
    const nakedChoice = captureError(() => testReciper({ defaults: { root: "" }, variants: { tone: { primary: "primary" } } } as never));
    const unknownChoiceTarget = captureError(() => testReciper({ defaults: { root: "" }, variants: { tone: { primary: { icon: "icon" } } } } as never));
    const unknownDefaultVariant = captureError(() => testReciper({ defaults: { root: "" }, defaultVariants: { tone: "primary" } } as never));
    const unknownDefaultChoice = captureError(() =>
      testReciper({
        defaults: { root: "" },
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
    definitionTarget.defaults = { root: "root" };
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

    const recipe = testReciper(definition as never) as unknown as () => { readonly root: () => string };
    expect(recipe().root()).toEqual("root");
    expect(inheritedReads).toEqual(0);
    expect(hiddenReads).toEqual(0);
    expect(symbolReads).toEqual(0);
  });

  it("uses normal JavaScript key ordering for recipe results", () => {
    const recipe = testReciper({
      defaults: {
        root: "",
        10: "",
        2: "",
        label: "",
      },
    });

    expect(Object.keys(recipe())).toEqual(["2", "10", "root", "label"]);
  });

  it("resolves the complete selection table and rejects unknown runtime values", () => {
    const recipe = testReciper({
      defaults: {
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
    const recipe = testReciper({
      defaults: {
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
    const recipe = testReciper({
      defaults: {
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
    const defineBroadcastRecipe = testReciper;
    const recipe = defineBroadcastRecipe({
      defaults: {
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

    expect(result.base({ tone: "accent", className: callerClassName })).toEqual("base base-accent shared-compound base-compound caller active");
    expect(result.icon({ tone: "accent" })).toEqual("icon icon-accent shared-compound");
    expect(result.label({ tone: "accent" })).toEqual("label label-accent");
  });

  it("broadcasts child compounds to inherited classes", () => {
    const parent = testReciper({
      defaults: {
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
    const child = testReciper({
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

    const empty = captureError(() => testReciper({ defaults: { base: "", icon: "" }, compoundVariants: [{ classKeys: [], className: "shared" }] } as never));
    const sparse = captureError(() => testReciper({ defaults: { base: "", icon: "" }, compoundVariants: [{ classKeys: sparseClassKeys, className: "shared" }] } as never));
    const hidden = captureError(() => testReciper({ defaults: { base: "", icon: "" }, compoundVariants: [{ classKeys: hiddenClassKeys, className: "shared" }] } as never));
    const nonString = captureError(() => testReciper({ defaults: { base: "", icon: "" }, compoundVariants: [{ classKeys: [0], className: "shared" }] } as never));
    const unknown = captureError(() => testReciper({ defaults: { base: "", icon: "" }, compoundVariants: [{ classKeys: ["missing"], className: "shared" }] } as never));
    const duplicate = captureError(() => testReciper({ defaults: { base: "", icon: "" }, compoundVariants: [{ classKeys: ["base", "base"], className: "shared" }] } as never));

    expect(empty instanceof Error ? empty.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].classKeys: expected a non-empty array");
    expect(sparse instanceof Error ? sparse.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].classKeys: expected a dense own-indexed array");
    expect(hidden instanceof Error ? hidden.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].classKeys: expected a dense own-indexed array");
    expect(nonString instanceof Error ? nonString.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].classKeys[0]: expected a declared class name");
    expect(unknown instanceof Error ? unknown.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].classKeys[0]: unknown class target");
    expect(duplicate instanceof Error ? duplicate.message : undefined).toEqual('[TeaCSS recipe] definition.compoundVariants[0].classKeys[1]: duplicate class target "base"');
  });

  it("rejects invalid broadcast compound forms and reserves the classKeys variant name", () => {
    const single = captureError(() => testReciper({ defaults: "base", compoundVariants: [{ classKeys: ["base"], className: "shared" }] } as never));
    const mappedClassName = captureError(() =>
      testReciper({
        defaults: { base: "", icon: "" },
        compoundVariants: [{ classKeys: ["base", "icon"], className: { base: "mapped" } }],
      } as never),
    );
    const classKeysVariant = captureError(() =>
      testReciper({
        defaults: { base: "" },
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
    const recipe = testReciper({
      defaults: {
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
    const legacyDefinition = captureError(() => testReciper({ styles: "legacy" } as never));
    const legacySelector = captureError(() =>
      testReciper({
        defaults: { base: "" },
        compoundVariants: [{ styleKeys: ["base"], className: "legacy" }],
      } as never),
    );

    expect(recipe({ styles: "active", styleKeys: "shared" }).base()).toEqual("base styles-active compound");
    expect(recipe({ styles: "active", styleKeys: "shared" }).icon()).toEqual("icon style-keys-shared compound");
    expect(legacyDefinition instanceof Error ? legacyDefinition.message : undefined).toEqual("[TeaCSS recipe] definition.styles: unknown field");
    expect(legacySelector instanceof Error ? legacySelector.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].styleKeys: unknown variant condition");
  });

  it("treats parts as a variant condition rather than a broadcast selector", () => {
    const recipe = testReciper({
      defaults: {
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
      testReciper({
        defaults: { base: "", icon: "" },
        compoundVariants: [{ parts: ["base", "icon"], className: "shared" }],
      } as never),
    );

    expect(recipe({ parts: "active" }).base()).toEqual("base base-active shared-compound");
    expect(recipe({ parts: "active" }).icon()).toEqual("icon icon-active shared-compound");
    expect(oldSelector instanceof Error ? oldSelector.message : undefined).toEqual("[TeaCSS recipe] definition.compoundVariants[0].parts: unknown variant condition");
  });

  it("validates compound entries, conditions, and targets", () => {
    const missingClassName = captureError(() => testReciper({ defaults: { root: "" }, compoundVariants: [{}] } as never));
    const emptyClassName = captureError(() => testReciper({ defaults: { root: "" }, compoundVariants: [{ className: {} }] } as never));
    const nakedClassName = captureError(() => testReciper({ defaults: { root: "" }, compoundVariants: [{ className: "p:2" }] } as never));
    const unknownVariant = captureError(() => testReciper({ defaults: { root: "" }, compoundVariants: [{ tone: "primary", className: { root: "" } }] } as never));
    const undefinedCondition = captureError(() =>
      testReciper({
        defaults: { root: "" },
        variants: { tone: { primary: {} } },
        compoundVariants: [{ tone: undefined, className: { root: "" } }],
      } as never),
    );
    const emptyCondition = captureError(() =>
      testReciper({
        defaults: { root: "" },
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

  it("orders defaults, variants, compounds, and caller className per target", () => {
    const defineCustomRecipe = testReciper;
    const recipe = defineCustomRecipe({
      defaults: {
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

    expect(result.root({ className: ["root-caller", { active: true }] })).toEqual("root-base root-variant root-compound root-caller active");
    expect(result.icon()).toEqual("icon-base icon-variant icon-compound");
  });

  it("applies sparse slot selections locally and re-evaluates target compounds", () => {
    const recipe = testReciper({
      defaults: {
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
    const recipe = testReciper({
      defaults: { root: "" },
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
    const recipe = testReciper({
      defaults: { root: "" },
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
    const recipe = testReciper({
      defaults: { root: "" },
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
    const defineCustomRecipe = testReciper;
    const recipe = defineCustomRecipe({
      defaults: { root: "" },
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
  });

  it("rejects recipe class fields before reading declared selections", () => {
    let toneReads = 0;
    const recipe = testReciper({
      defaults: { root: "" },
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
    const recipe = testReciper({ defaults: { root: "" } });

    expect(captureError(() => testReciper(definition as never))).toEqual(prototypeFailure);
    expect(captureError(() => recipe(recipeProps))).toEqual(ownKeysFailure);
    expect(captureError(() => recipe().root(slotProps))).toEqual(classNameFailure);
  });

  it("keeps the type-only recipe carrier absent from runtime objects", () => {
    const recipe = testReciper({ defaults: { root: "" } });

    expect(Object.keys(recipe)).toEqual([]);
    expect(Object.getOwnPropertySymbols(recipe)).toEqual([]);
  });

  it("returns empty styles for omitted, undefined and empty caller classes", () => {
    const result = testReciper({ defaults: { root: "" } })();
    expect(result.root()).toEqual("");
    expect(result.root({ className: undefined })).toEqual("");
    expect(result.root({ className: "" })).toEqual("");
  });

  it("extends one parent with parent-first unions, default selections, and compounds", () => {
    const parent = testReciper({
      defaults: {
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
    const child = testReciper({
      extend: parent,
      defaults: {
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
    const nested = testReciper({
      extend: child,
      defaults: {
        root: "nested-root",
      },
    });

    expect(child().root()).toEqual("parent-root child-root parent-accent p:2 child-accent parent-compound child-compound");
    expect(child().icon()).toEqual("parent-icon child-inactive");
    expect(child().label()).toEqual("child-label child-label-accent");
    expect(nested().root()).toEqual("parent-root child-root nested-root parent-accent p:2 child-accent parent-compound child-compound");
    expect(parent().root()).toEqual("parent-root p:1 parent-neutral");
    expect(parent().icon()).toEqual("parent-icon");
  });

  it("allows child defaultVariants to inherit, replace, or disable parent selections", () => {
    const parent = testReciper({
      defaults: { root: "" },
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
    const inherited = testReciper({
      extend: parent,
      defaults: { root: "" },
      defaultVariants: {
        tone: undefined,
      },
    });
    const replaced = testReciper({
      extend: parent,
      defaults: { root: "" },
      defaultVariants: {
        tone: "danger",
      },
    });
    const disabled = testReciper({
      extend: parent,
      defaults: { root: "" },
      defaultVariants: {
        tone: null,
      },
    });

    expect(inherited().root()).toEqual("primary");
    expect(replaced().root()).toEqual("danger");
    expect(disabled().root()).toEqual("");
  });

  it("rejects wrapped or copied-config parents without a registry identity", () => {
    const parent = testReciper({ defaults: { root: "p:1" } });
    const wrapped = ((props?: unknown) => parent(props as never)) as typeof parent;
    const copied = Object.assign(wrapped, { config: parent.config });
    const error = "[TeaCSS recipe] definition.extend: expected a recipe from this exact reciper";
    expect(captureError(() => testReciper({ extend: wrapped }))?.toString()).toEqual(`TypeError: ${error}`);
    expect(captureError(() => testReciper({ extend: copied }))?.toString()).toEqual(`TypeError: ${error}`);
    expect(testReciper({ extend: parent })().root()).toEqual("p:1");
  });
});

describe("recipe fixed-engine fragments", () => {
  it("keeps complete language tags distinct across defaults, variants and caller overrides", () => {
    const spacing = testReciper({ defaults: "p:1@lang-ZH p:2@lang-zh-CN", variants: { active: { true: "p:3@lang-zh-Hans p:4@lang-zh-cn" } } });
    expect(spacing({ active: true })).toEqual("p:1@lang-ZH p:3@lang-zh-Hans p:4@lang-zh-cn");
    expect(spacing({ active: true, className: "{p:5;p:6}@lang-ZH-Cn" })).toEqual("p:1@lang-ZH p:3@lang-zh-Hans p:6@lang-ZH-Cn");
  });

  it("normalizes language identity across prepared definitions and grouped caller input", () => {
    const spacing = testReciper({ defaults: "p:1@lang-ZH", variants: { active: { true: "p:2@lang-zh" } } });
    expect(spacing({ active: true })).toEqual("p:2@lang-zh");
    expect(spacing({ active: true, className: "p:3@lang-Zh" })).toEqual("p:3@lang-Zh");
    expect(spacing({ active: true, className: "{p:3;p:4}@lang-Zh" })).toEqual("p:4@lang-Zh");
    const filter = testReciper({ defaults: "filter:none!@lang-ZH brightness:50@lang-ZH", variants: { active: { true: "blur:2!@lang-zh" } } });
    expect(filter({ active: true })).toEqual("brightness:50@lang-ZH blur:2!@lang-zh");
  });

  it("merges icon overrides across prepared definitions, variants and caller input", () => {
    const icon = testReciper({ defaults: "icon:bad", variants: { active: { true: "icon:other" } } });
    expect(icon({ active: true, className: "icon:bad" })).toEqual("icon:bad");
    expect(icon({ active: true, className: "{icon:lucide-check;icon:bad}" })).toEqual("icon:bad");
    expect(icon({ active: true, className: "icon:bad! icon:last" })).toEqual("icon:bad!");
  });

  it("prepares definition fragments once and keeps introspection free of internal metadata", () => {
    const prepared: string[] = [];
    const define = createRecipeRuntime({
      cn,
      mergePrepared,
      prepareFragment(raw) {
        prepared.push(raw);
        return prepareFragment(raw);
      },
    });
    const value = define({ defaults: "p:1", variants: { size: { large: "p:2" } }, compoundVariants: [{ className: "d:flex" }] });
    expect(prepared).toEqual(["p:1", "p:2", "d:flex"]);
    expect(value({ size: "large" })).toEqual("p:2 d:flex");
    expect(value({ size: "large", className: "p:4" })).toEqual("d:flex p:4");
    expect(prepared).toEqual(["p:1", "p:2", "d:flex"]);
    expect(Object.keys(value.config)).toEqual(["anatomy", "variants", "defaultVariants", "compoundVariantCount"]);
  });

  it("isolates source-only runtime adapters without a global registry", () => {
    const first = createRecipeRuntime({ cn, mergePrepared, prepareFragment });
    const second = createRecipeRuntime({ cn, mergePrepared, prepareFragment });
    const parent = first({ defaults: "p:1" });
    expect(first({ extend: parent, defaults: "p:2" })()).toEqual("p:2");
    expect(captureError(() => second({ extend: parent })) instanceof TypeError).toEqual(true);
    expect(captureError(() => testReciper({ extend: parent })) instanceof TypeError).toEqual(true);
  });

  it("merges original fragments once without deleting pair contributors early", () => {
    const transform = testReciper({
      defaults: "transform:none! rotate-x:30",
      variants: { active: { true: "skew-x:4!" } },
    });
    const filter = testReciper({
      defaults: "filter:none! brightness:50",
      compoundVariants: [{ className: "blur:2!" }],
    });
    expect(transform({ active: true })).toEqual("skew-x:4!");
    expect(filter()).toEqual("brightness:50 blur:2!");
  });

  it("falls back for groups that cross static fragments and caller input", () => {
    const state = testReciper({
      defaults: "{p:1;",
      variants: { size: { large: "p:2}@hover" } },
    });
    const callerClosed = testReciper({ defaults: "{p:1;" });
    expect(state({ size: "large" })).toEqual("p:2@hover");
    expect(callerClosed({ className: "p:3}@focus" })).toEqual("p:3@focus");
  });

  it("preserves the shared parser for split literals, quotes and escapes", () => {
    for (const [base, selected, caller] of [
      ["content:['hello", "world']", "p:2"],
      ['content:"hello', 'world"', "p:2"],
      ["p:1\\", "@hover", "p:2"],
      ["content:`hello", "world`", "p:2"],
      ["p:1/*", "comment*/", "p:2"],
    ]) {
      const recipe = testReciper({ defaults: base, variants: { state: { on: selected } } });
      expect(recipe({ state: "on", className: caller })).toEqual(cn(base, selected, caller));
    }
  });

  it("uses the template dispatcher once when a caller array becomes the first argument", () => {
    let rawReads = 0;
    const caller = Object.defineProperty(["p:1", "p:2"], "raw", {
      get() {
        rawReads++;
        return ["p:1", "p:2"];
      },
    });
    const empty = testReciper({ defaults: "", variants: { state: { on: "" } } });
    expect(empty({ state: "on", className: caller })).toEqual("p:1p:2");
    expect(rawReads).toEqual(1);
    expect(empty({ state: "on", className: caller })).toEqual("p:1p:2");
    expect(rawReads).toEqual(2);
  });

  it("keeps first-array dispatch independent for each slot", () => {
    let rawReads = 0;
    const caller = Object.defineProperty(["p:1", "p:2"], "raw", {
      get() {
        rawReads++;
        return ["p:1", "p:2"];
      },
    });
    const styles = testReciper({ defaults: { root: "", icon: "d:block" } })();
    expect(styles.root({ className: caller })).toEqual("p:1p:2");
    expect(styles.icon({ className: caller })).toEqual("d:block p:2");
    expect(rawReads).toEqual(1);
  });

  it("retains whitespace-only static arguments before a caller array", () => {
    const caller = Object.defineProperty(["p:1", "p:2"], "raw", {
      get() {
        throw new Error("raw must not be read when the first argument is a string");
      },
    });
    expect(testReciper({ defaults: " " })({ className: caller })).toEqual("p:2");
  });

  it("preserves caller raw descriptor errors and normalizes mutable callers on every call", () => {
    const failure = new Error("raw descriptor failed");
    const caller = new Proxy([], {
      getOwnPropertyDescriptor(target, key) {
        if (key === "raw") throw failure;
        return Reflect.getOwnPropertyDescriptor(target, key);
      },
    });
    const recipe = testReciper({ defaults: "" });
    expect(captureError(() => recipe({ className: caller }))).toBe(failure);
    let reads = 0;
    const dynamic = {
      get "p:2"() {
        reads++;
        return reads === 1;
      },
      "p:4": true,
    };
    expect(recipe({ className: dynamic })).toEqual("p:4");
    expect(recipe({ className: dynamic })).toEqual("p:4");
    expect(reads).toEqual(2);
  });

  it("allows caller getters to resolve another recipe without corrupting outer fragments", () => {
    const inner = testReciper({ defaults: "m:1", variants: { size: { large: "m:4" } } });
    const outer = testReciper({ defaults: "p:1", variants: { size: { large: "p:4" } } });
    let reads = 0;
    const caller = {
      get "p:8"() {
        reads++;
        expect(inner({ size: "large", className: "d:block" })).toEqual("m:4 d:block");
        return true;
      },
    };
    expect(outer({ size: "large", className: caller })).toEqual("p:8");
    expect(reads).toEqual(1);
  });
});

describe("alignment shorthand recipe overrides", () => {
  it("lets place prefixes replace single-axis defaults and keeps independent axes", () => {
    const stack = testReciper({
      defaults: "d:flex ali:start juc:start",
      variants: { layout: { centered: "pli:center", spread: "juc:space-between" } },
    });

    expect(stack({ layout: "centered" })).toBe("d:flex juc:start pli:center");
    expect(stack({ layout: "spread" })).toBe("d:flex ali:start juc:space-between");
    expect(stack({ layout: "centered", className: "ali:end" })).toBe("d:flex juc:start pli:center ali:end");
    expect(stack({ layout: "spread", className: "plc:center" })).toBe("d:flex ali:start plc:center");
  });
});
